import os
import shutil
import time
from playwright.sync_api import sync_playwright

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "recordings", "raw_final")
STATE = os.path.join(BASE, "recordings", "state.json")
URL = "https://clientflow-crm-navy.vercel.app"

os.makedirs(RAW, exist_ok=True)

CURSOR_SCRIPT = r"""
(() => {
  const add = () => {
    if (document.getElementById('__cursor')) return;
    const c = document.createElement('div');
    c.id = '__cursor';
    c.innerHTML = '<svg width="30" height="34" viewBox="0 0 30 34" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2L26 18L15.5 19.5L20 30L15 32L10.5 21L3 27V2Z" fill="white" stroke="#111827" stroke-width="1.8"/></svg>';
    Object.assign(c.style, {
      position: 'fixed', zIndex: '2147483647', pointerEvents: 'none',
      left: '960px', top: '540px', width: '30px', height: '34px',
      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.35))'
    });
    document.body.appendChild(c);
    document.addEventListener('mousemove', e => {
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
    }, { passive: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
"""

def add_cursor(page):
    page.add_init_script(CURSOR_SCRIPT)
    page.on("pageerror", lambda exc: print("PAGEERROR", exc))

def slow_move(page, x, y, steps=20):
    page.mouse.move(x, y, steps=steps)
    page.wait_for_timeout(500)

def pause(page, ms):
    page.wait_for_timeout(ms)

def make_context(browser, name, mobile=False, state=None):
    scene_dir = os.path.join(RAW, name)
    if os.path.isdir(scene_dir):
        shutil.rmtree(scene_dir)
    os.makedirs(scene_dir, exist_ok=True)
    viewport = {"width": 390, "height": 844} if mobile else {"width": 1920, "height": 1080}
    return browser.new_context(
        viewport=viewport,
        record_video_dir=scene_dir,
        record_video_size=viewport.copy(),
        storage_state=state,
        accept_downloads=True,
    )

def open_app(page, route=None, wait_selector=".app-shell"):
    page.goto(URL, wait_until="domcontentloaded")
    page.wait_for_selector(wait_selector, timeout=20000)
    pause(page, 1000)
    if route:
        page.evaluate("location.hash='" + route + "'")
        pause(page, 1500)

def login(page):
    page.wait_for_selector("#login-form")
    pause(page, 1500)
    slow_move(page, 600, 430)
    page.fill("#login-email", "admin@clientflow.com")
    pause(page, 700)
    page.fill("#login-password", "Admin@123")
    pause(page, 700)
    slow_move(page, 600, 610)
    page.click("#login-form button[type=submit]")
    page.wait_for_selector(".kpi", timeout=15000)
    pause(page, 3000)

def timed(name, fn, browser, **kwargs):
    start = time.time()
    fn(browser, **kwargs)
    print(f"{name}: {time.time() - start:.1f}s")

def run_login(browser):
    context = make_context(browser, "01_login")
    page = context.new_page()
    add_cursor(page)
    page.goto(URL, wait_until="domcontentloaded")
    page.wait_for_selector("#login-form", timeout=20000)
    pause(page, 2500)
    login(page)
    pause(page, 5000)
    slow_move(page, 1500, 700)
    pause(page, 3000)
    context.storage_state(path=STATE)
    page.close()
    context.close()

def run_dashboard(browser, state=None):
    context = make_context(browser, "02_dashboard", state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/dashboard")
    slow_move(page, 500, 300)
    pause(page, 2500)
    page.mouse.wheel(0, 500)
    pause(page, 2500)
    slow_move(page, 1200, 700)
    pause(page, 2500)
    page.mouse.wheel(0, 600)
    pause(page, 3500)
    page.mouse.wheel(0, -400)
    pause(page, 2500)
    page.close()
    context.close()

def run_customers(browser, state=None):
    context = make_context(browser, "03_customers", state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/customers")
    slow_move(page, 500, 260)
    page.fill("#customer-search", "Emma")
    pause(page, 2500)
    page.fill("#customer-search", "")
    page.wait_for_timeout(500)
    page.select_option("#customer-status-filter", "Active")
    pause(page, 2500)
    page.click("#customer-table-body button[data-view-customer]")
    pause(page, 2500)
    slow_move(page, 500, 600)
    page.mouse.wheel(0, 400)
    pause(page, 2500)
    page.evaluate("location.hash='#/customers'")
    pause(page, 1500)
    page.click("#add-customer-btn")
    pause(page, 1200)
    page.fill("#customer-name", "Demo Customer")
    page.fill("#customer-email", "demo.customer@example.com")
    page.fill("#customer-phone", "+1 (555) 555-0199")
    page.fill("#customer-company", "Demo Company")
    pause(page, 2000)
    page.click("#save-customer-btn")
    pause(page, 3500)
    page.close()
    context.close()

def run_activities_leads(browser, state=None):
    context = make_context(browser, "04_activities_leads", state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/activities")
    pause(page, 1200)
    page.click("#add-interaction-btn")
    pause(page, 1200)
    page.fill("#interaction-subject", "Customer check-in call")
    page.fill("#interaction-description", "Discussed account status and next steps.")
    page.select_option("#interaction-type", "Phone Call")
    pause(page, 1800)
    page.click("#save-interaction-btn")
    pause(page, 3500)
    page.select_option("#interaction-type-filter", "Phone Call")
    pause(page, 2500)
    page.evaluate("location.hash='#/leads'")
    pause(page, 2000)
    slow_move(page, 500, 300)
    page.mouse.wheel(0, 400)
    pause(page, 2500)
    page.select_option("#lead-table-body select.lead-status-select", "Qualified")
    pause(page, 2500)
    page.locator("#lead-table-body button[data-convert-lead]").first.click()
    pause(page, 1200)
    page.locator(".confirm-ok").click()
    pause(page, 3500)
    page.mouse.wheel(0, 500)
    pause(page, 3500)
    page.close()
    context.close()

def run_reports_settings(browser, state=None):
    context = make_context(browser, "05_reports_settings", state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/reports")
    page.select_option("#report-type", "lead-conversion")
    page.click("#generate-report-btn")
    page.wait_for_selector("#export-csv-btn")
    pause(page, 3000)
    slow_move(page, 1300, 500)
    page.click("#export-csv-btn")
    pause(page, 3000)
    page.evaluate("location.hash='#/settings'")
    pause(page, 2500)
    slow_move(page, 1200, 400)
    page.evaluate("document.getElementById('theme-toggle').click()")
    pause(page, 4000)
    page.mouse.wheel(0, 500)
    pause(page, 3000)
    page.evaluate("document.getElementById('theme-toggle').click()")
    pause(page, 3500)
    page.close()
    context.close()

def run_mobile(browser, state=None):
    context = make_context(browser, "06_mobile", mobile=True, state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/dashboard")
    slow_move(page, 200, 300)
    pause(page, 2000)
    page.click("#menu-btn")
    pause(page, 2500)
    page.click("a[data-route='#/customers']")
    pause(page, 2500)
    page.mouse.wheel(0, 500)
    pause(page, 4000)
    page.close()
    context.close()

def run_conclusion(browser, state=None):
    context = make_context(browser, "07_conclusion", state=state)
    page = context.new_page()
    add_cursor(page)
    open_app(page, "#/dashboard")
    page.mouse.wheel(0, 500)
    pause(page, 3500)
    page.evaluate("location.hash='#/settings'")
    pause(page, 2500)
    page.mouse.wheel(0, 500)
    pause(page, 3500)
    page.evaluate("location.hash='#/dashboard'")
    pause(page, 2500)
    slow_move(page, 900, 400)
    pause(page, 4000)
    page.close()
    context.close()

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        timed("login", run_login, browser)
        if not os.path.exists(STATE):
            raise SystemExit("Login state was not saved")
        timed("dashboard", run_dashboard, browser, state=STATE)
        timed("customers", run_customers, browser, state=STATE)
        timed("activities-leads", run_activities_leads, browser, state=STATE)
        timed("reports-settings", run_reports_settings, browser, state=STATE)
        timed("mobile", run_mobile, browser, state=STATE)
        timed("conclusion", run_conclusion, browser, state=STATE)
        browser.close()
    print("Recording complete.")

if __name__ == "__main__":
    main()
