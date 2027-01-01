from playwright.sync_api import sync_playwright,expect
import re
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':760});p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('request',lambda req:errors.append('Network write '+req.url) if req.method=='POST' else None)
 base='http://127.0.0.1:3100/#/'
 for lang in ['ar','en']:
  def t(en,ar):return ar if lang=='ar' else en
  def check():
   assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=0
   assert p.locator('.demo-banner').is_visible()
   assert p.evaluate('[...document.images].every(i=>!i.complete||i.naturalWidth>0)')
  def tab(en,ar): p.get_by_role('tab',name=t(en,ar),exact=True).click();check()
  def button(en,ar): p.get_by_role('button',name=t(en,ar),exact=True).first.click()
  def pdf():
   p.locator('.pdfpage').wait_for();check();p.keyboard.press('Escape')
  for role in ['developer','institution','investor']:
   p.goto(base+lang+'/sign-in')
   p.locator(f'a.access-choice[href$="/{role}"]').click()
   p.locator('.auth-demo button').click()
   p.locator('.demo-banner').wait_for()
   check()
   p.screenshot(path='/tmp/demo-'+lang+'-'+role+'.png')
   if role == 'developer':
    p.locator('main button.pcard').nth(1).click()
    tab('Readiness','الجاهزية')
    p.locator('.meter').first.wait_for()
    tab('Financials','المالية')
    tab('Documents','المستندات')
    p.locator('button.docrow').first.click();pdf()
    tab('Milestones','مراحل التنفيذ')
    p.locator('button.appr:enabled').first.click();pdf()
   elif role=='institution':
    p.locator('main button.role').first.click()
    button('Explain this score','وضّح الدرجة')
    tab('Data room','غرفة البيانات')
    p.locator('button.docrow').first.click();pdf()
    tab('Due diligence','الفحص النافي للجهالة')
    tab('Financials','المالية')
    tab('Monitoring','المتابعة')
    p.locator('button.appr:enabled').first.click();pdf()
   else:
    button('Next','التالي');expect(p.locator('.rail-ctl button').first).to_be_enabled()
    button('Previous','السابق')
    button('In construction','قيد التنفيذ')
    p.locator('.pcard').first.click()
    p.locator('button.appr:enabled').first.click();pdf()
    p.locator('.demo-nav a').last.click()
    p.locator('main .pcard').first.wait_for()
    p.locator('main a[href*="/app/invest"]').first.click()
    button('Continue','التالي')
    p.locator('main button.role').first.click()
    button('Continue','التالي')
    button('Use example identity','استخدم هوية تجريبية')
    button('Continue','التالي')
    for box in p.get_by_role('checkbox').all(): box.check()
    button('Continue','التالي')
    check()
    button('Simulate subscription','محاكاة الاشتراك')
    p.locator('main a[href$="/portfolio"]').click()
    expect(p.locator('main .pcard')).to_have_count(3)
    button('Reset demo','إعادة ضبط العرض')
    expect(p.locator('main .pcard')).to_have_count(2)
   print('done',lang,role)
  for i in range(6):
   p.locator('.demo-nav button').first.click()
   p.locator('[role=dialog] button.role').nth(i).click()
   p.locator('main h1').wait_for()
   check()
  p.locator('a.lang').click()
  p.locator('.demo-header .hdr-end a.btn').click()
  expect(p.locator('.demo-banner')).to_have_count(0)
  print('done',lang,'switching')
 print('errors',errors)
 assert not errors
 b.close()
