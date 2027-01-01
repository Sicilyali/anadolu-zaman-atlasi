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
        for w,h,path in [(1366,768,''),(390,844,'en/')]:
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
            years='Array.from(document.querySelectorAll("#twin iframe"),f=>f.contentDocument.querySelector("#current").textContent)'
            print(w,p.evaluate(years),flush=True)
            assert p.evaluate(years)==['1453','1878']
            p.locator('#twin .map select').last.select_option(label='1600')
            p.wait_for_selector('#paper:enabled')
            assert p.evaluate(years)==['1453','1600']
            p.locator('#swapPair').click()
            p.wait_for_selector('#paper:enabled')
            assert p.evaluate(years)==['1600','1453']
            frames=p.locator('#twin iframe')
            initial=frames.last.evaluate("f=>f.contentWindow.atlasPane.view()[2]")
            frames.last.hover()
            frames.last.click()
            p.wait_for_function("document.querySelector('#twin [role=status]').textContent.includes('°')")
            print(p.locator('#twin [role=status]').inner_text(),flush=True)
            result=p.locator("#twin [role=status]").inner_text()
            assert "İkinci kaynak" not in result and "Ottoman Empire · Cliopatria" not in result
            frames.last.hover()
            p.mouse.wheel(0,-120)
            p.wait_for_function("""()=>{let [a,b]=Array.from(document.querySelectorAll('#twin iframe'),f=>f.contentWindow.atlasPane.view());return a.every((n,i)=>Math.abs(n-b[i])<1e-5)}""")
            p.wait_for_timeout(800)
            assert frames.first.evaluate("f=>f.contentWindow.atlasPane.view()[2]") < initial
            p.screenshot(path='/tmp/twin'+str(w)+'.png')
            p.locator('#twin summary').click()
            p.locator('#mapTitle').fill('Anadolu’da siyasi sınırların değişimi' if w>500 else 'Anatolia in 1453')
            p.locator('#byline').fill('Sicilyali')
            p.locator('#applyPrint').click()
            if w<500:p.locator('#layout').select_option(label='B')
            with p.expect_download(timeout=45000) as download:p.locator('#paper').click()
            im=Image.open(download.value.path())
            assert im.size==(3508,2480) and abs(im.info['dpi'][0]-300)<.1
            print(im.size,im.info.get('dpi'),flush=True)
            if w>500:
                from PIL import ImageChops
                a,b=[im.crop((x,289,x+1620,1969)).convert("RGB") for x in (110,1778)]
                assert ImageChops.difference(a,b).getbbox()
            download.value.save_as('/tmp/atlas-'+str(w)+'.png')
            with p.expect_download(timeout=45000) as pdf:p.locator('#pdfOut').click()
            pdf.value.save_as('/tmp/atlas-'+str(w)+'.pdf')
            from pathlib import Path
            import zlib
            data=Path('/tmp/atlas-'+str(w)+'.pdf').read_bytes()
            assert b"/MediaBox [0 0 841.8898 595.2756]" in data
            raw=zlib.decompress(data.split(b"stream\n",1)[1])
            assert raw==im.convert("RGB").tobytes()
            print('PDF RGB matches PNG',flush=True)
            p.locator('#twin .map select').first.select_option(index=0)
            p.wait_for_selector('#paper:enabled')
            assert p.evaluate(years)[1]=='1453'
            assert frames.first.evaluate("f=>f.contentWindow.atlasPane.index()")==0
            p.locator('#twin .map select').last.select_option(index=642)
            p.wait_for_selector('#paper:enabled')
            assert frames.last.evaluate("f=>f.contentWindow.atlasPane.index()")==642
            im.thumbnail((680,480));im.save('/tmp/print'+str(w)+'.png')
            p.locator('#closeTwin').click()
            p.locator("#twin").wait_for(state="detached")
            assert not frames.count() and not errors,errors
            p.close()
        browser.close()
finally:
    srv.shutdown()
