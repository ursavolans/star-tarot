#!/usr/bin/env python3
"""Fetch and normalize the two public-domain decks scanned by the BnF (FR-06.1, TS-04).

- `dodal-1701`: Marseille tarot by Jean Dodal, 78 cards and the back.
- `petit-lenormand-1895`: Petit Lenormand by Geûens-Seaux, 36 cards and the back.

Downloads the scans from Wikimedia Commons into gitignored `local/decks/<deck>/raw`, trims the
edge of the scan, brings every card to one size, and writes WebP files named by card ID to
`local/decks/<deck>/webp`. With `--publish` the WebP files are copied to the app.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOCAL = ROOT / "local" / "decks"
PUBLIC = ROOT / "apps" / "web" / "public" / "decks"
USER_AGENT = "TarotLearnDeckFetcher/1.0 (https://commons.wikimedia.org/)"

MAJORS = [
    "fool", "magician", "high_priestess", "empress", "emperor", "hierophant", "lovers", "chariot",
    "justice", "hermit", "wheel_of_fortune", "strength", "hanged_man", "death", "temperance",
    "devil", "tower", "star", "moon", "sun", "judgement", "world",
]  # fmt: skip
# Card IDs keep the Waite-Smith number, while the Marseille order swaps these two (FR-08.8).
SHARED_NUMBER = {"justice": 11, "strength": 8}
SUITS = {"C": "cups", "D": "pentacles", "E": "swords", "B": "wands"}
LENORMAND_PRINT = 'File:Jeu de cartes divinatoire, dit "Petit Lenormand" - estampe - btv1b10529584r ({:02d} of 74).jpg'


def dodal_cards() -> dict[str, str]:
    cards = {}
    for place, slug in enumerate(MAJORS):
        number = SHARED_NUMBER.get(slug, place)
        cards[f"major_{number:02d}_{slug}"] = f"File:Jean Dodal M{place:02d}.jpg"
    for letter, suit in SUITS.items():
        for number in range(1, 15):
            cards[f"{suit}_{number:02d}"] = f"File:Jean Dodal {letter}{number:02d}.jpg"
    cards["card_back"] = "File:Jean Dodal Tarot reverse.jpg"
    return cards


def lenormand_cards() -> dict[str, str]:
    # The slugs live in the domain package, so the file names cannot drift from the card IDs.
    source = (ROOT / "packages" / "domain" / "src" / "lenormand.ts").read_text(encoding="utf-8")
    slugs = re.findall(r'slug: "([a-z]+)"', source)
    if len(slugs) != 36:
        raise SystemExit(f"Expected 36 Lenormand cards in the domain package, found {len(slugs)}.")
    cards = {}
    for index, slug in enumerate(slugs):
        # Every card is followed by its own back.
        cards[f"lenormand_{index + 1:02d}_{slug}"] = LENORMAND_PRINT.format(index * 2 + 1)
    cards["card_back"] = LENORMAND_PRINT.format(28)
    return cards


# `trim` is the share of width and height taken off each side of the scan.
DECKS = {
    "dodal-1701": {"cards": dodal_cards, "size": (492, 900), "trim": (0.006, 0.004)},
    "petit-lenormand-1895": {"cards": lenormand_cards, "size": (608, 900), "trim": (0.014, 0.010)},
}


def open_url(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(7):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code not in (429, 500, 502, 503, 504) or attempt == 6:
                raise
            time.sleep(5 * (attempt + 1))
        except (urllib.error.URLError, TimeoutError):
            if attempt == 6:
                raise
            time.sleep(5 * (attempt + 1))
    raise RuntimeError("unreachable")


def resolve(titles: list[str]) -> dict[str, dict]:
    found: dict[str, dict] = {}
    for start in range(0, len(titles), 25):
        query = urllib.parse.urlencode(
            {
                "action": "query",
                "titles": "|".join(titles[start : start + 25]),
                "prop": "imageinfo",
                "iiprop": "url|size|sha1",
                "format": "json",
            }
        )
        data = json.loads(open_url(f"https://commons.wikimedia.org/w/api.php?{query}"))
        for page in data.get("query", {}).get("pages", {}).values():
            if page.get("imageinfo"):
                found[page["title"]] = page["imageinfo"][0]
        time.sleep(1)
    return found


def convert(source: Path, target: Path, info: dict, deck: dict, quality: int) -> None:
    width, height = info["width"], info["height"]
    left, top = round(width * deck["trim"][0]), round(height * deck["trim"][1])
    subprocess.run(
        [
            "cwebp", "-quiet", "-q", str(quality), "-metadata", "none",
            "-crop", str(left), str(top), str(width - 2 * left), str(height - 2 * top),
            "-resize", str(deck["size"][0]), str(deck["size"][1]),
            str(source), "-o", str(target),
        ],
        check=True,
    )  # fmt: skip


def build(deck_id: str, quality: int, delay: float, publish: bool) -> None:
    deck = DECKS[deck_id]
    cards = deck["cards"]()
    raw, webp = LOCAL / deck_id / "raw", LOCAL / deck_id / "webp"
    raw.mkdir(parents=True, exist_ok=True)
    webp.mkdir(parents=True, exist_ok=True)

    found = resolve(list(cards.values()))
    missing = [title for title in cards.values() if title not in found]
    if missing:
        raise SystemExit(f"Missing on Wikimedia Commons: {missing}")

    manifest = []
    for card_id, title in cards.items():
        info = found[title]
        source, target = raw / f"{card_id}.jpg", webp / f"{card_id}.webp"
        if not source.is_file():
            source.write_bytes(open_url(info["url"]))
            time.sleep(delay)
        convert(source, target, info, deck, quality)
        manifest.append({"id": card_id, "title": title, "sha1": info["sha1"], "bytes": target.stat().st_size})
    (LOCAL / deck_id / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    total = sum(card["bytes"] for card in manifest) / 1024 / 1024
    print(f"{deck_id}: {len(manifest)} files, {total:.1f} MB")

    if publish:
        target_dir = PUBLIC / deck_id
        target_dir.mkdir(parents=True, exist_ok=True)
        for card in manifest:
            shutil.copyfile(webp / f"{card['id']}.webp", target_dir / f"{card['id']}.webp")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("deck", nargs="*", default=list(DECKS), help=f"decks to fetch: {', '.join(DECKS)}")
    parser.add_argument("--quality", type=int, default=78, help="WebP quality, 0-100")
    parser.add_argument("--delay", type=float, default=1.0, help="seconds between downloads")
    parser.add_argument("--publish", action="store_true", help="copy the result to apps/web/public/decks")
    args = parser.parse_args()
    if not shutil.which("cwebp"):
        print("`cwebp` is required (libwebp).", file=sys.stderr)
        return 1
    for deck_id in args.deck:
        build(deck_id, args.quality, args.delay, args.publish)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
