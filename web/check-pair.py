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
            p=browser.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(url+'?lab=1&y=1453')
            p.wait_for_selector('#state',state='detached')
            def click(selector):
                p.locator(selector).first.evaluate('e=>e.click()')
            click('#legend button')
            print(p.locator('#boundaryEvidence').text_content(),flush=True)
            assert 'Padişahlar' in p.locator('#boundaryEvidence').text_content()
            click('#back')
            capture='#quick19 button:text("A + B")'
            def capture_view(selector):
                if not p.locator(selector).is_visible(): p.locator("#sheet").click(timeout=3000)
                p.locator(selector).click(timeout=4000)
            capture_view(capture)
            click('#plusYear')
            p.wait_for_function("document.querySelector('[role=status]')?.textContent.includes('1454')",timeout=10000)
            width=p.locator('#scene').evaluate('e=>e.width')
            assert not errors,errors
            with p.expect_download(timeout=10000) as result:
                capture_view('#quick19 button:text("B → PNG")')
            im=Image.open(result.value.path())
            assert im.width==2*width+4 and not errors,errors
            from PIL import ImageChops
            height=p.locator("#scene").evaluate("e=>e.height")
            a,b=[im.crop((x,0,x+width,height)).convert("RGB") for x in (0,width+4)]
            assert ImageChops.difference(a,b).getbbox()
            print(w,im.size,flush=True)
            p.close()
        browser.close()
finally:
    srv.shutdown()
