"""Capture the local demo in headless Edge; requires Python Playwright."""
import sys
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4179/'
out = Path(__file__).resolve().parents[1] / 'docs' / 'screenshots'
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1200}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url, wait_until='networkidle')
    expect(page.get_by_role('heading', name='逛逛市集.')).to_be_visible()
    images = page.locator('.hero img, .product-grid img').evaluate_all('''async imgs =>
        Promise.all(imgs.map(async img => { await img.decode(); return img.naturalWidth; }))''')
    assert len(images) == 15 and min(images) > 0, images
    page.screenshot(path=out / 'market-desktop.png', animations='disabled')
    page.set_viewport_size({'width': 390, 'height': 1000})
    assert page.evaluate('document.documentElement.scrollWidth') == 390
    page.screenshot(path=out / 'market-mobile.png', animations='disabled')
    page.set_viewport_size({'width': 1440, 'height': 1000})
    page.get_by_role('link', name='运营工作台').click()
    page.get_by_role('button', name='登录工作台', exact=True).click()
    login = page.get_by_role('dialog', name='登录市集')
    expect(login).not_to_contain_text(re.compile('演示|快捷体验'))
    page.screenshot(path=out / 'login.png', animations='disabled')
    login.get_by_label('账号', exact=True).fill('admin')
    login.get_by_label('密码', exact=True).fill('Admin!Fern94')
    login.get_by_role('button', name=re.compile(r'^登\s*录$')).click()
    expect(login).to_be_hidden()
    expect(page.get_by_role('heading', name='运营总览')).to_be_visible()
    expect(page.get_by_text('已登录', exact=True)).to_be_hidden()
    page.mouse.move(0, 0)
    page.screenshot(path=out / 'operations.png', animations='disabled')
    page.get_by_role('button', name='商品审核').click()
    expect(page.get_by_role('row', name='摄影社备用机身', exact=False)).to_be_visible()
    page.screenshot(path=out / 'moderation.png', animations='disabled')
    page.set_viewport_size({'width': 390, 'height': 940})
    page.wait_for_function('window.innerWidth === 390')
    width, overflow = page.evaluate('''() => [document.documentElement.scrollWidth,
        [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > 390)
            .slice(0, 20).map(e => [e.tagName, e.className, e.getBoundingClientRect().right])]''')
    assert width == 390, (width, overflow)
    page.screenshot(path=out / 'moderation-mobile.png', animations='disabled')
    assert not errors, errors
    browser.close()
print(f'6 screenshots saved to {out}; all 15 market images decoded.')
