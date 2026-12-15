"""Rebuild the optional Balanced WebP cache with Playwright and Chromium."""
import base64
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def render(url):
    out = Path(__file__).resolve().parents[1] / "cinema" / "frames"
    out.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 960, "height": 760})
        page.goto(url)
        page.locator("#cel-stage").scroll_into_view_if_needed()
        page.wait_for_selector("#cel-quality:enabled")
        page.select_option("#cel-quality", index=1)
        for i in range(288):
            encoded = page.evaluate("""t => {
                const slider = document.querySelector('#cel-time')
                slider.value = t
                slider.dispatchEvent(new Event('input'))
                return document.querySelector('#cel-stage').toDataURL('image/webp', .88)
            }""", i / 12)
            if not encoded.startswith("data:image/webp;base64,"):
                raise RuntimeError("WebP frame unavailable")
            (out / f"{i:03d}.webp").write_bytes(base64.b64decode(encoded.split(",")[1]))
        browser.close()


if __name__ == "__main__":
    render(sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000/#cinematic")
