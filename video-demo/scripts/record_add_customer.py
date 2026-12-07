import os
import shutil
from playwright.sync_api import sync_playwright

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "recordings", "raw_final", "03b_add_customer")
STATE = os.path.join(BASE, "recordings", "state.json")
URL = "https://clientflow-crm-navy.vercel.app"

if os.path.isdir(RAW):
    shutil.rmtree(RAW, ignore_errors=True)
os.makedirs(RAW, exist_ok=True)

CURSOR = r"""
(() => {
  const add = () => {
    if (document.getElementById('__cursor')) return;
    const c = document.createElement('div');
    c.id = '__cursor';
    c.innerHTML = '<svg width="30" height="34" viewBox="0 0 30 34" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2L26 18L15.5 19.5L20 30L15 32L10.5 21L3 27V2Z" fill="white" stroke="#111827" stroke-width="1.8"/></svg>';
    Object.assign(c.style, {position:'fixed',zIndex:'2147483647',pointerEvents:'none',left:'960px',top:'540px',width:'30px',height:'34px',filter:'drop-shadow(0 2px 4px rgba(0,0,0,.35))'});
    document.body.appendChild(c);
    document.addEventListener('mousemove', e => { c.style.left=e.clientX+'px'; c.style.top=e.clientY+'px'; }, {passive:true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    context = browser.new_context(
        viewport={"width": 1920, "height": 1080},
        record_video_dir=RAW,
        record_video_size={"width": 1920, "height": 1080},
        storage_state=STATE,
    )
    page = context.new_page()
    page.add_init_script(CURSOR)
    page.goto(URL, wait_until="domcontentloaded")
    page.wait_for_selector(".app-shell", timeout=20000)
    page.wait_for_timeout(1000)
    page.evaluate("location.hash='#/customers'")
    page.wait_for_timeout(1500)
    page.click("#add-customer-btn")
    page.wait_for_timeout(1500)
    page.fill("#customer-name", "Demo Customer")
    page.fill("#customer-email", "demo.customer@example.com")
    page.fill("#customer-phone", "+1 (555) 555-0199")
    page.fill("#customer-company", "Demo Company")
    page.fill("#customer-notes", "Interested in the annual support plan.")
    page.wait_for_timeout(2500)
    page.click("#save-customer-btn")
    page.wait_for_timeout(4000)
    page.close()
    context.close()
    browser.close()
print("Add-customer scene recorded.")
