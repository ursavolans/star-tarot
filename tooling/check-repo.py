#!/usr/bin/env python3
"""Repository hygiene check for Tarot Learn.

Verifies:
1. Relative Markdown links and local #anchors resolve to real files and headings.
2. Files under docs/ follow the allowed layout (specs, dated research/audits, guides, archive).
3. No disallowed images or design binaries (reference images, mood boards, screenshots) enter git.
4. CLAUDE.md symlinks to AGENTS.md, and .claude/skills/* and .grok/skills/* mirror .agents/skills/*.
"""

from __future__ import annotations

import os
import re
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

ALLOWED_IMAGE_EXACT = {"docs/screenshots/overview.webp"}
ALLOWED_IMAGE_PREFIXES = ("apps/", "platform/public/", "platform/e2e/fixtures/", "packages/")

LINKED_SKILL_DIRS = (".claude/skills", ".grok/skills")

GITHUB_REL_RE = re.compile(r"^((?:\.\./)+)(issues|milestone|pull)(?:/.*)?$")
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
HEADING_RE = re.compile(r"^#{1,6}\s+(.*)$")
INLINE_LINK_RE = re.compile(r"\[([^\]]*)\]\([^)]+\)")


def list_repo_files() -> list[str]:
    """Return tracked and non-ignored files so checks work both locally and in CI."""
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
                    resolved.relative_to(ROOT)
                except ValueError:
                    errors.append(f"{rel_file}: {raw_target} escapes repository root")
                    continue

                if not resolved.exists():
                    errors.append(
                        f"{rel_file}: {raw_target} -> {resolved.relative_to(ROOT)} does not exist"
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
        if not is_allowed_doc(path):
            errors.append(
                f"Unexpected file in docs/: {path} "
                "(keep drafts in docs/drafts/ and references in docs/references/, or follow YYYY-MM-DD-<topic>.md)"
            )
    return len(docs_files)


def check_images(repo_files: list[str], errors: list[str]) -> None:
    for path in repo_files:
        if Path(path).suffix.lower() not in IMAGE_EXTS:
            continue
        if path in ALLOWED_IMAGE_EXACT or path.startswith(ALLOWED_IMAGE_PREFIXES):
            continue
        errors.append(
            f"Disallowed image or design file in git: {path} "
            "(keep reference images, mood boards, and PR screenshots out of git)"
        )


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


def main() -> int:
    errors: list[str] = []
    repo_files = list_repo_files()
    md_count = check_markdown_links(repo_files, errors)
    docs_count = check_docs_layout(repo_files, errors)
    check_images(repo_files, errors)
    check_agent_symlinks(errors)

    if errors:
        print("Repository checks failed:", file=sys.stderr)
        for err in errors:
            print(f"- {err}", file=sys.stderr)
        return 1

    print(
        f"Checked {md_count} markdown files, {docs_count} docs/ files, "
        f"and {len(repo_files)} repo files: links, docs layout, images, and agent symlinks valid."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
