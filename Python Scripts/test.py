"""
Scrape every song title (and which page it was on) from
https://www.musicnotes.com/artists/sheet-music-boss

Pagination stops when the site redirects ?page=N back to the base URL.

Setup:
    pip install playwright
    playwright install chromium

Run:
    python scrape_musicnotes.py
"""

import json
import time
from urllib.parse import urlparse, parse_qs

from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

BASE_URL = "https://www.musicnotes.com/artists/sheet-music-boss"
OUTPUT_FILE = "sheet_music_boss_songs.json"
DELAY_SECONDS = 1.5          # be polite between page loads
HEADLESS = True              # set False if Cloudflare blocks headless mode
MAX_PAGES = 500              # safety cap so a bug can never loop forever


def was_redirected_to_base(final_url: str) -> bool:
    """True if the final URL no longer has a ?page= parameter."""
    parsed = urlparse(final_url)
    return "page" not in parse_qs(parsed.query)


def extract_cards(page):
    """Return a list of {title, artist, sku, url} for each card on the page."""
    page.wait_for_selector(".browse-card", timeout=15000)
    return page.eval_on_selector_all(
        ".browse-card",
        """cards => cards.map(card => {
            const title  = card.querySelector('.browse-card-title');
            const artist = card.querySelector('.browse-card-artist');
            const link   = card.querySelector('a.browse-card-link');
            return {
                title:  title  ? title.textContent.trim()  : null,
                artist: artist ? artist.textContent.trim() : null,
                sku:    card.getAttribute('data-sku'),
                url:    link   ? link.href : null,
            };
        })""",
    )


def main():
    results = {}  # page number -> list of songs

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=HEADLESS)
        context = browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
        )
        page = context.new_page()

        page_num = 1
        while page_num <= MAX_PAGES:
            url = BASE_URL if page_num == 1 else f"{BASE_URL}?page={page_num}"
            print(f"Loading page {page_num}: {url}")

            try:
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                # Give any client-side redirect a moment to fire
                page.wait_for_load_state("networkidle", timeout=15000)
            except PlaywrightTimeout:
                print("  (timeout waiting for network idle, continuing anyway)")

            # Past the last page the site redirects back to the base URL
            if page_num > 1 and was_redirected_to_base(page.url):
                print(f"  Redirected to {page.url} -> no more pages.")
                break

            try:
                songs = extract_cards(page)
            except PlaywrightTimeout:
                print("  No song cards found on this page; stopping.")
                break

            if not songs:
                print("  Empty page; stopping.")
                break

            results[page_num] = songs
            print(f"  Found {len(songs)} songs")

            page_num += 1
            time.sleep(DELAY_SECONDS)

        browser.close()

    total = sum(len(v) for v in results.values())
    output = {
        "source": BASE_URL,
        "total_pages": len(results),
        "total_songs": total,
        "pages": {str(k): v for k, v in results.items()},
    }

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(f"\nDone. {total} songs across {len(results)} pages -> {OUTPUT_FILE}")


if __name__ == "__main__":
    main()