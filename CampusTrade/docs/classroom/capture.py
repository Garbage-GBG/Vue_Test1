"""Capture classroom UI states in a fresh, disposable Edge context."""
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
root = Path(__file__).resolve().parents[2]
readme = (root / 'README.md').read_text(encoding='utf-8')

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 1200, 'height': 970}, reduced_motion='reduce')
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    button = page.get_by_role

    def click(name):
        button('button', name=name, exact=True).first.click()

    def login(handle, entry):
        click(entry)
        dlg = button('dialog', name='登录市集')
        password = re.search(r'`' + handle + r'`[^\n]*?`([^`]*![^`]*)`', readme)[1]
        dlg.get_by_label('账号', exact=True).fill(handle)
        dlg.get_by_label('密码', exact=True).fill(password)
        dlg.get_by_role('button', name=re.compile(r'^登\s*录$')).click()
        expect(dlg).to_be_hidden()

    def shot(name, area):
        area.evaluate('''async elem => Promise.all([...elem.querySelectorAll('img')]
            .filter(i => i.getAttribute('src')).map(i => i.decode()))''')
        area.screenshot(path=out / (name + '.png'), animations='disabled')

    page.goto(sys.argv[1], wait_until='networkidle')
    expect(button('link', name='广西科技师范学院校园二手商品管理系统', exact=True)).to_be_visible()
    shot('hero', page.locator('.hero'))
    search = button('searchbox')
    search.fill('相机')
    expect(button('button', name='查看复古胶片相机')).to_be_visible()
    shot('browse', page.locator('.filter-bar').locator('..'))
    search.clear()
    login('lin', '登录')
    click('发布闲置')
    page.get_by_label('商品名称').fill('校园演示相机')
    page.get_by_label('售价（元）').fill('150')
    page.get_by_label('商品描述').fill('功能正常，可在图书馆现场试机。')
    shot('publish', button('dialog', name='发布闲置').locator('.ant-modal-content'))
    click('提交审核')
    button('link', name='运营工作台').click()
    login('admin', '切换账号')
    button('button', name=re.compile('商品审核')).click()
    row = button('row').filter(has_text='校园演示相机')
    row.get_by_role('button', name=re.compile(r'^审\s*核$')).click()
    shot('review', page.locator('.ant-modal-content').filter(has=button('button', name='批准上架')))
    click('批准上架')
    button('link', name='返回市集').click()
    search.fill('校园演示相机')
    expect(button('button', name='查看校园演示相机')).to_be_visible()
    search.clear()
    button('link', name='个人中心').click()
    login('lin', '切换账号')
    button('link', name='逛市集').click()
    click('查看复古胶片相机')
    click('发起议价')
    button('spinbutton', name='报价（元）').fill('120')
    click('发送报价')
    button('link', name='个人中心').click()
    click('我的交易')
    camera = button('article').filter(has_text='复古胶片相机')
    expect(camera).to_contain_text('待卖家回复')
    login('qiu', '切换账号')
    camera.get_by_role('button', name='同意报价').click()
    expect(camera).to_contain_text('待面交')
    expect(camera).to_contain_text('图书馆')
    login('lin', '切换账号')
    shot('handover', camera)
    camera.get_by_role('button', name='确认面交').click()
    expect(camera).to_contain_text('已完成')
    shot('completed', camera)
    assert not errors, errors
    browser.close()
print('Six classroom captures saved; publish/approve and handover flows verified.')
