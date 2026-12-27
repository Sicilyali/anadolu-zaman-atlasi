"""Run from repo root with Python Playwright and Chromium, e.g. python scripts/bench19.py 1366.
Three fresh browser contexts in one browser process. Local transfer only.
The second animation callback estimates presentation, not hardware display latency.
Regional assets can be preloaded while the research and landscape panels are open.
"""
import http.server as http
import os
import statistics
import sys
import threading
from playwright.sync_api import sync_playwright

PROBE = """
window.results = {};
window.stage = 'boot';
window.since = 0;
let detail = false;
const canvas = CanvasRenderingContext2D.prototype;
const draw = canvas.drawImage;
canvas.drawImage = function(img,...args) {
  // Western bounds from terrain/bounds.json distinguish the site shade from regional backgrounds.
  if (args.length === 4 && ((stage==='milet' && args[0]===27.2454) ||
      (stage==='efes' && args[0]===27.247))) detail=true;
  return draw.call(this,img,...args);
};
const gpu=WebGL2RenderingContext.prototype;
const submit=gpu.drawElements;
gpu.drawElements=function(...args){
  const result=submit.apply(this,args), key=stage, start=since;
  if (!results[key] && (key==='boot'||detail)) {
    results[key]=[Math.round(performance.now()-start)];
    requestAnimationFrame(()=>requestAnimationFrame(()=>
      results[key].push(Math.round(performance.now()-start))));
  }
  detail=false;
  return result;
};
"""
width = int(sys.argv[1]) if len(sys.argv)>1 else 1366
http.ThreadingHTTPServer.request_queue_size=80
with http.ThreadingHTTPServer(('127.0.0.1',0), http.SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    samples=[]
    for run in range(3):
        page=browser.new_page(viewport=dict(width=width,height=844 if width<500 else 768),
                              is_mobile=width<500,has_touch=width<500)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script(PROBE)
        page.goto(f'http://127.0.0.1:{server.server_port}/?lang=tr&lab=1')
        page.wait_for_function('results.boot?.length===2')
        page.eval_on_selector('#spaces [data-space=research]','el=>el.click()')
        page.wait_for_timeout(1400)
        page.eval_on_selector('[data-area=landscape]','el=>el.click()')
        page.wait_for_timeout(2200)
        for site in ('milet','efes'):
            page.evaluate("""site=>{
                window.stage=site;window.since=performance.now();
                document.querySelector('[data-terrain='+site+']').click();
            }""",site)
            page.wait_for_function('results[stage]?.length===2')
            page.wait_for_timeout(500)
        assert not errors, errors
        samples.append(page.evaluate('results'))
        print('draw / presentation estimate (ms)',samples[-1],flush=True)
        page.close()
    for site in samples[0]:
        print(site,'median (ms)',statistics.median(s[site][1] for s in samples))
    browser.close()
    server.shutdown()
