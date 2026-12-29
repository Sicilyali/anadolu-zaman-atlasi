"""Local Chromium check of retained WebGL texture storage, regional transfers and visual parity."""
import argparse, os, threading, functools
import http.server as http
from pathlib import Path
from playwright.sync_api import sync_playwright

# Sum requested 2D texture sizes, including mipmaps. No estimate of driver overhead.
probe = """
const gl=WebGL2RenderingContext.prototype;
const live=new Map(), allocate=gl.texStorage2D, remove=gl.deleteTexture;
gl.texStorage2D=function(target,levels,format,w,h){
  if(target===this.TEXTURE_2D && format===this.RGBA8 && w>=128){
    let bytes=0;
    for(let i=0;i<levels;i++) bytes+=4*Math.max(1,w>>i)*Math.max(1,h>>i);
    live.set(this.getParameter(this.TEXTURE_BINDING_2D),bytes);
  }
  return allocate.apply(this,arguments);
};
gl.deleteTexture=function(t){live.delete(t);return remove.call(this,t)};
window.sizes=()=>[live.size,[...live.values()].reduce((a,b)=>a+b,0)];
"""
class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
def run(browser,directory,width,output):
    server=http.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=directory))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    mobile=width<500
    page=browser.new_page(viewport=dict(width=width,height=844 if mobile else 768),
                          is_mobile=mobile,has_touch=mobile,service_workers="block")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    page.add_init_script(probe)
    def capture(tag):
        page.wait_for_timeout(1500)
        print(width,tag,page.evaluate("""()=>[...sizes(),performance.getEntriesByType('resource')
          .filter(r=>r.name.includes('/terrain/')||r.name.includes('-base.webp'))
          .reduce((a,r)=>a+r.encodedBodySize,0)]"""),flush=True)
        page.screenshot(path=str(output/f'{width}-{tag}.png'))
        style=page.add_style_tag(content="body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}")
        page.screenshot(path=str(output/f'{width}-{tag}-map.png'))
        style.evaluate('node=>node.remove()')
        assert not errors,errors
    def click(css):
        page.eval_on_selector(css,'el=>el.click()')
    url=f'http://127.0.0.1:{server.server_port}/?lab=1&lang=tr'
    page.goto(url)
    page.wait_for_selector('#state',state='detached')
    capture('initial')
    click('#next')
    page.wait_for_function("document.querySelector('#current').textContent!=='1453'")
    capture('year')
    click('#spaces [data-space=research]')
    page.wait_for_timeout(1900)
    click('[data-area=landscape]')
    capture('region')
    for site in ['efes','milet']:
        click('[data-terrain='+site+']')
        page.wait_for_function("document.getElementById('guide').textContent.includes('hücre') || document.getElementById('guide').textContent.includes('30 m')")
        capture(site)
    page.context.close()
    server.shutdown()
    server.server_close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root')
    parser.add_argument('output',type=Path)
    parser.add_argument('--software',action='store_true')
    parser.add_argument('--reference',type=Path,help='Previous screenshot directory from the same Chromium build and flags')
    args=parser.parse_args()
    out=args.output
    if args.reference and out.resolve()==args.reference.resolve():
        parser.error('Use separate screenshot directories')
    out.mkdir(exist_ok=True,parents=True)
    flags=['--enable-unsafe-swiftshader']+(['--disable-gpu'] if args.software else [])
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=flags)
        for width in [390,1366]:
            run(b,args.root,width,out)
            if args.reference:
                for tag in ['initial','year','region','efes','milet']:
                    name=f'{width}-{tag}-map.png'
                    assert (out/name).read_bytes()==(args.reference/name).read_bytes(),name
                print(width,'all five map captures matched',flush=True)
        b.close()
