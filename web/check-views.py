"""Compare map and label pixels across desktop, mobile and tablet, including DPR 2."""
import functools, os, sys, threading
import http.server as http
from playwright.sync_api import sync_playwright

class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve(root):
    server = http.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

def check(browser, server, width, height, query, new, block_strip=False):
    mobile = width < 500
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile,
                            has_touch=mobile, device_scale_factor=2 if mobile else 1,
                            service_workers='block')
    errors, requests = [], []
    if block_strip:
        page.route('**/tiles/{north,east}.webp*',lambda route: route.abort())
    page.add_init_script('''window.uploadCount=0;window.firstUploads=null;
      const gl=WebGL2RenderingContext.prototype,sub=gl.texSubImage2D,draw=gl.drawElements;
      gl.texSubImage2D=function(...args){uploadCount++;return sub.apply(this,args)};
      gl.drawElements=function(...args){firstUploads??=uploadCount;return draw.apply(this,args)};
    ''')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/?lab=1&y=1453&'+query)
        page.wait_for_selector('#state', state='detached')
        page.wait_for_timeout(1150)
        assert page.evaluate("!!document.querySelector('#scene').getContext('webgl2')")
        page.add_style_tag(content='body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}')
        shot = page.screenshot()
        if new:
            assert page.evaluate("document.querySelector('#scene').getContext('webgl2').getError()===0")
            staged = page.evaluate("performance.getEntriesByName('atlas-surface-hit').length")
            assert staged == int(query == 'lang=tr&style=A'), (width,query,staged)
            if staged:
                assert page.evaluate("firstUploads===1 && performance.getEntriesByName('atlas-upload-end').length===1")
        if block_strip:
            assert page.evaluate("performance.getEntriesByName('atlas-native-strip').length===0")
            assert len([u for u in requests if '/tiles/' in u and u.split('/')[-1][0].isdigit()])==6
        if new and 'm=' not in query:
            assert page.evaluate("performance.getEntriesByName('atlas-height-band').length===1")
            assert not any('local.webp' in u or 'zones20' in u for u in requests), requests
        assert not errors, errors
        return shot
    finally:
        page.context.close()

if __name__ == '__main__':
    assert len(sys.argv)==3, 'python check-views.py old-export out'
    servers = [serve(root) for root in sys.argv[1:]]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROME'),
            args=['--enable-unsafe-swiftshader','--disable-gpu'])
        for w,h in [(390,844),(1366,768),(360,800),(768,1024),(1920,1080),(407,862),(1417,815),(1280,720)]:
            query={407:'lang=en&style=B',1417:'lang=en&style=C',
                   1280:'lang=tr&style=A&m=0&b=1699'}.get(w,'lang=tr&style=A')
            a,b = [check(browser,s,w,h,query,i>0) for i,s in enumerate(servers)]
            print(w,h,query,a==b,flush=True)
            assert a==b
            if w in (390,1366):
                assert a==check(browser,servers[1],w,h,query,True,block_strip=True)
                print(w,'individual tile fallback matched',flush=True)
        browser.close()
    for s in servers:
        s.shutdown()
        s.server_close()
