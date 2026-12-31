"""Capture the rendered atlas. No generated geographic features."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,os,functools
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory="out"))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for w,h,f,q in [
      (1300,850,'kapak.webp','?lang=tr&lab=1&y=1453&x=28.1&v=38.9&tilt=0.48&z=24'),
      (1280,640,'og.jpg','?lang=tr&lab=1&y=1453&x=28.1&v=38.9&tilt=0.48&z=24'),
      (390,844,'mobile.png','?lang=tr&lab=1&space=explore&y=395&then=900&p=27.3248256,37.9466097&x=27.3248&v=37.907&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1'),
      (1366,768,'desktop.webp','?lang=tr&lab=1&y=1453'),
      (1366,768,'milet.webp','?lang=tr&lab=1&space=explore&y=1025&then=1500&p=27.271475,37.5281361&x=27.2715&v=37.52&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1')]:
        page=b.new_page(viewport=dict(width=w,height=h),service_workers='block',is_mobile=w<500,has_touch=w<500)
        page.on('pageerror',lambda e:print(str(e),flush=True))
        page.goto(base+q)
        page.wait_for_selector('#state',state='detached',timeout=18000)
        if 'shoreDiff' in q:page.wait_for_selector('#paintChanges[aria-pressed=true]',timeout=10000)
        page.wait_for_timeout(1200)
        if f in ['kapak.webp','og.jpg']:
            page.add_style_tag(content="""
              body *{visibility:hidden!important} #scene,#labels,#comp,#mast,#mast *{visibility:visible!important}
              #comp{right:26px;top:26px} #mast{position:fixed;inset:0;z-index:4;display:flex;flex-direction:column;justify-content:center;padding-left:64px;
              background:linear-gradient(90deg,#132b2bfa 0%,#132b2bea 23%,#132b2b9e 36%,transparent 57%);color:#faf9f5}
              #mast h1{font:normal 85px/1.02 Georgia,serif;letter-spacing:-3px;margin:34px 0;color:white}
              #mast b{font:600 16px system-ui;letter-spacing:3px;color:#f2cba4}
              #mast .subtitle{font:normal 20px/1.55 system-ui;color:#e4e8dc}
              #mast .credit{display:block;position:absolute;bottom:35px;left:64px;background:none;border:0;padding:0;box-shadow:none;color:#f2cba4;font:500 14px system-ui;letter-spacing:2px}
            """)
            page.evaluate("""()=>{document.body.insertAdjacentHTML('beforeend','<div id="mast"><b>ETKİLEŞİMLİ TARİH HARİTASI</b><h1>Anadolu<br>Zaman Atlası</h1><div class="subtitle">Siyasi sınırlar, tarihî yollar<br>ve değişen kıyılar</div><div class="credit">1453　 /　 SİYASİ COĞRAFYA</div></div>')}""")
        out=Path('..')/f if f in ['kapak.webp','og.jpg','mobile.png'] else Path('press')/f
        out.parent.mkdir(exist_ok=True)
        if f.endswith('.webp'):
            import subprocess
            subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0)).webp({quality:92}).toFile(process.argv[1])",str(out)],input=page.screenshot(),check=True)
        elif f.endswith('.jpg'):page.screenshot(path=out,quality=94)
        else:page.screenshot(path=out)
        print(f,flush=True)
        page.context.close()
    b.close()
server.shutdown()
