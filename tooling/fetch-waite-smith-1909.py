#!/usr/bin/env python3
"""Fetch and normalize the Public Domain 1909 Waite-Smith ("Roses & Lilies") deck.

Downloads all 78 original 1909 cards plus the cropped "Roses & Lilies" card back
from Wikimedia Commons (`Category:Rider-Waite tarot deck (Roses & Lilies)`) into
gitignored `local/decks/waite-smith-1909/` and converts them to 900px-tall WebP
files named by canonical archetype IDs (TS-04).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "local" / "decks" / "waite-smith-1909"
USER_AGENT = "TarotLearnDeckFetcher/1.0 (https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies))"

MAJORS: list[tuple[str, str]] = [
    ("major_00_fool", "File:RWS1909 - 00 Fool.jpeg"),
    ("major_01_magician", "File:RWS1909 - 01 Magician.jpeg"),
    ("major_02_high_priestess", "File:RWS1909 - 02 High Priestess.jpeg"),
    ("major_03_empress", "File:RWS1909 - 03 Empress.jpeg"),
    ("major_04_emperor", "File:RWS1909 - 04 Emperor.jpeg"),
    ("major_05_hierophant", "File:RWS1909 - 05 Hierophant.jpeg"),
    ("major_06_lovers", "File:RWS1909 - 06 Lovers.jpeg"),
    ("major_07_chariot", "File:RWS1909 - 07 Chariot.jpeg"),
    ("major_08_strength", "File:RWS1909 - 08 Strength.jpeg"),
    ("major_09_hermit", "File:RWS1909 - 09 Hermit.jpeg"),
    ("major_10_wheel_of_fortune", "File:RWS1909 - 10 Wheel of Fortune.jpeg"),
    ("major_11_justice", "File:RWS1909 - 11 Justice.jpeg"),
    ("major_12_hanged_man", "File:RWS1909 - 12 Hanged Man.jpeg"),
    ("major_13_death", "File:RWS1909 - 13 Death.jpeg"),
    ("major_14_temperance", "File:RWS1909 - 14 Temperance.jpeg"),
    ("major_15_devil", "File:RWS1909 - 15 Devil.jpeg"),
    ("major_16_tower", "File:RWS1909 - 16 Tower.jpeg"),
    ("major_17_star", "File:RWS1909 - 17 Star.jpeg"),
    ("major_18_moon", "File:RWS1909 - 18 Moon.jpeg"),
    ("major_19_sun", "File:RWS1909 - 19 Sun.jpeg"),
    ("major_20_judgement", "File:RWS1909 - 20 Judgement.jpeg"),
    ("major_21_world", "File:RWS1909 - 21 World.jpeg"),
]

SUITS = [
    ("cups", "Cups"),
    ("pentacles", "Pentacles"),
    ("swords", "Swords"),
    ("wands", "Wands"),
]


def build_card_map() -> list[tuple[str, str]]:
    items: list[tuple[str, str]] = list(MAJORS)
    for slug, wiki_suit in SUITS:
        for num in range(1, 15):
            items.append((f"{slug}_{num:02d}", f"File:RWS1909 - {wiki_suit} {num:02d}.jpeg"))
    items.append(("card_back", "File:Waite–Smith Tarot Roses and Lilies cropped.jpg"))
    return items


def api_query(params: dict[str, str]) -> dict:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def resolve_urls(items: list[tuple[str, str]]) -> dict[str, dict]:
    """Resolve direct image URLs and metadata in batches of 25."""
    by_title: dict[str, dict] = {}
    titles = [title for _, title in items]
    for idx in range(0, len(titles), 25):
        batch = titles[idx : idx + 25]
        data = api_query(
            {
                "action": "query",
                "titles": "|".join(batch),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|sha1",
                "format": "json",
            }
        )
        for page in data.get("query", {}).get("pages", {}).values():
            title = page.get("title")
            infos = page.get("imageinfo")
            if title and infos:
                by_title[title] = infos[0]
        time.sleep(0.25)
    return by_title


def download_file(url: str, dest: Path) -> None:
    for attempt in range(5):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
            dest.write_bytes(data)
            return
        except urllib.error.HTTPError as err:
            if err.code in (429, 500, 502, 503, 504) and attempt < 4:
                wait = 1.5 * (attempt + 1)
                print(f"  HTTP {err.code} on {dest.name}, retrying in {wait:.1f}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            raise


def convert_to_webp(src: Path, dst: Path, height: int, quality: int, cwebp_bin: str) -> None:
    subprocess.run(
        [
            cwebp_bin,
            "-quiet",
            "-q",
            str(quality),
            "-resize",
            "0",
            str(height),
            str(src),
            "-o",
            str(dst),
        ],
        check=True,
    )


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch Waite-Smith 1909 Public Domain deck.")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Output directory (default: local/decks/waite-smith-1909)")
    parser.add_argument("--height", type=int, default=900, help="Target WebP height in px (preserves aspect ratio)")
    parser.add_argument("--quality", type=int, default=82, help="WebP quality (0-100)")
    parser.add_argument("--delay", type=float, default=0.35, help="Delay in seconds between downloads")
    args = parser.parse_args()

    out_dir: Path = args.out.resolve()
    raw_dir = out_dir / "raw"
    webp_dir = out_dir / "webp"
    raw_dir.mkdir(parents=True, exist_ok=True)
    webp_dir.mkdir(parents=True, exist_ok=True)

    cwebp_bin = shutil.which("cwebp")
    items = build_card_map()
    print(f"Resolving {len(items)} Wikimedia Commons files...")
    resolved = resolve_urls(items)

    missing = [title for _, title in items if title not in resolved]
    if missing:
        print(f"Missing files from Wikimedia Commons: {missing}", file=sys.stderr)
        return 1

    manifest_cards: list[dict] = []
    downloaded = 0
    converted = 0
    total_raw_bytes = 0
    total_webp_bytes = 0

    for idx, (card_id, title) in enumerate(items, start=1):
        info = resolved[title]
        raw_path = raw_dir / f"{card_id}.jpg"
        webp_path = webp_dir / f"{card_id}.webp"

        if not raw_path.is_file() or raw_path.stat().st_size == 0:
            download_file(info["url"], raw_path)
            downloaded += 1
            if args.delay > 0:
                time.sleep(args.delay)

        total_raw_bytes += raw_path.stat().st_size

        webp_size = 0
        if cwebp_bin:
            if not webp_path.is_file() or webp_path.stat().st_size == 0:
                convert_to_webp(raw_path, webp_path, args.height, args.quality, cwebp_bin)
                converted += 1
            webp_size = webp_path.stat().st_size
            total_webp_bytes += webp_size

        manifest_cards.append(
            {
                "id": card_id,
                "wikimediaTitle": title,
                "sourceUrl": info["url"],
                "rawWidth": info.get("width"),
                "rawHeight": info.get("height"),
                "rawBytes": raw_path.stat().st_size,
                "webpBytes": webp_size,
                "webpSha256": sha256_file(webp_path) if webp_path.is_file() else None,
            }
        )

        if idx % 20 == 0 or idx == len(items):
            print(f"  Progress: {idx}/{len(items)} (downloaded={downloaded}, converted={converted})")

    manifest = {
        "deck": "Waite-Smith 1909 (Roses & Lilies / Pam-A)",
        "license": "Public Domain (1909 first edition; A. E. Waite d. 1942, Pamela Colman Smith d. 1951)",
        "sourceCategory": "https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies)",
        "targetHeightPx": args.height,
        "webpQuality": args.quality,
        "count": len(manifest_cards),
        "totalRawMB": round(total_raw_bytes / (1024 * 1024), 2),
        "totalWebpMB": round(total_webp_bytes / (1024 * 1024), 2),
        "cards": manifest_cards,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(
        f"Done: {len(manifest_cards)} files ready in {out_dir.name}/ "
        f"(raw={manifest['totalRawMB']} MB, webp={manifest['totalWebpMB']} MB)."
    )
    if not cwebp_bin:
        print("Note: `cwebp` was not found on PATH; raw JPEGs were saved without WebP conversion.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
