from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,h in [(390,844),(320,568),(1440,900)]:
        p=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(2400)
        p.goto((Path.cwd()/'gallery/index.html').as_uri()+'#flow')
        def button(name):
            return p.locator('.journey:visible,.lab:visible').get_by_role('button',name=name,exact=True)
        def tap(*names):
            for name in names:
                try:
                    button(name).click()
                    assert not errors,errors
                    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                except Exception:
                    print(name,errors,p.locator('body').inner_text(),flush=True)
                    raise
        def shot(label):
            if w==390:p.screenshot(path='design/review/'+label+'.png')
        tap('Get started','G Continue with Google','AK Aarif Khan aarif@example.com','Continue','Pickup location')
        p.get_by_role('searchbox',name='Search pickup').fill('Market Lane')
        tap('Switch role','Driver','Switch role','Customer','Pickup location')
        tap('Confirm on map','Use this pickup','Continue','Continue','Choose pickup time','Find carriers','Back')
        assert p.input_value('#demo-from')=='Market Lane'
        tap('See carriers','View details','Request booking')
        review=p.locator('.journey .reviewPage')
        assert 'Selected carrier' in review.inner_text() and 'No payment yet' in review.inner_text()
        review.get_by_role('button',name='Pickup time',exact=False).click()
        tap('Save pickup time','Send request to Imran','Continue as Driver','Continue setup')
        p.get_by_label('Confirm sample contact').check()
        tap('Continue','Continue')
        assert button('Review application').is_disabled()
        shot('documents')
        for name in ['Driving licence','Vehicle registration','Insurance','Vehicle photo']:
            tap(name+' Add','Use sample photo','Use this file')
        tap('Review application','Submit application')
        assert button('Accept at ₹700').count()==0
        tap('Review as admin')
        p.locator('.journey .google').click()
        p.locator('.journey [data-work=S04]').click()
        tap('Continue')
        p.fill('.journey [name=staffCode]','482613')
        tap('Verify')
        shot('approval')
        tap('Vehicle registration Review','Request clearer image','Confirm decision','Continue as Driver','Replace file')
        assert p.get_by_text('Retained',exact=True).count()==3
        tap('Vehicle registration Add','Use sample photo','Use this file','Resubmit','Review as admin')
        p.locator('.journey .google').click()
        p.locator('.journey [data-work=S04]').click()
        tap('Continue')
        p.fill('.journey [name=staffCode]','482613')
        tap('Verify')
        for name in ['Driving licence','Vehicle registration','Insurance','Vehicle photo']:
            tap(name+' Review','Mark checked')
        tap('Approve driver','Confirm decision','Continue as Driver','Open Work','Go online')
        shot('online')
        tap('New job request ₹700','Review response','Accept at ₹700','Continue as Customer','Confirm booking · ₹700','Continue as Driver','‹ Home')
        assert button('Go offline').count()==0
        tap('Current job ₹700','Head to pickup','Arrived at pickup','Load does not fit','Contact support','Resume after resolution')
        assert p.locator('#demo-code').is_visible()
        tap('Customer','‹ Home','Orders','View booking','Show pickup code')
        assert p.locator('.journey .code').inner_text()=='3184'
        tap('Continue as Driver')
        p.locator('.journey [name=checkedLoad]').check()
        p.fill('#demo-code','3184')
        tap('Verify and start trip','Customer','Simulate signal loss','Restore signal')
        shot('tracking')
        tap('Continue as Driver','Arrived at delivery')
        p.locator('.journey [name=checkedLoad]').check()
        p.fill('#demo-code','6259')
        tap('Verify delivery','Continue as Customer','Pay ₹700','Continue','I paid ₹700 in cash','Continue as Driver','‹ Home','Earnings')
        assert '₹0' in p.locator('.journey .number').first.inner_text()
        p.locator('.journey [data-work=transaction0]').click()
        tap('View payment','Confirm ₹700 received','‹ Home','Earnings')
        assert '₹700' in p.locator('.journey .number').first.inner_text()
        p.locator('.journey [data-work=transaction0]').click()
        tap('View earnings','‹ Home','Jobs','Past','View receipt','New booking','Switch role','Driver')
        assert button('Go offline').is_visible()
        print(w,'passed',flush=True)
        p.close()
