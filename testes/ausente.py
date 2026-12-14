from playwright.sync_api import sync_playwright
import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for mob in (False,):
  p=b.new_page(viewport={'width':390 if mob else 1280,'height':844},has_touch=mob,service_workers='block')
  p.set_default_timeout(22000)
  p.on('pageerror',lambda e:print("ERROR",e.stack[:450]))
  p.on('console',lambda m:print('warn',m.text[:170]) if m.type in ('warning','error') else None)
  from pathlib import Path
  from urllib.parse import urlparse
  p.route("http://127.0.0.1:8095/**",lambda r:r.fulfill(path=(urlparse(r.request.url).path.strip("/") or "index.html")))
  p.route('https://**/*',lambda r:r.abort())
  p.route('**/supabase.min.js',lambda r:r.fulfill(content_type='application/javascript',body="""window.supabase={createClient:()=>({rpc:async(name,body)=>{window.last=body;return {data:{imagens:['icons/logo.png'],titulo:'Teste',status:'pendente'}}}})}"""))
  url='http://127.0.0.1:8095/'
  p.goto(url)
  ev=p.evaluate
  ev("""async()=>{await new Promise(res=>{const r=indexedDB.open('social200-demo',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put({clients:[{id:'a1',ds:'1',name:'Teste',posts:[{date:'2026-01-01',status:'agendada',id:'post1',hasImage:true}]}]},'data');t.oncomplete=res}});await Social200.show('1')}""")
  result=ev("""async()=>{window.h=document.querySelector('#social200');window.a=h.actions;window.rt=h.shadowRoot;await a.exportBackup();return rt.querySelector('.panel210')?.innerText}""")
  assert "0 de 1 fotos conferidas" in result
  ev("rt.querySelector('.panel210')?.close();a.openPost('post1')")
  assert ev("rt.querySelector('#status210').value")=="confirmar"
  print("OK")
