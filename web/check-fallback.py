"""Run from the web/out directory via python ../check-fallback.py."""
import os
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
 page=b.new_page(viewport=dict(width=390,height=844),service_workers='block')
 page.add_init_script("for(const key of ['indexedDB','localStorage','Worker','OffscreenCanvas'])Object.defineProperty(window,key,{value:undefined});")
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/?lab=1&lang=tr&y=1453&style=A')
 page.wait_for_selector('#state',state='detached')
 page.eval_on_selector('#minus','b=>b.click()')
 page.wait_for_timeout(3000)
 assert not errors and not page.locator('#tileError').count(),errors
 assert page.evaluate("performance.getEntriesByType('resource').filter(x=>x.name.includes('/tiles/')).length>6")
 print("fallback passed")
 b.close()
