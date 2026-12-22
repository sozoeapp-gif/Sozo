from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch()
    errors=[]
    for w,h in [(320,568),(390,844),(1440,900)]:
        p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_default_timeout(2000)
        p.goto((Path.cwd()/'gallery/index.html').as_uri())
        def tap(*names):
            for name in names:
                p.locator('.lab').get_by_role('button',name=name,exact=True).click()
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
        p.locator('#launch').click()
        p.get_by_role('button',name='Quick test').click()
        if w==390:p.screenshot(path='design/review/demo.png')
        p.fill('#demo-kg','800')
        tap('Review booking')
        assert '750' in p.locator('.lab [role=alert]').inner_text()
        p.fill('#demo-kg','90')
        tap('Review booking','Request truck','Continue as Driver','Offer ₹750','Continue as Customer','Accept ₹750','Continue as Driver','Arrived at pickup')
        for code in ('0000','1111','3333'):
            p.fill('#demo-code',code)
            tap('Verify and start trip')
        tap('Simulate support reopening','Customer','Show pickup code')
        code=p.locator('.code').inner_text()
        tap('Continue as Driver')
        p.fill('#demo-code',code)
        tap('Verify and start trip','Arrived at delivery','Receiver unavailable','Resume after resolution','Customer','Show delivery code')
        second=p.locator('.code').inner_text()
        assert second!=code
        tap('Continue as Driver')
        p.fill('#demo-code',second)
        tap('Verify delivery','Continue as Customer','I paid ₹750 in cash','Continue as Driver','Report missing cash','Continue as Customer','I paid ₹750 in cash','Continue as Driver','Confirm ₹750 received')
        p.reload()
        assert 'Payment confirmed' in p.locator('.lab h1').inner_text()
        tap('New booking','Review booking','Request truck','Cancel booking','Keep booking','Continue as Driver','Accept at ₹700','Cancel booking','Confirm cancellation','‹ Gallery')
        p.locator('#launch').wait_for()
        print(w,'passed',flush=True)
        p.close()
    assert not errors,errors
