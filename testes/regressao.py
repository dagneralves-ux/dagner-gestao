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
  ev("window.b64210="+repr(base64.b64encode(open("icons/icon-192.png","rb").read()).decode()))
  ev("""async()=>{await new Promise(res=>{const r=indexedDB.open('social200-demo',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put({clients:[{id:'a1',ds:'1',name:'Teste',posts:[{date:'2026-01-01',status:'agendada',id:'post1',hasImage:true}]}]},'data');t.objectStore('kv').put('data:image/png;base64,'+window.b64210,'img_post1');t.oncomplete=res}});await Social200.show('1')}""")
  import zipfile,json
  ev("""()=>{window.h=document.querySelector('#social200');window.a=h.actions;window.rt=h.shadowRoot;window.$r=id=>rt.getElementById(id);a.openPost("post1")}""")
  assert ev("$r('status210').value")=="confirmar"
  ev("a.closeDlg('postDlg')")
  with p.expect_download() as down:ev("a.exportBackup()")
  z=zipfile.ZipFile(down.value.path());print(z.namelist(),json.loads(z.read('backup.json'))['expected'])
  ev("rt.querySelector('#dashboardStats').previousElementSibling.querySelector('button').click()")
  print(ev("rt.querySelector('.panel210').innerText.slice(0,150)"))
  ev("rt.querySelector('.panel210').close();a.openAdd(null,'a1')")
  print(ev("[$r('pStatus').value,$r('fmt210').value]"))
  p.set_input_files('#pFile',['icons/logo.png','icons/icon-192.png'])
  ev("$r('carousel210').checked=true")
  p.on('dialog',lambda d:d.accept())
  ev("a.saveBulk()")
  print(ev("$r('toast').textContent"))
  with p.expect_download() as bk:ev('a.exportBackup()')
  zz=zipfile.ZipFile(bk.value.path());print('backup',zz.namelist());assert len(zz.namelist())==4
  ev("a.setPage('clientes');$r('feed202').click()")
  print(ev("rt.querySelector('.profile210')?.childElementCount"))
  with p.expect_download() as pdf:ev("rt.querySelector('.panel210').close();a.downloadPDF()")
  assert open(pdf.value.path(),"rb").read(4)==b"%PDF"
  ev("document.querySelector('[data-do150=forecast210]').click()")
  assert 30==ev("document.querySelectorAll('.day210').length")
  ev("document.querySelector('#lab150').close();DS202.review('icons/logo.png')")
  p.wait_for_selector('.draw202');p.click('.draw202');p.click('.ds202 header button')
  ev("DS202.review('icons/logo.png')");p.wait_for_selector('.draw202')
  print(ev("document.querySelector('.ds202 section small')?.innerText"))
  print('restore',ev("document.querySelector('.ds202 small:last-of-type')?.textContent"),ev("document.querySelectorAll('.ds202 select option').length"))
  p.wait_for_timeout(500)
  ev("document.querySelector('.ds202').close()")
  ev("document.querySelector('#setup-screen').style.display='none';switchTab('social');a.setPage('painel');$r('dashboardStats').previousElementSibling.querySelector('button').click()")
  p.wait_for_timeout(650)
  ev("rt.querySelector('.panel210').close()")
  import base64
  def loadzip(data):
   return ev("""async encoded=>{const f=new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],"a.zip");await a.importBackupFile({target:{files:[f]}});return $r('toast').textContent}""",base64.b64encode(data).decode())
  raw=open(bk.value.path(),'rb').read();bad=bytearray(raw);bad[88]^=1;print('corrupt',loadzip(bad))
  assert 'inválido' in ev("$r('toast').textContent")
  loadzip(raw);ev("async()=>await rt.querySelector('.panel210[open] section button').onclick()")
  result=ev("rt.querySelector('.panel210[open]')?.innerText || $r('toast').textContent")
  assert 'Restauração conferida' in result,result
  print('recovery' ,ev("rt.querySelector('.panel210')?.innerText"));ev("rt.querySelector('.panel210')?.close()")
  ev("a.setPage('calendario');$r('globalCalendar').previousElementSibling.firstChild.click()")
  ev("rt.querySelector('.items210 input').click();rt.querySelector('.panel210 select').value='postada';rt.querySelector('.panel210 .primary').click()")
  p.wait_for_function("""()=>$r('toast').textContent.includes('Lote atualizado')""")
  print('batch' ,ev("$r('toast').textContent"))
  ev("a.selectClient('a1');$r('feed202').click()")
  ev("rt.querySelector('.panel210').close();document.querySelector('nav.tabs [data-tab=producao]').click();document.querySelector('#sec-producao [data-do150=forecast210]').click()")
  print("OK")
