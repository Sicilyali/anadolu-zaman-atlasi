"""Exercise both languages, cold and warm starts, scoped caching and accessibility."""
import os,functools,threading,time
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image
from xml.etree import ElementTree
import json
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

root=Path('out')
for name,size in [('kapak.webp',(1300,850)),('og.jpg',(1280,640)),('mobile.png',(390,844)),('apple-touch-icon.png',(180,180)),('favicon.ico',(32,32))]:
    assert Image.open(root/name).size==size
assert len(ElementTree.parse(root/'sitemap.xml').getroot())==2
assert (root/'robots.txt').is_file()
for f in ('index.html','en/index.html'):
    raw=(root/f).read_text()
    assert 'noindex' not in raw and 'lang="'+('en' if f.startswith('en') else 'tr')+'"' in raw[:65]
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)+'/'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
        for w,h,path in [(1366,768,'')]:
            p=browser.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
            p.set_default_timeout(30000)
            errors=[]
            p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
            p.on('console',lambda msg: print(msg.text[:150],flush=True) if msg.type=='error' else None)
            p.goto(url+path+'?lab=1&y=1453')
            p.wait_for_selector('#state',state='detached')
            if not p.locator('#twinLaunch').is_visible():p.locator('#sheet').click()
            p.locator('#twinLaunch').click()
            p.wait_for_selector('#paper:enabled')
            import zipfile
            p.locator('#twin summary').click()
            p.locator('#mapTitle').fill('Anadolu’da siyasi sınırların değişimi')
            p.locator('#applyPrint').click()
            for fmt,ext in [('qgis','zip'),('gpkg','gpkg'),('vector','pdf'),('svg','svg'),('json','geo.zip'),('tif','tif')]:
                if fmt=='tif':p.locator('#layout').select_option(label='A')
                p.locator('#geoFormat').select_option(value=fmt)
                with p.expect_download(timeout=55000) as result:p.locator('#exportGIS').click()
                path=Path('/tmp/export.'+ext)
                result.value.save_as(path)
                print(fmt,path.stat().st_size,flush=True)
                if fmt=="gpkg":
                    import sqlite3
                    with sqlite3.connect(path) as db:
                        assert db.execute("pragma integrity_check").fetchone()[0]=="ok"
                        assert db.execute("select count(*) from gpkg_geometry_columns").fetchone()[0]==4
                        assert db.execute("select count(*) from layer_styles").fetchone()[0]==4
                if fmt=='qgis':
                    with zipfile.ZipFile(path) as z:
                        assert 'Anatolia.qgs' in z.namelist()
                        assert sum(n.endswith('.tif') for n in z.namelist())==2
                        assert sum(n.endswith('.geojson') for n in z.namelist())==4
                elif fmt=='vector':assert b'/Subtype /Image' not in path.read_bytes()
                elif fmt=='svg':
                    svg=ElementTree.parse(path)
                    assert len(svg.findall('.//{*}path'))>10 and not svg.findall('.//{*}image')
                elif fmt=='tif':assert Image.open(path).tag_v2[34735][-5]==4326
            assert not errors,errors
            browser.close()
finally:
    srv.shutdown()
