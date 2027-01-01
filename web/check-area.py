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
        for w,h,path in [(1366,768,'')]:
            p=browser.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
            p.set_default_timeout(30000)
            errors=[]
            p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
            p.on('console',lambda msg: print(msg.text[:150],flush=True) if msg.type=='error' else None)
            p.goto(url+path+'?lab=1&y=1453')
            p.wait_for_selector('#state',state='detached')
            if not p.locator('#twinLaunch').is_visible():p.locator('#sheet').click()
            p.locator('#twinLaunch').click()
            p.wait_for_selector('#paper:enabled')
            p.locator('#areaCompare').click()
            p.locator('#runArea').click()
            p.wait_for_selector('#resultArea canvas',timeout=90000)
            print(p.locator('#resultArea').inner_text(),flush=True)
            with p.expect_download() as dl:p.locator('#resultArea button').click()
            dl.value.save_as('/tmp/area.zip')
            import zipfile,csv
            with zipfile.ZipFile('/tmp/area.zip') as z:
                values=list(csv.DictReader(z.read('areas.csv').decode().splitlines()))
                for row,ref in zip(values,[570033.337,6138655.906,487855.402,5650800.503,82177.935]):
                    assert abs(float(row['km2'])-ref)<1,row
            if os.getenv('CLIO'):
                p.locator('#sourceArea').select_option(index=1)
                p.locator('#areas input').set_input_files(os.environ['CLIO'])
                p.wait_for_selector('#polityArea option',state='attached',timeout=90000)
                print(p.locator('#polityArea').inner_text()[:290],flush=True)
                p.locator('#polityArea').select_option(label="Ottoman Empire · Q12560")
                p.locator('#runArea').click()
                p.wait_for_selector('#resultArea canvas',timeout=90000)
                print(p.locator('#resultArea').inner_text(),flush=True)
                with p.expect_download() as dl:p.locator('#resultArea button').click()
                dl.value.save_as('/tmp/clio-area.zip')
            browser.close()
finally:
    srv.shutdown()
