"""Compare the active navigation surface, return pixels, and interrupted jobs.
python check-navigation.py baseline/out out  (Playwright, Pillow)
"""
import functools, io, os, sys, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def compare(browser, root, w, new):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    h=734 if w==394 else 738
    page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w==394,
        has_touch=w==394,device_scale_factor=2 if w==394 else 1,service_workers='block')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda r:errors.append(r.status) if r.status>=400 else None)
    page.add_init_script("""
      const gl=WebGL2RenderingContext.prototype,apply=gl.uniformMatrix4fv;
      window.matrices=0;
      gl.uniformMatrix4fv=function(...a){
        if(matrices++%2)window.cosine=a[2][0];else window.scale=a[2][0];
        return apply.apply(this,a);
      };
    """)
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/?lab=1&lang=tr&y=1453&style=A')
        page.wait_for_selector('#state',state='detached')
        page.wait_for_timeout(800)
        page.add_style_tag(content='body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}')
        x,y=round(w*.52),round(h*.54)
        def shot():
            return Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        start=shot()
        page.mouse.move(x,y)
        page.mouse.down(button='right')
        page.mouse.move(x+100,y,steps=9)
        page.wait_for_function('Math.abs(cosine-Math.cos(.7))<1e-5',timeout=10000)
        page.wait_for_timeout(200)
        moved=shot()
        assert ImageChops.difference(start,moved).getbbox()
        page.mouse.move(x,y,steps=9)
        page.mouse.up(button='right')
        page.wait_for_function('Math.abs(cosine-1)<1e-6')
        page.wait_for_timeout(500)
        if new:
            assert not ImageChops.difference(start,shot()).getbbox(), 'rotation did not restore pixels'
            assert page.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('navigation.js'))")
            # Cancel a wheel job before the background surface is available.
            page.mouse.wheel(0,265)
            page.wait_for_timeout(30)
            page.mouse.wheel(0,-265)
            page.wait_for_timeout(1600)
            assert not ImageChops.difference(start,shot()).getbbox(), 'late zoom or stale texture'
            assert page.evaluate("document.querySelector('#scene').getContext('webgl2').getError()===0")
        assert not errors and not page.locator('#tileError').count(),errors
        return moved
    finally:
        page.context.close()
        server.shutdown()
        server.server_close()


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for width in (394,1494):
        old,current=[compare(b,root,width,i>0) for i,root in enumerate(sys.argv[1:3])]
        mean=ImageStat.Stat(ImageChops.difference(old,current)).mean
        print(width,'0.7 rad, mean absolute RGB difference / 255',mean,flush=True)
        # Different intermediate grids may change edge pixels, but never
        # accept a blank, inverted or substantially misregistered texture.
        assert max(mean)<5,mean
    b.close()
