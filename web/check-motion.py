"""Compare real atlas renders on identical, frame-paced camera paths.
python check-motion.py /path/to/baseline/out out [--runs 3]
"""
import argparse, functools, os, statistics, threading
import http.server as http
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('baseline')
parser.add_argument('candidate')
parser.add_argument('--verify',action='store_true',help='Check native input, memory cleanup and layer changes separately')
parser.add_argument('--target',action='store_true',help='Require actual WebGL zoom/rotation at both endpoints before reversing')
parser.add_argument('--runs',type=int,default=1)
parser.add_argument('--modes',nargs='+',default=['pan','repeat','wheel','turn','timeline'])
args=parser.parse_args()

class Handler(http.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

# Keep the driver out of the production bundle. Measure frame intervals
# and count actual uploads (including any final redraw after the gesture).
probe="""
window.counts={};
const gl=WebGL2RenderingContext.prototype,mat=gl.uniformMatrix4fv;
let projection=true;
gl.uniformMatrix4fv=function(...args){
  const data=args[2];
  if(projection)window.scaleX=data[0];
  else window.cosAz=data[0];
  projection=!projection;
  return mat.apply(this,args);
};
for (const [type,key] of [[WebGL2RenderingContext,'drawElements'],
  [WebGL2RenderingContext,'texSubImage2D'],[CanvasRenderingContext2D,'isPointInPath']]){
  const p=type.prototype,original=p[key];
  p[key]=function(...a){
    counts[key]=(counts[key]||0)+1;
    return original.apply(this,a);
  }
}
window.addEventListener('pointerdown',e=>window.dragId=e.pointerId,true);
"""
move="""async ([mode,requireTarget])=>{
  const frame=()=>new Promise(requestAnimationFrame);
  const cv=document.querySelector('#labels'),s=document.querySelector('#slider');
  const w=innerWidth,h=innerHeight,x=Math.floor(.52*w),y=Math.floor(.54*h);
  const start=+s.value;
  const times=[],base=window.scaleX,waits=[];
  // Read the projection and model-view uniforms actually submitted by
  // the renderer. A quick sequence of empty RAF callbacks is not a pass.
  function arrived(f){
    if(mode==="wheel")return Math.abs(base/window.scaleX-Math.exp(24*14*.0017*f))<.0001;
    if(mode==="turn")return Math.abs(window.cosAz-Math.cos(.7*f))<.00001;
    return true;
  }
  await frame();
  window.counts={};
  for(let i=1;i<=48;i++){
    const f=1-Math.abs(i/24-1);
    times.push(performance.now());
    if(mode==='wheel'){
      cv.dispatchEvent(new WheelEvent('wheel',{deltaY:i<=24?14:-14,
        clientX:x,clientY:y,cancelable:true}));
    }else if(mode==='timeline'){
      if(i===1)s.dispatchEvent(new PointerEvent('pointerdown'));
      s.value=start+6*f;
      s.dispatchEvent(new Event('input'));
    }else{
      const amount=mode==='turn'?100:mode==='short'?30:w*.4;
      cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:dragId,
        pointerType:'mouse',buttons:1,shiftKey:mode==='turn',
        clientX:x+f*amount,clientY:y+(mode==='turn'?0:f*amount*.3)}));
    }
    await frame();
    if(requireTarget && (i===24 || i===48)){
      const now=performance.now();
      while(!arrived(f)){
        if(performance.now()-now>5000)throw Error("camera endpoint "+mode+" / "+f);
        await frame();
      }
      waits.push(Math.round(performance.now()-now));
    }
  }
  counts.waits=waits;
  times.push(performance.now());
  if(mode==='timeline')window.dispatchEvent(new PointerEvent('pointerup'));
  return times.slice(1).map((v,i)=>v-times[i]);
}"""
# Run separately from the timing loop so that screenshots do not affect
# the frame distribution. Count live WebGL map textures, not driver bytes.
storage="""
window.live=new Set();
const g=WebGL2RenderingContext.prototype,alloc=g.texStorage2D,drop=g.deleteTexture;
g.texStorage2D=function(t,levels,fmt,w,h){
  if(w>128)live.add(this.getParameter(this.TEXTURE_BINDING_2D));
  return alloc.apply(this,arguments);
};
g.deleteTexture=function(t){live.delete(t);return drop.call(this,t)};
"""
def verify(page,w,h):
    page.add_style_tag(content='body *{visibility:hidden!important}#scene,#labels{visibility:visible!important}')
    capture=lambda:page.screenshot()
    start=capture()
    cdp=page.context.new_cdp_session(page)
    mobile=w==394
    x,y=int(.52*w),int(.54*h)
    def drag(direction):
        def send(m,px):
            if mobile:
                cdp.send('Input.dispatchTouchEvent',dict(type='touch'+m,touchPoints=[] if m=='End' else [dict(x=px,y=y,id=1)]))
            elif m=='Start':
                page.mouse.move(px,y)
                page.mouse.down()
            elif m=='Move':page.mouse.move(px,y)
            else:page.mouse.up()
        send('Start',x)
        for i in range(1,13):send('Move',x+direction*round(w*.35*i/12))
        send('End',x)
        page.wait_for_timeout(550)
    drag(1)
    assert capture()!=start, 'pan did not move the map'
    assert page.evaluate('live.size')==2,'missing or extra return texture'
    drag(-1)
    assert capture()==start,'return path changed the map'
    page.wait_for_function('live.size===1',timeout=6000)
    drag(1)
    page.eval_on_selector('#borders','el=>el.click()')
    page.wait_for_timeout(950)
    assert page.evaluate('live.size')==1,'old content survived the layer toggle'
    drag(-1)
    assert capture()!=start,'wrong layer after return'
    page.eval_on_selector('#home','el=>el.click()')
    page.wait_for_timeout(1300)
    page.eval_on_selector('#borders','el=>el.click()')
    page.wait_for_timeout(1100)
    assert capture()==start,'reset changed the rendered map'
    assert page.evaluate("document.querySelector('#scene').getContext('webgl2').getError()===0")
    print(w,'touch' if mobile else 'mouse','return, cleanup and layer change OK',flush=True)

def check(browser,root,w,side,n):
    mobile=w==394
    h=734 if mobile else 738
    service=http.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
    threading.Thread(target=service.serve_forever,daemon=True).start()
    page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,
        is_mobile=mobile,has_touch=mobile,service_workers='block')
    page.add_init_script(storage if args.verify else probe)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    try:
        url=f'http://127.0.0.1:{service.server_port}/?lab=1&lang=tr&y=1453&style=A'
        page.goto(url)
        page.wait_for_selector('#state',state='detached')
        page.wait_for_timeout(1000)
        if args.verify:
            verify(page,w,h)
            assert not errors,errors
            return
        for mode in args.modes:
            drag=mode not in ('wheel','timeline')
            if mode=='timeline':
                page.eval_on_selector('#next','b=>b.click()')
                page.wait_for_function("document.querySelector('#current').textContent!=='1453'")
                page.wait_for_timeout(900)
            if drag:
                page.mouse.move(int(w*.52),int(h*.54))
                page.mouse.down()
                assert page.evaluate("document.querySelector('#labels').hasPointerCapture(dragId)")
            times=page.evaluate(move,[mode,args.target])
            if drag:page.mouse.up()
            page.wait_for_timeout(850)
            counts=page.evaluate('counts')
            assert not errors,errors
            assert counts.get('drawElements',0)>0 and not page.locator('#tileError').count()
            assert page.evaluate("document.querySelector('#scene').getContext('webgl2').getError()===0")
            data=[round(sum(times)),round(statistics.median(times),1),round(sorted(times)[45]),
                  round(max(times)),sum(x>50 for x in times),counts.get('texSubImage2D',0),
                  counts.get('drawElements',0),counts.get('isPointInPath',0)]
            print(w,side,n,mode,*data,*counts.get('waits',[]),flush=True)
    finally:
        page.context.close()
        service.shutdown()
        service.server_close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    print('width side run mode total_ms median_ms p95_ms max_ms over50 uploads draws path_tests'+(' endpoint_wait_ms return_wait_ms' if args.target else ''),flush=True)
    for n in range(args.runs):
        for w in [394,1494]:
            for side in ([0,1] if n%2==0 else [1,0]):
                if side or not args.verify:check(b,[args.baseline,args.candidate][side],w,side,n+1)
    b.close()
