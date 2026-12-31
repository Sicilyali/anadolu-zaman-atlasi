"""Compare map pixels on first load, lazy epoch restoration and deep links.
Run with python check-startup.py old-export out
"""
import os, sys, threading, functools
import http.server as http
from playwright.sync_api import sync_playwright

class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def capture(browser,path,width):
    server=http.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=path))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    mobile=width==390
    page=browser.new_page(viewport=dict(width=width,height=844 if mobile else 768),
        is_mobile=mobile,has_touch=mobile,service_workers="block")
    errors=[]
    page.add_init_script("""
    window.geometryResults=0;
    if(window.Worker){
      window.Worker=class extends Worker {
        constructor(url,...args){
          super(url,...args);
          if(String(url).includes('geometry.js'))this.addEventListener('message',e=>{
            if(e.data?.length && e.data[0][9][0] instanceof Int32Array)geometryResults++;
          });
        }
      };
    }
    """)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    url=f'http://127.0.0.1:{server.server_port}/?lab=1&lang=tr&style=A&y='
    results=[]
    def snapshot():
        page.wait_for_timeout(1250)
        style=page.add_style_tag(content="body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}")
        results.append((page.locator('#current').text_content(),page.screenshot()))
        style.evaluate('node=>node.remove()')
        assert not errors,errors
    try:
        page.goto(url+'1453')
        page.wait_for_selector('#state',state='detached')
        page.wait_for_function("document.querySelector('#current').textContent==='1453'")
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('epochs20.bin'))")
        verify_worker=page.evaluate("""document.querySelector('meta[name="atlas-version"]')?.content==='20.11'""")
        assert page.evaluate("geometryResults") == 0
        snapshot()
        for pct in [100,0]:
            previous=page.locator('#current').text_content()
            page.eval_on_selector('#slider',"(s,v)=>{s.value=v;s.dispatchEvent(new Event('input'))}",pct)
            page.wait_for_function("v=>document.querySelector('#current').textContent!==v",arg=previous)
            snapshot()
        if verify_worker: assert page.evaluate("geometryResults") == 1
        page.goto(url+'1878')
        page.wait_for_function("document.querySelector('#current').textContent==='1878'")
        snapshot()
        if verify_worker: assert page.evaluate("geometryResults") == 1
        return results
    finally:
        page.context.close()
        server.shutdown()
        server.server_close()

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for width in [390,1366]:
        old,new=[capture(b,d,width) for d in sys.argv[1:3]]
        for a,c in zip(old,new):
            print(width,a[0],c[0],a==c,flush=True)
            assert a==c,(width,a[0],c[0])
    b.close()
