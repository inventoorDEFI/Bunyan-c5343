from playwright.sync_api import sync_playwright,expect
import os,re
from pathlib import Path
out=Path(os.getenv('EVIDENCE','artifacts'))
out.mkdir(exist_ok=True)
base='http://127.0.0.1:3100/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page()
 errors=[];checks=0
 page.on('pageerror',lambda e:errors.append(str(e)))
 for lang in ['ar','en']:
  for path in ['', 'institutions','brokers','build','privacy','about','sign-in','sign-in/developer','sign-in/institution','sign-in/investor','register/developer','forgot-password','reset-password']:
   page.goto(base+'#/'+lang+'/'+path)
   page.locator('main h1').first.wait_for()
   page.evaluate('document.fonts.ready')
   assert not page.locator('input[type=password]').count()
   assert not re.search(r'Version privacy|الإصدار privacy|Draft for legal review|مسودة للمراجعة القانونية|privacy@|wasl\.capital',page.locator('body').inner_text())
   assert not page.locator('a:not([href]),a[href=""],a[href="#"],img:not([src])').count()
   if path=='sign-in':expect(page.locator('.access-choice')).to_have_count(3)
   for w in [320,375,390,430,768,1024,1440]:
    page.set_viewport_size(dict(width=w,height=850))
    over=page.evaluate('document.documentElement.scrollWidth-innerWidth')
    if over>1:errors.append([lang,path,w,over])
    checks+=1
    if w in [390,1440] and path in ['sign-in','privacy','sign-in/institution']:
     page.screenshot(path=str(out/f"{lang}-{path.replace('/','-')}-{w}.png"),full_page=True)
   if path=='sign-in':
    page.set_viewport_size(dict(width=375,height=800))
    page.locator('.menu-btn').click()
    page.screenshot(path=str(out/f'{lang}-menu.png'))
    page.locator('.menu-btn').click()
   if path.startswith('sign-in/'):
    page.reload()
    page.locator('.hdr-end .lang').click()
    expect(page).to_have_url(base+'#/'+('ar' if lang=='en' else 'en')+'/'+path)
  for role in ['developer','institution']:
   page.goto(base+'#/'+lang+'/'+role+'/dashboard')
   expect(page).to_have_url(base+'#/'+lang+'/sign-in')
 print(checks,errors)
 assert not errors
