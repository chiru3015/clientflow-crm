import os
from playwright.sync_api import sync_playwright

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TITLES = os.path.join(BASE, "assets", "titles")

jobs = [
    ("opening.html", "opening.png", 1920, 1080),
    ("closing.html", "closing.png", 1920, 1080),
    ("thumbnail.html", "thumbnail_1920.png", 1920, 1080),
    ("mobile_background.html", "mobile_background.png", 1920, 1080),
]

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    for html, png, width, height in jobs:
        context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
        page = context.new_page()
        page.goto("file:///" + os.path.join(TITLES, html).replace("\\", "/"))
        page.wait_for_load_state("networkidle")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(800)
        page.screenshot(path=os.path.join(TITLES, png), full_page=False)
        context.close()
        print("Created", png)
    browser.close()
