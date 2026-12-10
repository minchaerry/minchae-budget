#!/usr/bin/env python3
"""Render PWA icons from SVG with Chromium (crisp, no extra deps)."""
import pathlib
import sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
ICONS = ROOT / "icons"

TARGETS = [
    ("icon.svg", "icon-192.png", 192),
    ("icon.svg", "icon-512.png", 512),
    ("icon.svg", "apple-touch-icon.png", 180),
    ("maskable.svg", "maskable-512.png", 512),
]


def main() -> int:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for src, out, size in TARGETS:
            page = browser.new_page(viewport={"width": size, "height": size}, device_scale_factor=1)
            svg = (ICONS / src).read_text(encoding="utf-8")
            svg = svg.replace('width="512" height="512"', 'style="width:100vw;height:100vh;display:block"', 1)
            page.set_content(
                "<html><body style='margin:0;overflow:hidden;background:#FFF7F9'>" + svg + "</body></html>"
            )
            page.wait_for_timeout(250)
            page.screenshot(path=str(ICONS / out), clip={"x": 0, "y": 0, "width": size, "height": size})
            page.close()
            print("wrote", ICONS / out)
        browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
