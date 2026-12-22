"""Run with python gallery-src/compare.py before|after. Uses local Playwright Chromium."""
import sys, json, html
from pathlib import Path
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[1]
dest = base / 'design' / 'review'
stage = sys.argv[1]
assert stage in ('before','after')
(dest/stage).mkdir(exist_ok=True,parents=True)
refs = {'S01':'../Sozo-Welcome-Night.png','S02':'../Sozo-Google-Login.png'}
refs.update({f.name[:3]:'../screens/'+f.name for f in sorted((base/'design/screens').glob('[CD]*.png'))})
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=b.new_page(viewport={'width':390,'height':844})
    p.on('pageerror',lambda e: print('browser error:',e))
    p.goto((base/'gallery/index.html').as_uri())
    data={}
    for key in p.evaluate('Object.keys(records)'):
        p.evaluate("""id=>{states={};role=id.startsWith('D')?'driver':'customer';active=id;draw();show()}""",key)
        p.evaluate("""()=>{document.getElementById('review').style.setProperty('display','none','important')}""")
        p.wait_for_timeout(80)
        p.locator('#stage').screenshot(path=dest/stage/(key+'.png'))
        data[key]=p.evaluate("""()=>Object.fromEntries(['h1','.head','.photo','.action','.sheet','.tabs','.row','.field','[data-map]','.scroller','.detail'].map(sel=>{
          const e=document.querySelector('#stage '+sel);
          if (!e) return [sel,null];
          const r=e.getBoundingClientRect();
          return [sel,[Math.round(r.top),Math.round(r.height),parseFloat(getComputedStyle(e).fontSize),e.scrollHeight-e.clientHeight]]
        }))""")
        p.evaluate("document.querySelector('#viewer').close()")
    (dest/(stage+'.json')).write_text(json.dumps(data,indent=1))
    modes=['before']+(['after'] if stage=='after' else [])
    assets='<style>body{background:#e5e8ee;font:600 15px system-ui;margin:18px}nav{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:22px}section{display:flex;gap:14px;margin-bottom:16px}figure{margin:0}img{display:block;height:clamp(280px,64vw,740px);width:auto;box-shadow:0 2px 10px #0001}figcaption{padding:8px 0}a{color:#25375b}</style>'
    def column(key,t,src):
        return f'<figure><figcaption>{key} · {t}</figcaption><a href="{src}"><img src="{src}"></a></figure>'
    pairs={}
    for key in data:
        col=column(key,'Concept',refs[key]) if key in refs else ''
        pairs[key]=f'<section id="{key}">'+col+''.join(column(key,m.title(),f'{m}/{key}.png') for m in modes)+'</section>'
    header='<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sozo screen audit</title>'+assets
    (dest/'index.html').write_text(header+'<h1>Sozo · Screen comparison</h1><nav>'+''.join(f'<a href="#{k}">{k}</a>' for k in pairs)+'</nav>'+''.join(pairs.values()),encoding='utf8')
    q=b.new_page(viewport={'width':1300,'height':930})
    for i,group in enumerate([['S01','S02','C01','C03'],['C05','C08','C16','C19'],['C22','D01','D04','D11'],['D38','D22','D24','D31'],['D08','D09','D10','C27']]):
        q.goto((dest/'index.html').as_uri())
        q.evaluate("""ids=>{document.body.innerHTML=ids.map(id=>document.getElementById(id).outerHTML).join('')}""",group)
        q.add_style_tag(content='body{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px}img{height:402px}section{gap:5px;margin:0}')
        q.screenshot(path=dest/(stage+str(i)+'.jpg'),quality=90)
    print(len(data),'screens;',len(refs),'references')
    b.close()
