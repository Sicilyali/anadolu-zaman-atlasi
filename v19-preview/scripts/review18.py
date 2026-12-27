"""Serve V17 and V18 at localhost:8767 and :8768. Requires Playwright and Chromium."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('ATLAS_REPORT','/tmp'))
query='?lab=1&lang=en&layers=000000001&deltas=1&cores=1&y=395&x=27.33&v=37.75&z=1.28&tilt=0.18'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for w,h in [(390,844),(1366,768),(360,800),(768,1024),(1920,1080)]:
  for v in [17,18]:
   a=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<=768,has_touch=w<=768)
   a.on('pageerror',lambda e:print('ERROR',e))
   a.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
   c=a.context.new_cdp_session(a)
   a.add_init_script("""new MutationObserver(()=>{if(document.querySelector('#state'))window.seen=true;else if(window.seen&&!window.mark18)window.mark18=performance.now()}).observe(document,{childList:true,subtree:true})""")
   a.goto(f'http://localhost:{8750+v}/'+query,timeout=65000)
   a.wait_for_function('window.mark18>0',timeout=60000)
   a.wait_for_timeout(1500)
   c.send('HeapProfiler.collectGarbage')
   print('METRIC',v,w,*a.evaluate('[Math.round(mark18),performance.getEntriesByType("resource").reduce((s,r)=>s+r.encodedBodySize,0),document.documentElement.scrollWidth]'),c.send('Runtime.getHeapUsage')['usedSize'])
   a.screenshot(path=out/f'{v}-{w}.jpg',quality=85)
   if v==18:
    if w<=768:
     a.click('#sheet');a.click('#sheet')
     assert 'tall' in a.locator('aside').get_attribute('class')
    print('LAYOUT',w,a.evaluate('[...document.querySelectorAll("header,aside,#spaces,#guide,footer")].map(n=>n.scrollWidth-n.clientWidth)'))
    assert a.eval_on_selector_all('#jump option','els=>els.slice(1).every(n=>n.textContent.includes(" · ")&&!n.textContent.includes("undefined"))')
    a.select_option('#core17','2')
    assert not a.locator('#delta17 svg').count()
    assert 'No quantitative' in a.locator('#delta17').inner_text()
    if w==390:
     a.context.grant_permissions(['clipboard-read','clipboard-write'])
     a.click('#share');url=a.evaluate('navigator.clipboard.readText()')
     print('URL',url)
     a.goto(url);a.wait_for_function('window.mark18>0',timeout=60000)
     assert a.locator('#core17').input_value()=='2'
     if 'fold' in a.locator('aside').get_attribute('class'):a.click('#sheet');a.click('#sheet')
    a.select_option('#core17','1')
    assert a.locator('#delta17 svg rect[stroke]').count()==1
    a.screenshot(path=out/f'open-{w}.jpg')
    if w<=768:
     a.mouse.move(100,140);a.mouse.down();a.mouse.move(135,143);a.mouse.up()
     print('DRAG',w,a.locator('aside').get_attribute('class'))
    if w==1366:
     for space in ['explore','networks','landscape','research']:
      a.click('#spaces [data-space="'+space+'"]')
      a.wait_for_timeout(1300)
      print(space,a.locator('#borders').get_attribute('class'))
      a.screenshot(path=out/f'{space}.jpg')
     a.click('#night');a.wait_for_timeout(500);a.screenshot(path=out/'night.jpg')
   a.context.close()
