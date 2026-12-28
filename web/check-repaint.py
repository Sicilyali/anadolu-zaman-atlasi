"""python check-repaint.py /path/to/old/export out"""
import functools, os, sys, threading
import http.server as http
from playwright.sync_api import sync_playwright

class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def test(browser,path,width):
    server=http.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=path))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page=browser.new_page(viewport=dict(width=width,height=844 if width==390 else 768),
        service_workers="block", reduced_motion="reduce")
    page.add_init_script("""
      window.allocations=0;window.uploads=0;
      const gl=WebGL2RenderingContext.prototype;
      const allocate=gl.texStorage2D,upload=gl.texSubImage2D;
      gl.texStorage2D=function(t,n,f,w,...rest){
        if(w>=128) allocations++;
        return allocate.call(this,t,n,f,w,...rest);
      };
      gl.texSubImage2D=function(...args){
        if(args.at(-1)?.width>=128)uploads++;
        return upload.apply(this,args);
      };
    """)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/?lab=1&y=1453&lang=tr')
        page.wait_for_function("uploads>0")
        page.add_style_tag(content="body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}")
        page.wait_for_timeout(650)
        before=page.screenshot()
        counts=page.evaluate("""async()=>{
          const a=allocations,b=uploads;
          for(let i=0;i<3;i++){
            window.dispatchEvent(new Event('resize'));
            await new Promise(requestAnimationFrame);
          }
          return [allocations-a,uploads-b];
        }""")
        page.wait_for_timeout(650)
        print(path,width,counts,flush=True)
        assert counts[1]>=3 and not errors,errors
        assert before==page.screenshot()
        return counts[0]
    finally:
        page.context.close()
        server.shutdown()
        server.server_close()

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    for width in [390,1366]:
        old,new=[test(b,d,width) for d in sys.argv[1:3]]
        assert old>new and new==0
    b.close()
