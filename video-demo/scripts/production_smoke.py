import json
import os
import time
from playwright.sync_api import sync_playwright

URL = "https://clientflow-crm-navy.vercel.app"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "recordings", "production_smoke.json")

console_errors = []
page_errors = []
failed_requests = []

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda exc: page_errors.append(str(exc)))
    page.on("requestfailed", lambda req: failed_requests.append(f"{req.method} {req.url} :: {req.failure}"))

    result = {"url": URL, "checks": {}, "console_errors": console_errors, "page_errors": page_errors, "failed_requests": failed_requests}

    response = page.goto(URL, wait_until="domcontentloaded", timeout=30000)
    result["http_status"] = response.status if response else None
    page.wait_for_selector("#login-form", timeout=20000)
    result["checks"]["login_page"] = page.locator("#login-form").is_visible()

    page.fill("#login-email", "admin@clientflow.com")
    page.fill("#login-password", "Admin@123")
    page.click("#login-form button[type=submit]")
    page.wait_for_selector(".kpi", timeout=20000)
    result["checks"]["login"] = page.locator(".app-shell").is_visible()
    result["checks"]["dashboard_kpis"] = page.locator(".kpi").count() >= 6
    result["checks"]["total_customers_text"] = page.locator("body").inner_text().find("Total Customers") >= 0

    routes = {
        "customers": "#/customers",
        "leads": "#/leads",
        "activities": "#/activities",
        "reports": "#/reports",
        "settings": "#/settings",
        "user_management": "#/users",
    }
    for name, route in routes.items():
        page.evaluate("location.hash = '" + route + "'")
        page.wait_for_timeout(1200)
        body = page.locator("body").inner_text()
        result["checks"][name] = len(body.strip()) > 100
        result["checks"][name + "_text"] = body[:200]

    # Exercise key controls without saving destructive changes.
    page.evaluate("location.hash = '#/customers'")
    page.wait_for_timeout(1000)
    page.fill("#customer-search", "Emma")
    page.wait_for_timeout(600)
    result["checks"]["customer_search"] = "Emma" in page.locator("#customer-table-body").inner_text()
    page.fill("#customer-search", "")
    page.click("#add-customer-btn")
    page.wait_for_timeout(600)
    result["checks"]["add_customer_modal"] = page.locator("#customer-modal").is_visible()
    page.click("#close-customer-modal-btn")
    page.wait_for_timeout(400)

    page.evaluate("location.hash = '#/settings'")
    page.wait_for_timeout(1000)
    page.evaluate("document.getElementById('theme-toggle').click()")
    page.wait_for_timeout(700)
    result["checks"]["dark_mode"] = page.evaluate("document.body.classList.contains('dark') || document.documentElement.classList.contains('dark')")
    page.evaluate("document.getElementById('theme-toggle').click()")
    page.wait_for_timeout(700)

    result["checks"]["console_errors"] = len(console_errors) == 0
    result["checks"]["page_errors"] = len(page_errors) == 0
    result["checks"]["failed_requests"] = len(failed_requests) == 0
    result["passed"] = all(v for k, v in result["checks"].items() if isinstance(v, bool))

    page.close()
    context.close()
    browser.close()

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2)
print(json.dumps(result, indent=2))
