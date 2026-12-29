"""Smoke test a Pages preview and its V19.3 reference at the production URL paths."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
import sys,threading,os,statistics
from urllib.parse import urlsplit
import tempfile
production='--root' in sys.argv
if production:sys.argv.remove('--root')
if len(sys.argv)!=3:
    raise SystemExit('Usage: python check-compare.py /path/to/v19.3-root out [--root]')
live,preview=[Path(x).resolve() for x in sys.argv[1:3]]
tmp=tempfile.TemporaryDirectory()
dir=Path(tmp.name)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def translate_path(self,path):
        url=urlsplit(path).path
        for name,folder in [('/anadolu-zaman-atlasi/v20-preview/v19.3/',live),('/anadolu-zaman-atlasi/v20-preview/',preview),('/anadolu-zaman-atlasi/',preview if production else live)]:
            if url.startswith(name):
                self.directory=str(folder)
                return super().translate_path('/'+url[len(name):])
        return str(dir/'unknown')
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=dir))
threading.Thread(target=server.serve_forever,daemon=True).start()
root=f'http://127.0.0.1:{server.server_port}/anadolu-zaman-atlasi/'
archive=root+'v20-preview/v19.3/'
prefix=root if production else root+'v20-preview/'
def run(b,width=390,full=True):
    mob=width<500
    page=b.new_page(viewport=dict(width=width,height={360:800,390:844,768:1024,1366:768,1920:1080}[width]),is_mobile=mob,device_scale_factor=(2 if mob else 1),has_touch=mob)
    errors=[];urls=[]
    page.on('request',lambda r:urls.append(r.url) if r.resource_type=='document' else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r: errors.append((r.url,r.status)) if r.status>=400 else None)
    page.goto(prefix+'compare/?v=20.10')
    page.wait_for_timeout(350)
    def inside():
        assert page.evaluate("document.body.scrollWidth<=innerWidth"),'overflow'
        assert not errors,errors
    inside()
    assert 'V20.10' in page.title()
    assert page.locator('article a').count()==2
    assert page.locator('article a').nth(1).get_attribute('href').endswith('atlas-20.10.html?lab=1&lang=tr&y=1453&style=A&v=20.10')
    page.screenshot(path=str(dir/f'compare-{width}.png'),full_page=True)
    if full:
        page.click('button.run')
        page.wait_for_selector('.note',timeout=180000)
        print(width,page.locator('.note').inner_text(),len(urls),errors[:4],flush=True)
        inside()
        assert page.locator('.note[role=status]').count() and '3B' not in page.locator('.note').inner_text()
        assert len(urls)==7 and not page.locator('iframe').count()
        for url,i in zip(urls[1:],[0,1,1,0,0,1]):
            assert url.startswith(prefix+'atlas-20.10.html?' if i else archive+'?'),url
        for el in page.locator('article').all():
            nums=[int(x.split()[0]) for x in el.locator('li b').all_inner_texts()]
            assert statistics.median(nums)==int(el.locator('strong').inner_text().split()[0])
            assert el.locator('small b').inner_text()==str(sum(n<800 for n in nums))+'/3'
        page.screenshot(path=str(dir/f'result-{width}.png'),full_page=True)
        page.evaluate("Object.defineProperty(navigator, 'clipboard', {value:undefined})")
        page.click('.actions button:nth-child(2)')
        assert 'V20.10' in page.locator('textarea').input_value()
        page.click('header button')
        assert 'Open map' in page.locator('article a').first.inner_text()
        page.click('button.run')
        page.get_by_text('Stop',exact=True).click()
        page.wait_for_selector('[role=alert]')
        assert not page.locator('iframe').count()
        inside()
    print(width,'OK',flush=True)
    page.context.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for w in [390,1366,360,768,1920]:run(b,w,w in (390,1366))
    b.close()
server.shutdown()
server.server_close()
tmp.cleanup()
