"""Build a silent 36-second Turkish trailer from six real map states.
Requires Chromium, Python Playwright and FFmpeg with libx264 and drawtext.
Run in web after npm run build. No morphing between historical geometries.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import functools, os, subprocess, threading

scenes=[
('y=1453','Anadolu Zaman Atlası','1453’ten başlayın. Devletleri, başkentleri ve sınırları keşfedin.'),
('story=efes&step=2','Efes neden denizden uzakta?','Roma döneminde bir kanal, liman havzasını denize bağlıyordu.'),
('space=explore&y=395&then=900&p=27.3248256,37.9466097&x=27.3248&v=37.946&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1',
 'Efes  /  Eph 244','Turuncu hücreler yaklaşık MS 200 modelinde su, MS 900 modelinde kara.'),
('story=milet&step=2','Milet Körfezi nasıl daraldı?','Büyük Menderes’in taşıdığı alüvyonlar körfezde birikti.'),
('space=explore&y=1025&then=1500&p=27.271475,37.5281361&x=27.2715&v=37.521&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1',
 'Milet  /  MIL 233','İki model farklı. Kıyının tam olarak hangi yıl değiştiği bilinmiyor.'),
('story=efes&step=5','Sıra sizde','Efes’in eski kıyısını uydu görüntüsüyle karşılaştırın.  •  sicilyali.github.io/anadolu-zaman-atlasi/')]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='out'))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/?lang=tr&lab=1&'
out=Path(os.getenv('TRAILER','press/Anadolu-Zaman-Atlasi.mp4')).resolve()
out.parent.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory() as folder,sync_playwright() as pw:
    d=Path(folder)
    b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--disable-gpu'])
    page=b.new_page(viewport={'width':1280,'height':720},service_workers='block')
    for i,(query,title,description) in enumerate(scenes):
        page.goto(base+query)
        page.wait_for_selector('#state',state='detached')
        if 'shoreDiff' in query:page.wait_for_selector('#paintChanges[aria-pressed=true]')
        if 'story' in query:page.wait_for_selector('#chapter p')
        page.wait_for_timeout(1800)
        page.screenshot(path=d/f'{i}.png')
        (d/'title').write_text(title)
        (d/'caption').write_text(description)
        vf=("scale=1120:630:flags=lanczos,pad=1280:720:80:0:color=0x192f30,"
            "drawtext=font='DejaVu Sans':textfile=title:fontsize=25:fontcolor=0xffd5a7:x=80:y=642,"
            "drawtext=font='DejaVu Sans':textfile=caption:fontsize=20:fontcolor=white:x=80:y=679,"
            f"drawtext=font='DejaVu Sans':text='0{i+1} / 06':fontsize=17:fontcolor=0xffd5a7:x=1110:y=645,"
            "fade=t=in:st=0:d=0.22,fade=t=out:st=5.76:d=0.24,format=yuv420p")
        subprocess.run(['ffmpeg','-loglevel','error','-loop','1','-framerate','24','-i',f'{i}.png','-vf',vf,
                        '-t','6','-an','-c:v','libx264','-threads','3','-crf','16','-preset','fast',f'{i}.mp4'],cwd=d,check=True)
        print(i,title,flush=True)
    (d/'concat.txt').write_text(''.join(f"file '{i}.mp4'\n" for i in range(len(scenes))))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-i','concat.txt','-c','copy','-movflags','+faststart',str(out)],cwd=d,check=True)
    b.close()
server.shutdown()
