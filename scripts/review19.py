"""Serve V18.1 on 8791 and V19 on 8792. Requires Chromium and Playwright."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('ATLAS_REPORT','/tmp'))
query="?lab=1&lang=tr&x=32&v=39&z=27&tilt=0&y=1453"
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for w,h in [(1366,768),(390,844),(360,800),(768,1024),(1920,1080)]:
  for v in [18,19]:
   a=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<=768,has_touch=w<=768)
   a.set_default_timeout(15000)
   a.on('pageerror',lambda e: print('ERROR',e))
   a.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
   c=a.context.new_cdp_session(a)
   a.add_init_script("""new MutationObserver(()=>{if(document.querySelector('#state'))window.seen=true;else if(window.seen&&!window.mark19)window.mark19=performance.now()}).observe(document,{childList:true,subtree:true})""")
   a.goto(f'http://localhost:{8773+v}/'+query)
   a.wait_for_function('window.mark19>0',timeout=40000)
   a.wait_for_timeout(1400)
   c.send('HeapProfiler.collectGarbage')
   print('METRIC',v,w,*a.evaluate('[Math.round(mark19),performance.getEntriesByType("resource").reduce((s,r)=>s+r.encodedBodySize,0),document.documentElement.scrollWidth]'),c.send('Runtime.getHeapUsage')['usedSize'])
   if v==18:
    a.screenshot(path=out/f'old-{w}.jpg');a.context.close();continue
   for design in ('ABC' if w in (390,1366) else 'A'):
    a.eval_on_selector('#style19',"""(el,v)=>{el.value=v;el.dispatchEvent(new Event("change",{bubbles:true}))}""",design)
    a.wait_for_timeout(900)
    a.screenshot(path=out/f'{design}-{w}.jpg',quality=88)
   if w<=768:a.click('#sheet')
   print('layout',w,a.evaluate('[...document.querySelectorAll("aside,#spaces,header,footer")].map(n=>n.scrollWidth-n.clientWidth)'))
   if w in (1366,390):
    a.select_option('#style19','A')
    a.fill('#search','Efes')
    a.wait_for_timeout(2200)
    print('past',a.locator('#past19').inner_text()[-480:])
    a.screenshot(path=out/f'place-{w}.jpg')
    a.select_option('#then19','395')
    a.click('[data-swap]')
    a.wait_for_timeout(700)
    a.click('#spaces [data-space=stories]')
    a.click('[data-tell="0"]')
    for step in range(5):
     if step:a.click('[data-step="1"]')
     a.wait_for_timeout(1300)
     print('step',step,a.locator('#phase').inner_text())
     a.screenshot(path=out/f'ef-{w}-{step}.jpg')
    a.click('[data-step="0"]')
    a.click('#spaces [data-space=explore]')
    a.fill('#search','Milet')
    a.wait_for_timeout(1000)
    assert 'MIL 194' in a.locator('#past19').text_content()
    a.click('#lang')
    print('EN',a.locator('#past19').text_content()[:80])
    a.screenshot(path=out/f'milet-{w}.jpg')
    a.click('#spaces [data-space=research]')
    assert a.locator('#delta17').count()
   a.context.close()
