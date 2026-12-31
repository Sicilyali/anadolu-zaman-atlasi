"""Verify tile coverage, processed cache reuse, movement and full-resolution parity."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import functools,os,sys,threading

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def run(browser,folder,width,new):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=folder))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page=browser.new_page(viewport={'width':width,'height':844 if width==390 else 768},service_workers='block')
    errors=[];requests=[]
    page.on('request',lambda r:requests.append(r.url))
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    def tiles():return [x for x in requests if '/tiles/' in x]
    def capture():
        page.wait_for_timeout(1200)
        css=page.add_style_tag(content='body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}')
        shot=page.screenshot()
        css.evaluate('node=>node.remove()')
        assert not errors,errors
        return shot
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/?lab=1&lang=tr&y=1453&style=A')
        page.wait_for_selector('#state',state='detached')
        first=capture()
        if new:
            assert len(tiles())==2 and all(any(e in u for u in tiles()) for e in ['.webp?', '.jpeg?']),tiles()
            assert not any('local.webp' in x or 'zones20' in x for x in requests),requests
            assert page.evaluate("performance.getEntriesByName('atlas-native-strip').length===1")
            assert page.evaluate("performance.getEntriesByName('atlas-height-band').length===1")
            assert not any('outer20' in x or '/pa20.' in x for x in requests)
            page.wait_for_function("performance.getEntriesByName('atlas-texture-stored').length>0")
            requests.clear()
            page.reload()
            page.wait_for_selector('#state',state='detached')
            assert first==capture()
            assert not tiles(),tiles()
            assert page.evaluate("performance.getEntriesByName('atlas-surface-hit').length===0")
            assert page.evaluate("performance.getEntriesByName('atlas-texture-hit').length===1")
        page.eval_on_selector('#minus','b=>b.click()')
        page.wait_for_timeout(1500)
        second=capture()
        if new:
            assert page.evaluate("performance.getEntriesByName('atlas-worker-tile').length>0")
            assert tiles() and any('outer20' in x for x in requests)
            print(width,'initial 2, repeat 0, zoom out',len(tiles()),flush=True)
            page.eval_on_selector('#mode',"""s=>{s.selectedIndex=1;s.dispatchEvent(new Event('change'))}""")
            page.wait_for_function("document.querySelector('#other').hidden===false")
            assert any('/pa20.' in x for x in requests)
            assert not errors,errors
        return first,second
    finally:
        page.context.close()
        server.shutdown()
        server.server_close()

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for width in (390,1366):
        old=run(b,sys.argv[1],width,False)
        new=run(b,sys.argv[2],width,True)
        print(width,'initial, zoomed parity',old[0]==new[0],old[1]==new[1],flush=True)
        assert old==new
    b.close()
