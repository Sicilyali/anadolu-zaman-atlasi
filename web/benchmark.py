"""python benchmark.py /path/to/old/export out [--network] [--runs 6]
Compare fresh contexts. Only use trusted, local, static exports.
"""
import argparse
import functools
import http.server as http
import os
import statistics
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("exports", nargs=2, type=Path)
parser.add_argument("--runs", type=int, default=6)
parser.add_argument("--network", action="store_true")
parser.add_argument("--software", action="store_true",help="Disable hardware GPU compositing in headless Chromium")
parser.add_argument("--profile", action="store_true")
args = parser.parse_args()

class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve(directory):
    http.ThreadingHTTPServer.request_queue_size = 80
    server = http.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=directory))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/?lang=tr&lab=1&y=1453&style=A"

probe = """
const gl=WebGL2RenderingContext.prototype, original=gl.drawElements;
gl.drawElements=function(...args){
  const ret=original.apply(this,args);
  if(!window.firstDraw){
    window.firstDraw=performance.now();
    requestAnimationFrame(()=>requestAnimationFrame(()=>window.presented=performance.now()));
  }
  return ret;
};
"""
urls = list(map(serve,args.exports))
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader']+(['--disable-gpu'] if args.software else []))
    for width in (390,1366):
        mobile = width == 390
        samples = [[],[]]
        for i in range(args.runs):
            for side in ((0,1) if i%2 == 0 else (1,0)):
                page = browser.new_page(viewport=dict(width=width,height=844 if mobile else 768),
                    device_scale_factor=2 if mobile and args.network else 1,
                    is_mobile=mobile,has_touch=mobile,service_workers="block")
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.add_init_script(probe)
                if args.profile:
                    page.add_init_script("""
                    window.trace=[];
                    for(const [proto,keys] of [
                      [HTMLCanvasElement.prototype,['getContext']],
                      [CanvasRenderingContext2D.prototype,['getImageData','drawImage']],
                      [WebGL2RenderingContext.prototype,['compileShader','linkProgram','getProgramParameter','texStorage2D','texSubImage2D','generateMipmap','drawElements']]
                    ])for(const key of keys){
                      const original=proto[key];
                      proto[key]=function(...args){
                        const t=performance.now(),ret=original.apply(this,args),dt=performance.now()-t;
                        if(!window.presented&&(dt>1||['compileShader','linkProgram','texSubImage2D','drawElements'].includes(key)))
                          trace.push([key,Math.round(t),+dt.toFixed(1),this.canvas?.width||this.width]);
                        return ret;
                      }
                    }
                    """)
                if args.network:
                    cdp=page.context.new_cdp_session(page)
                    cdp.send("Network.enable")
                    cdp.send("Network.emulateNetworkConditions",dict(offline=False,latency=60,
                        downloadThroughput=2500000,uploadThroughput=1000000))
                page.goto(urls[side])
                page.wait_for_function("window.presented",timeout=30000)
                assert not errors, errors
                item=page.evaluate("""()=>{
                  const res=performance.getEntriesByType('resource');
                  return [Math.round(firstDraw),Math.round(presented),
                    res.reduce((n,x)=>n+x.encodedBodySize,0),res.length,
                    Math.round(Math.max(...res.map(r=>r.responseEnd))),
                    Math.round(presented-firstDraw),
                    document.querySelector('#scene').width*document.querySelector('#scene').height];
                }""")
                if args.profile: print(page.evaluate("trace"),flush=True)
                samples[side].append(item)
                print(width,side,item,flush=True)
                page.context.close()
        for side,results in enumerate(samples):
            print(width,side,"median draw, present, resource bytes, count, last response, post-draw, canvas pixels",
                  list(map(statistics.median,zip(*results))))
    browser.close()
