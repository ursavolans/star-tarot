#!/usr/bin/env python3
"""Repository hygiene and OpenSpec check for Star Tarot.

Verifies:
1. Local-only boundary: no tracked/staged files in local-only paths (`local/`,
   `docs/references/`, `docs/drafts/`, `docs/issue-*-screenshots/`, `*.local.*`,
   `*.private.*`), no disallowed image/design binaries, no private keys, and no
   local machine home-directory paths leaked into text files.
2. Relative Markdown links and local #anchors resolve to real public files and
   headings, and never link into local-only paths.
3. Files under docs/ follow the allowed layout.
4. CLAUDE.md symlinks to AGENTS.md, and .claude/skills/* and .grok/skills/*
   mirror .agents/skills/*.
5. With `--openspec`: `tooling/bin/openspec` is executable, every active and
   archived change declares a positive integer `x-issue` in `.openspec.yaml`,
   `openspec validate --all --strict` and `openspec validate --archived` pass,
   and with `--require-archived` no unarchived change remains in `openspec/changes/`.
"""

from __future__ import annotations

import argparse
import os
import re
import stat
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ALLOWED_DOCS_EXACT = {
    "docs/product-spec.md",
    "docs/design-spec.md",
    "docs/design-reference.md",
    "docs/design-system.md",
    "docs/tech-spec.md",
    "docs/archive/retired-specs.md",
    "docs/audits/drift-ledger.md",
    "docs/research/README.md",
    "docs/screenshots/overview.webp",
}

ALLOWED_DOCS_PATTERNS = (
    re.compile(r"^docs/research/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$"),
    re.compile(r"^docs/audits/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$"),
    re.compile(r"^docs/guides/[a-z0-9-]+\.md$"),
)

LOCAL_ONLY_PREFIXES = (
    "local/",
    "docs/references/",
    "docs/drafts/",
)

LOCAL_ONLY_PATTERNS = (
    re.compile(r"^docs/issue-[^/]+-screenshots/"),
    re.compile(r"(^|/)\.env(\.|$)"),
    re.compile(r"\.(local|private)\.[^/]+$"),
)

ALLOWED_ENV_EXAMPLES = (".env.example",)

IMAGE_EXTS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".heic",
    ".bmp",
    ".tiff",
    ".avif",
    ".pdf",
    ".fig",
    ".sketch",
    ".psd",
}

SECRET_EXTS = {".pem", ".key", ".p12", ".pfx", ".sqlite", ".sqlite3", ".db", ".dump"}

ALLOWED_IMAGE_EXACT = {"docs/screenshots/overview.webp"}
ALLOWED_IMAGE_PREFIXES = ("apps/", "platform/public/", "platform/e2e/fixtures/", "packages/")

TEXT_SCAN_EXTS = {
    ".md",
    ".yaml",
    ".yml",
    ".json",
    ".toml",
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".py",
    ".sh",
    ".txt",
}

# Constructed dynamically so this checker does not trip its own content scan.
PRIVATE_KEY_RE = re.compile(r"-----BEGIN " + r"[A-Z0-9 ]*PRIVATE KEY-----")
LOCAL_HOME_PATH_RE = re.compile(
    r"(?:" + r"/Users/" + r"|" + r"/home/" + r"|" + r"C:\\Users\\" + r")[A-Za-z0-9._-]+"
)

LINKED_SKILL_DIRS = (".claude/skills", ".grok/skills")
X_ISSUE_LINE_RE = re.compile(r"^x-issue:\s*([1-9]\d*)(?:\s*(?:#.*)?)?$")

GITHUB_REL_RE = re.compile(r"^((?:\.\./)+)(issues|milestone|pull)(?:/.*)?$")
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
HEADING_RE = re.compile(r"^#{1,6}\s+(.*)$")
INLINE_LINK_RE = re.compile(r"\[([^\]]*)\]\([^)]+\)")


def list_repo_files() -> list[str]:
    """Return tracked files plus untracked non-ignored files."""
    out = subprocess.check_output(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard"],
        cwd=ROOT,
        text=True,
    )
    return sorted({line.strip() for line in out.splitlines() if line.strip()})


def strip_fences(text: str) -> str:
    return re.sub(r"```.*?```", "", text, flags=re.S)


def slugify(heading: str) -> str:
    s = heading.strip()
    s = re.sub(r"\s+#+\s*$", "", s)
    s = INLINE_LINK_RE.sub(r"\1", s)
    s = s.replace("`", "")
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    s = s.strip().lower().replace(" ", "-")
    return s


def check_local_only_boundary(repo_files: list[str], errors: list[str]) -> None:
    for path in repo_files:
        name = Path(path).name
        if path.startswith(LOCAL_ONLY_PREFIXES):
            errors.append(
                f"Local-only file tracked in git: {path} "
                "(references, drafts, and local/ must stay strictly on the local disk)"
            )
            continue

        if any(p.search(path) for p in LOCAL_ONLY_PATTERNS):
            if not (name in ALLOWED_ENV_EXAMPLES or name.endswith(".example")):
                errors.append(
                    f"Local-only or secret file tracked in git: {path} "
                    "(remove from git index with `git rm --cached`)"
                )
                continue

        ext = Path(path).suffix.lower()
        if ext in SECRET_EXTS:
            errors.append(
                f"Secret key or local database file tracked in git: {path}"
            )
            continue

        if ext in IMAGE_EXTS:
            if path not in ALLOWED_IMAGE_EXACT and not path.startswith(ALLOWED_IMAGE_PREFIXES):
                errors.append(
                    f"Disallowed image or design file in git: {path} "
                    "(keep reference images, mood boards, and PR screenshots on local disk only)"
                )
            continue

        abs_path = ROOT / path
        if abs_path.is_symlink() or not abs_path.is_file():
            continue
        if ext not in TEXT_SCAN_EXTS or path == "bun.lock":
            continue
        if path.startswith(".agents/skills/openspec"):
            continue

        try:
            content = abs_path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue

        if PRIVATE_KEY_RE.search(content):
            errors.append(f"Possible private key found in tracked file: {path}")

        home_match = LOCAL_HOME_PATH_RE.search(content)
        if home_match:
            errors.append(
                f"Local filesystem path '{home_match.group(0)}' leaked in {path} "
                "(remove personal/machine-specific paths before committing)"
            )


def check_markdown_links(repo_files: list[str], errors: list[str]) -> int:
    md_files = [f for f in repo_files if f.endswith(".md")]
    anchor_cache: dict[Path, set[str]] = {}

    def file_anchors(path: Path) -> set[str]:
        if path in anchor_cache:
            return anchor_cache[path]
        text = strip_fences(path.read_text(encoding="utf-8"))
        counts: dict[str, int] = {}
        anchors: set[str] = set()
        for line in text.splitlines():
            m = HEADING_RE.match(line)
            if not m:
                continue
            base = slugify(m.group(1))
            if not base:
                continue
            idx = counts.get(base, 0)
            counts[base] = idx + 1
            slug = base if idx == 0 else f"{base}-{idx}"
            anchors.add(slug)
        anchor_cache[path] = anchors
        return anchors

    for rel_file in md_files:
        if rel_file.startswith(".agents/skills/openspec"):
            continue
        md_path = ROOT / rel_file
        if md_path.is_symlink():
            continue
        text = strip_fences(md_path.read_text(encoding="utf-8"))
        text = re.sub(r"`[^`]*`", "", text)

        for match in LINK_RE.finditer(text):
            raw_target = match.group(1).strip()
            if raw_target.startswith(("http://", "https://", "mailto:")):
                continue

            anchor = ""
            if raw_target.startswith("#"):
                anchor = raw_target[1:].strip().lower()
                resolved = md_path.resolve()
            else:
                parts = raw_target.split("#", 1)
                target_part = parts[0].split("?", 1)[0].strip()
                if len(parts) > 1:
                    anchor = parts[1].strip().lower()
                if target_part.startswith("<") and target_part.endswith(">"):
                    target = target_part[1:-1]
                else:
                    target = target_part.split()[0] if target_part else ""

                gh_match = GITHUB_REL_RE.match(target)
                if gh_match:
                    up_count = len(gh_match.group(1)) // 3
                    expected_depth = len(Path(rel_file).parent.parts) + 2
                    if up_count != expected_depth:
                        errors.append(
                            f"{rel_file}: {raw_target} has {up_count} '../' segments, expected {expected_depth}"
                        )
                    continue

                resolved = (md_path.parent / target).resolve()
                try:
                    rel_target = resolved.relative_to(ROOT).as_posix()
                except ValueError:
                    errors.append(f"{rel_file}: {raw_target} escapes repository root")
                    continue

                target_name = resolved.name
                is_local_prefix = (rel_target + "/").startswith(LOCAL_ONLY_PREFIXES)
                is_local_pattern = any(p.search(rel_target) for p in LOCAL_ONLY_PATTERNS) and not (
                    target_name in ALLOWED_ENV_EXAMPLES or target_name.endswith(".example")
                )
                if is_local_prefix or is_local_pattern:
                    errors.append(
                        f"{rel_file}: {raw_target} links into local-only path '{rel_target}' "
                        "(tracked docs must stay self-contained and public-safe)"
                    )
                    continue

                if not resolved.exists():
                    errors.append(
                        f"{rel_file}: {raw_target} -> {rel_target} does not exist"
                    )
                    continue

            if anchor and resolved.is_file() and resolved.suffix.lower() == ".md":
                if anchor not in file_anchors(resolved):
                    errors.append(
                        f"{rel_file}: {raw_target} -> anchor '#{anchor}' not found in {resolved.relative_to(ROOT)}"
                    )

    return len(md_files)


def is_allowed_doc(path: str) -> bool:
    if path in ALLOWED_DOCS_EXACT:
        return True
    return any(pattern.match(path) for pattern in ALLOWED_DOCS_PATTERNS)


def check_docs_layout(repo_files: list[str], errors: list[str]) -> int:
    docs_files = [f for f in repo_files if f.startswith("docs/")]
    for path in docs_files:
        if path.startswith(LOCAL_ONLY_PREFIXES):
            continue
        if not is_allowed_doc(path):
            errors.append(
                f"Unexpected file in docs/: {path} "
                "(keep drafts in docs/drafts/ and references in docs/references/, or follow YYYY-MM-DD-<topic>.md)"
            )
    return len(docs_files)


def check_agent_symlinks(errors: list[str]) -> None:
    claude_md = ROOT / "CLAUDE.md"
    agents_md = ROOT / "AGENTS.md"
    if not claude_md.exists() and not claude_md.is_symlink():
        errors.append("CLAUDE.md is missing (must symlink to AGENTS.md)")
    elif not claude_md.is_symlink():
        errors.append("CLAUDE.md must be a symlink to AGENTS.md")
    else:
        target = os.readlink(claude_md)
        if (ROOT / target).resolve() != agents_md.resolve():
            errors.append(f"CLAUDE.md links to '{target}', expected 'AGENTS.md'")

    canonical_dir = ROOT / ".agents/skills"
    canonical_skills = (
        sorted(p.name for p in canonical_dir.iterdir() if p.is_dir())
        if canonical_dir.exists()
        else []
    )
    if not canonical_skills:
        errors.append("No skill directories found under .agents/skills/")
        return

    expected = set(canonical_skills)
    for linked_rel in LINKED_SKILL_DIRS:
        linked_dir = ROOT / linked_rel
        if not linked_dir.exists():
            errors.append(f"Missing skill link directory: {linked_rel}")
            continue

        actual = set()
        for entry in linked_dir.iterdir():
            if entry.name.startswith("."):
                continue
            actual.add(entry.name)
            rel_entry = f"{linked_rel}/{entry.name}"
            if entry.name not in expected:
                errors.append(f"Extra entry not in .agents/skills/: {rel_entry}")
                continue
            if not entry.is_symlink():
                errors.append(f"Expected symlink at {rel_entry} -> ../../.agents/skills/{entry.name}")
                continue
            target = os.readlink(entry)
            resolved = (linked_dir / target).resolve()
            expected_abs = (canonical_dir / entry.name).resolve()
            if resolved != expected_abs or not resolved.exists():
                errors.append(
                    f"{rel_entry} points to '{target}', expected '../../.agents/skills/{entry.name}'"
                )

        for skill in canonical_skills:
            if skill not in actual:
                errors.append(f"Missing symlink: {linked_rel}/{skill} -> ../../.agents/skills/{skill}")


def check_change_metadata(change_dir: Path, errors: list[str]) -> None:
    meta = change_dir / ".openspec.yaml"
    rel = meta.relative_to(ROOT).as_posix()
    if not meta.is_file():
        errors.append(f"{rel}: missing .openspec.yaml (must declare x-issue: <positive integer>)")
        return
    lines = meta.read_text(encoding="utf-8").splitlines()
    if not any(X_ISSUE_LINE_RE.match(line) for line in lines):
        errors.append(f"{rel}: missing or invalid x-issue (expected e.g. `x-issue: 12`)")


def check_openspec(require_archived: bool, errors: list[str]) -> None:
    cli = ROOT / "tooling/bin/openspec"
    if not cli.is_file():
        errors.append("tooling/bin/openspec is missing")
        return
    if (cli.stat().st_mode & (stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)) == 0:
        errors.append("tooling/bin/openspec is not executable")

    changes_dir = ROOT / "openspec/changes"
    if changes_dir.is_dir():
        for entry in sorted(changes_dir.iterdir(), key=lambda p: p.name):
            if not entry.is_dir() or entry.name == "archive":
                continue
            check_change_metadata(entry, errors)
            if require_archived:
                rel = entry.relative_to(ROOT).as_posix()
                errors.append(
                    f"{rel}: unarchived OpenSpec change (archive it in the same PR before merge)"
                )

        archive_dir = changes_dir / "archive"
        if archive_dir.is_dir():
            for entry in sorted(archive_dir.iterdir(), key=lambda p: p.name):
                if entry.is_dir():
                    check_change_metadata(entry, errors)

    for args in (["validate", "--all", "--strict"], ["validate", "--archived"]):
        proc = subprocess.run([str(cli), *args], cwd=ROOT, check=False)
        if proc.returncode != 0:
            errors.append(f"`tooling/bin/openspec {' '.join(args)}` failed with exit code {proc.returncode}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Star Tarot repository hygiene and OpenSpec checks.")
    parser.add_argument(
        "--openspec",
        action="store_true",
        help="Also run OpenSpec CLI validation and x-issue metadata checks.",
    )
    parser.add_argument(
        "--require-archived",
        action="store_true",
        help="Fail if any unarchived change remains in openspec/changes/ (CI gate).",
    )
    args = parser.parse_args()

    errors: list[str] = []
    repo_files = list_repo_files()
    check_local_only_boundary(repo_files, errors)
    md_count = check_markdown_links(repo_files, errors)
    docs_count = check_docs_layout(repo_files, errors)
    check_agent_symlinks(errors)
    if args.openspec or args.require_archived:
        check_openspec(args.require_archived, errors)

    if errors:
        print("Repository checks failed:", file=sys.stderr)
        for err in errors:
            print(f"- {err}", file=sys.stderr)
        return 1

    extra = " + OpenSpec" if (args.openspec or args.require_archived) else ""
    print(
        f"Checked {md_count} markdown files, {docs_count} docs/ files, "
        f"and {len(repo_files)} repo files: local-only boundary, links, docs layout, "
        f"agent symlinks{extra} valid."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
