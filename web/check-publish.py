"""Exercise both languages, cold and warm starts, scoped caching and accessibility."""
import os,functools,threading,time
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image
from xml.etree import ElementTree
import json
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

root=Path('out')
for name,size in [('kapak.webp',(1300,850)),('og.jpg',(1280,640)),('mobile.png',(390,844)),('apple-touch-icon.png',(180,180)),('favicon.ico',(32,32))]:
    assert Image.open(root/name).size==size
assert len(ElementTree.parse(root/'sitemap.xml').getroot())==2
assert (root/'robots.txt').is_file()
for f in ('index.html','en/index.html'):
    raw=(root/f).read_text()
    assert 'noindex' not in raw and 'lang="'+('en' if f.startswith('en') else 'tr')+'"' in raw[:65]
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)+'/'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
        for w,h in [(390,844),(1366,768)]:
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
            p.set_default_timeout(20000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
            for path,lang in [('', 'tr'),('en/','en')]:
                p.goto(url+path)
                p.wait_for_selector('#state',state='detached')
                assert p.locator('html').get_attribute('lang')==lang
                assert p.locator('link[rel=alternate]').count()==3
                assert p.locator('link[rel=canonical]').get_attribute('href')=='https://sicilyali.github.io/anadolu-zaman-atlasi/'+path
                assert p.locator('meta[name=description]').count()==1
                assert p.locator('meta[property="og:image"]').count()==1
                d=json.loads(p.locator('script[type="application/ld+json"]').text_content())
                assert [k['@type'] for k in d['@graph']]==['SoftwareApplication','Dataset']
                files=p.evaluate("performance.getEntriesByType('resource').map(e=>e.name)")
                assert not any(f.endswith(('world.bin','base.bin','opening20.bin','epochs20.bin','3.jpeg')) for f in files),files
                assert any(f.endswith('light.avif') for f in files)
                assert p.eval_on_selector('#scale','e=>parseFloat(getComputedStyle(e).fontSize)>=12')
                if w<500:
                    assert p.evaluate('Array.from(document.querySelectorAll("header>button,nav button")).every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44 && b.getBoundingClientRect().right<=innerWidth+1)')
                p.wait_for_function("!!navigator.serviceWorker.controller")
                for i in range(2):
                    p.locator('#lang').evaluate('e=>e.click()')
                    assert p.locator('html').get_attribute('lang')==([{'en':'tr','tr':'en'}[lang],lang][i])
                assert p.url==url+path,p.url
            p.goto(url)
            p.wait_for_selector('#state',state='detached')
            p.wait_for_function("performance.getEntriesByName('atlas-texture-stored').length>0||performance.getEntriesByName('atlas-texture-hit').length>0")
            for i in range(3):
                p.reload(wait_until='domcontentloaded')
                p.wait_for_selector('#state',state='detached')
                print(w,'reload to two frames',p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(Math.round(performance.now())))))"),flush=True)
            assert not errors,errors
            p.context.set_offline(True)
            for path,lang in [('en/','en'),('','tr')]:
                p.goto(url+path)
                p.wait_for_selector('#state',state='detached')
                assert p.locator('html').get_attribute('lang')==lang
                assert p.locator('#current').text_content()=='1453'
            print(w,'SEO, assets, language, cached 1453 offline OK',flush=True)
            p.context.close()
        browser.close()
finally:
    srv.shutdown()
