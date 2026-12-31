"""python benchmark.py /path/to/old/export out [--network] [--runs 6]
Compare fresh contexts. Only use trusted, local, static exports.
"""
import argparse, gzip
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
parser.add_argument("--width", type=int, choices=[390,1366], help="Run one viewport in a fresh browser")
parser.add_argument("--software", action="store_true",help="Disable hardware GPU compositing in headless Chromium")
parser.add_argument("--profile", action="store_true")
parser.add_argument("--gzip",action="store_true",help="Serve compressed JS, CSS and HTML. Count the document too.")
parser.add_argument("--repeat",action="store_true",help="Measure a reload in the same context after every first draw")
args = parser.parse_args()

class Handler(http.SimpleHTTPRequestHandler):
    def do_GET(self):
        if args.gzip:
            key=self.path.split('?')[0]
            if key in self.packed:
                body,mime=self.packed[key]
                self.send_response(200)
                self.send_header('Content-Type',mime)
                self.send_header('Content-Encoding','gzip')
                self.send_header('Content-Length',str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
        super().do_GET()
    def log_message(self, *args):
        pass

def serve(directory):
    http.ThreadingHTTPServer.request_queue_size = 80
    class Static(Handler):
        packed={}
    if args.gzip:
        for path in ['index.html','src/map.js','src/early.js','src/shade.js','src/three.js','src/v18.css','src/v19.css']:
            key='/' if path=='index.html' else '/'+path
            mime={'js':'text/javascript','css':'text/css','html':'text/html; charset=utf-8'}[path.split('.')[-1]]
            Static.packed[key]=(gzip.compress((directory/path).read_bytes(),9),mime)
    server = http.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Static, directory=directory))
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
    for width in ([args.width] if args.width else [390,1366]):
        mobile = width == 390
        samples = [[],[]]
        repeats=[[],[]]
        uploads=[[],[]]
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
                item=page.evaluate("""includeHTML=>{
                  const res=performance.getEntriesByType('resource');
                  if(includeHTML)res.push(performance.getEntriesByType('navigation')[0]);
                  return [Math.round(firstDraw),Math.round(presented),
                    res.reduce((n,x)=>n+x.encodedBodySize,0),res.length,
                    Math.round(Math.max(...res.map(r=>r.responseEnd))),
                    Math.round(presented-firstDraw),
                    document.querySelector('#scene').width*document.querySelector('#scene').height];
                }""",args.gzip)
                if page.evaluate("""document.querySelector('meta[name="atlas-version"]')?.content==='20.11'"""):
                    assert page.evaluate("performance.getEntriesByName('atlas-surface-hit').length===1")
                if args.profile:
                    events=page.evaluate("trace")
                    uploads[side].append(sum(e[2] for e in events if e[0]=='texSubImage2D'))
                    print(events,flush=True)
                samples[side].append(item)
                print(width,side,item,flush=True)
                if args.repeat:
                    # Never include the cache write in first-presentation timing.
                    page.wait_for_timeout(1800)
                    print(width,side,"texture stored before reload",page.evaluate("performance.getEntriesByName('atlas-texture-stored').length"),flush=True)
                    page.reload()
                    page.wait_for_function("window.presented",timeout=30000)
                    warm=page.evaluate('''()=>[Math.round(presented),
                        performance.getEntriesByName('atlas-texture-hit').length]''')
                    assert not errors,errors
                    repeats[side].append(warm)
                    print(width,side,'reload ms, texture hits',warm,flush=True)
                page.context.close()
        for side,results in enumerate(samples):
            print(width,side,"median draw, present, resource bytes, count, last response, post-draw, canvas pixels",
                  list(map(statistics.median,zip(*results))))
        if args.profile:
            for side,results in enumerate(samples):
                print(width,side,'median upload call, first draw minus last response',
                      statistics.median(uploads[side]),statistics.median(x[0]-x[4] for x in results))
        if args.repeat:
            for side,results in enumerate(repeats):
                print(width,side,'median reload, hits',statistics.median(x[0] for x in results),sum(x[1] for x in results),flush=True)
    browser.close()
