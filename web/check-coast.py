"""V20.11. Run in web/ after npm run build. Uses Playwright Chromium + Pillow."""
import csv
import functools
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from PIL import Image
from playwright.sync_api import sync_playwright

SITES = [
    ('efes', 'Eph 244', 27.20214843, 38.03169723, .230026105, .10827344,
     [-600, -400, 1, 200, 900, 1200, 2026], 395, 900),
    ('milet', 'MIL 233', 27.10327156, 37.76782508, .50811778, .315323797,
     [-1500, -800, -300, 1, 300, 1000, 1500, 2026], 1025, 1500)
]
BANDS = {0:'outside', 90:'change', 118:'registration', 175:'edge'}
POINTS = {f['properties']['code']: f['geometry']['coordinates']
          for f in json.loads(Path('../cores.geojson').read_text())['features'] if f['geometry']}

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def expected(i, xy):
    name, _, west, north, dx, dy, dates, *_ = SITES[i]
    sea, bands = (Image.open('../'+name+'-'+f+'.png').convert('RGBA') for f in ('sea', 'bands'))
    w, h = sea.width, sea.height // len(dates)
    col, row = int((xy[0]-west)*w/dx), int((north-xy[1])*h/dy)
    cells = [(d, int(sea.getpixel((col,row+k*h))[3] > 127),
              BANDS[bands.getpixel((col,row+k*h))[3]] if d!=2026 else 'modern')
             for k, d in enumerate(dates)]
    return col, row, cells

def check_card(page, i, xy):
    col, row, cells = expected(i, xy)
    page.wait_for_selector('#shoreHistory .epoch')
    page.wait_for_function("!document.querySelector('.epoch[data-band=unknown]')")
    shown = page.locator('.epoch').evaluate_all('''items=>items.map(e=>[
      +e.dataset.mask,+!!e.querySelector('.sea'),e.dataset.band])''')
    assert list(map(tuple,shown)) == cells, (shown,cells)
    assert page.eval_on_selector('aside','e=>e.scrollWidth===e.clientWidth && !e.classList.contains("fold")')
    assert page.eval_on_selector('#shoreHistory','e=>e.getBoundingClientRect().top < innerHeight-100')
    return col, row, cells

def years(page, a, b):
    page.wait_for_function('''([a,b])=>+document.querySelector('#mapYear')?.value===a &&
      +document.querySelector('#then19')?.value===b''', arg=[a,b])

def run(browser, w, h, i, lang, detail):
    name, code, *_, a, b = SITES[i]
    xy = POINTS[code]
    page = browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<=500,
                            has_touch=w<=500,service_workers='block')
    page.set_default_timeout(13000)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.add_init_script('''Object.defineProperty(navigator,"clipboard",
      {value:{writeText:async u=>{window.copied=u}}})''')
    try:
        page.goto(root+'?lab=1&space=explore&y=1453&lang='+lang)
        page.wait_for_selector('#state',state='detached')
        assert not any('coast-history' in r or '-sea.png' in r for r in requests)
        if page.locator('aside.fold').count():
            page.locator('#sheet').click()
        page.locator(f'[data-example="{i}"]').click()
        years(page,a,b)
        col,row,cells = check_card(page,i,xy)
        page.wait_for_function("document.querySelector('#phase').textContent.includes('→')")
        page.wait_for_timeout(1300)
        assert page.locator('#paintChanges').get_attribute('aria-pressed')=='true'
        assert code in page.locator('#shoreHistory').inner_text()
        assert page.eval_on_selector('#paintChanges','e=>e.getBoundingClientRect().bottom <= document.querySelector("aside").getBoundingClientRect().bottom+1')
        if os.getenv('SHOTS'):
            page.screenshot(path=str(Path(os.environ['SHOTS'])/f'{name}-{w}.png'))
        if detail:
            with page.expect_download() as download:
                page.locator('[data-shore-csv]').click()
            rows = list(csv.DictReader(download.value.path().read_text().splitlines()))
            assert [(int(r['model_year']),int(r['water_alpha_gt_127']),r['band']) for r in rows]==cells
            assert all([float(r['longitude']),float(r['latitude'])]==xy and
                       (int(r['column_0']),int(r['row_0']))==(col,row) and
                       (int(r['map_year_a']),int(r['map_year_b']))==(a,b) for r in rows)
            page.locator('#share').evaluate('e=>e.click()')
            url = page.evaluate('window.copied')
            q = parse_qs(urlsplit(url).query)
            assert q['shoreDiff']==['1'] and q['layers']==['000000001']
            assert list(map(float,q['p'][0].split(',')))==xy
            page.goto(url)
            years(page,a,b)
            check_card(page,i,xy)
            assert page.locator('#paintChanges').get_attribute('aria-pressed')=='true'
            page.locator('#turnYears').click()
            years(page,b,a)
            page.locator('#paintChanges').click()
            assert not page.locator('#phase').inner_text().count('→')
            page.locator('#paintChanges').click()
            page.locator('.epoch[data-mask="300"]' if i else '.epoch[data-mask="200"]').click()
            years(page,395 if i else 200,a)
            page.select_option('#then19','600')
            assert not page.locator('#paintChanges').count()
            assert ('same model' if lang=='en' else 'aynı modeli') in page.locator('.finding').inner_text()
            assert '→' not in page.locator('#phase').inner_text()
            page.select_option('#mapYear','-1650')
            years(page,-1650,600)
            assert not page.locator('#paintChanges').count()
            assert not page.locator('.pairCell').first.locator('.grain').count()
            page.locator('.epoch[data-mask="2026"]').click()
            years(page,2026,600)
            assert page.locator('.epoch[aria-pressed=true]').get_attribute('data-band')=='modern'
            page.locator('#coastToggle').click()
            page.locator('#share').evaluate('e=>e.click()')
            assert 'shoreDiff' not in page.evaluate('window.copied')
            page.locator('#spaces button[data-space=stories]').click()
            page.wait_for_selector('button[data-tell="0"]')
            assert not page.locator('#shoreHistory').count()
        assert not errors, errors
        print(w,lang,name,len(cells),'phases OK', 'CSV/share/swap/gaps/modern/stories OK' if detail else '',flush=True)
    except Exception:
        print('errors:',errors,'panel:',page.locator('aside').get_attribute('class'),
              page.locator('#past19').text_content()[:240],flush=True)
        page.screenshot(path='/tmp/coast-failure.png')
        raise
    finally:
        page.context.close()

def extra(browser):
    page=browser.new_page(service_workers='block')
    page.set_default_timeout(13000)
    start=root+'?space=explore&lang=tr&lab=1&y=395&then=900&layers=000000001&shoreDiff=1&p='
    page.goto(start+'33,39')
    page.wait_for_selector('#then19')
    assert 'kapsama alanı dışında' in page.locator('#past19').inner_text()
    assert not page.locator('#shoreHistory').count()
    page.goto(start+'27.32,37.58')
    check_card(page,1,[27.32,37.58])
    assert page.locator('.epoch[data-mask="300"]').get_attribute('data-band')=='registration'
    page.route('**/efes-bands.png*', lambda route: route.abort())
    page.goto(start+'27.34,37.94')
    page.wait_for_selector('.epoch[data-band=unknown]')
    assert page.locator('.epoch[data-band=unknown]').count()==6
    page.route('**/efes-sea.png*', lambda route: route.abort())
    page.goto(start+'27.34,37.94')
    page.get_by_text('Kıyı verileri yüklenemedi.',exact=False).first.wait_for(state='attached')
    assert not page.locator('.epoch').count()
    page.context.close()
    print('No coverage, registration band and missing assets OK',flush=True)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=os.getenv('EXPORT','out')))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    root=f'http://127.0.0.1:{server.server_port}/atlas-20.11.html'
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                      args=['--enable-unsafe-swiftshader','--disable-gpu'])
            for args in [(1366,768,0,'tr',True),(390,844,1,'en',True),(360,800,0,'tr',False),(394,734,1,'tr',False),
                         (768,1024,1,'tr',False),(1920,1080,0,'en',False)]:
                run(browser,*args)
            extra(browser)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
