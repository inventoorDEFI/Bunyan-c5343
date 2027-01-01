"""Exercise the built site through Netlify Dev; requires Python Playwright + Chromium."""
import os,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
base=os.environ.get('BUNYAN_TEST_URL','http://127.0.0.1:8888')
if base not in ('http://127.0.0.1:8888','http://localhost:8888'):
 raise ValueError('Submission checks require isolated Netlify Dev')
out=Path('artifacts');out.mkdir(exist_ok=True)
errors=[];failed=[];checks=0
public_routes=['','build','institutions','brokers','about','privacy','apply/institution','apply/broker','sign-in','sign-in/new','sign-in/forgot','sign-in/developer','sign-in/institution','sign-in/investor','register/developer','forgot-password','reset-password']
demo_routes=['projects','app/projects/diriyah-courtyard','app/projects/najd-horizon','app/projects/khobar-marina','app/portfolio','app/invest/khobar-marina','build/app/developer','build/app/partner','app/home/inspector','app/home/shariah','app/home/admin']
retired_routes=['apply/investor','apply/unknown']
prohibited=re.compile(r'نموّل|تمويل|نربط رأس المال|سجّل كمستثمر|محفظتك|محفظة المستثمر|مطابقة|ستيلار|توكن|ترميز|بلوكتشين|\b(fund|funding|finance|matching|stellar|tokens?|tokenization|blockchain|invest)\b|connecting capital|register as an investor|subscribe now|your portfolio|investor portfolio',re.I)
public_demo_link=re.compile(r'^#/[^/]+/(?:projects(?:/|$)|app/(?:projects|portfolio|invest)(?:/|$))')
copy={
 'en': {
  'hero_title':'From Real Estate Projects to Investment Opportunities',
  'hero_lead':'Bunyan is a Saudi technology platform that helps developers prepare their real estate projects and supports licensed financial institutions in dividing investments into shares, enabling investors to participate without purchasing an entire property.',
  'disclaimer':'Bunyan is a technology provider. It does not offer securities, arrange offerings, receive or hold investor funds, or give investment advice. Regulated activities are carried out by institutions licensed by the Capital Market Authority.',
  'meta':"Bunyan is a Saudi technology platform that prepares developers' projects to Real Estate Contributions requirements and gives CMA-licensed institutions complete files and post-close monitoring tools.",
  'banner':'Product demo for institutions. Data and names are fictitious, and this is not an offer or an invitation to invest. In live use, this screen carries the name of the licensed institution making the offering.',
 },
 'ar': {
  'hero_title':'من مشروع عقاري إلى فرصة استثمارية',
  'hero_lead':'بنيان منصة تقنية سعودية تساعد المطوّرين على تجهيز مشاريعهم العقارية، وتدعم المؤسسات المالية المرخّصة في تجزئة الاستثمار فيها إلى حصص تتيح للمستثمرين المشاركة دون الحاجة إلى شراء عقار كامل.',
  'disclaimer':'بنيان مزوّد تقنية. لا يطرح أوراقًا مالية، ولا يرتّب الطروحات، ولا يستلم أموال المستثمرين أو يحتفظ بها، ولا يقدّم مشورة استثمارية. تتم الأنشطة المنظّمة عبر مؤسسات سوق مالية مرخّصة من هيئة السوق المالية.',
  'meta':'بنيان منصة تقنية سعودية تجهّز مشاريع المطوّرين العقاريين وفق متطلبات المساهمات العقارية، وتوفّر للمؤسسات المالية المرخّصة ملفات مكتملة وأدوات متابعة بعد الإغلاق.',
  'banner':'نموذج توضيحي لمنتج المؤسسات. بيانات وأسماء غير حقيقية، ولا يمثّل عرضًا أو دعوة للاستثمار. في الاستخدام الفعلي تظهر هذه الواجهة باسم المؤسسة المرخّصة الطارحة.',
 },
}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page()
 page.on('pageerror',lambda e:errors.append(str(e)))
 for width in [1440,390]:
  page.set_viewport_size({'width':width,'height':900})
  for lang in ['en','ar']:
   for route in public_routes + demo_routes + retired_routes:
    page.goto(f'{base}/#/{lang}'+('/'+route if route else ''));page.wait_for_timeout(90)
    checks+=1
    try:
     assert page.locator('main').count()>0,'missing main'
     assert page.locator('body').inner_text().strip(),'empty page'
     assert page.locator('html').get_attribute('dir')==('rtl' if lang=='ar' else 'ltr'),'direction'
     over=page.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert over<=1,f'horizontal overflow {over}px'
     assert not re.search(r'wasl\.capital|privacy@',page.content()),'retired address'
     expect(page.locator('footer .disclaimer')).to_have_text(copy[lang]['disclaimer'])
     for selector in ['meta[name="description"]','meta[property="og:description"]']:
      expect(page.locator(selector)).to_have_attribute('content',copy[lang]['meta'])
     if route=='':
      expect(page.locator('.hero-eyebrow')).to_contain_text('Real Estate Development & Investment Technology' if lang=='en' else 'تقنية التطوير والاستثمار العقاري')
      expect(page.locator('.suite-heading h2')).to_have_text('One Platform for the Real Estate Ecosystem' if lang=='en' else 'منظومة واحدة، لكل أطراف التطوير العقاري')
      expect(page.locator('.home-hero h1')).to_have_text(copy[lang]['hero_title'])
      expect(page.locator('.home-hero .lead')).to_have_text(copy[lang]['hero_lead'])
     if route in demo_routes + retired_routes:
      expect(page).to_have_url(f'{base}/#/{lang}/institutions')
      assert page.locator('.demo-banner').count()==0,'demo rendered before it was opened'
     public_copy=page.locator('body').inner_text()
     public_copy=public_copy.replace(copy[lang]['banner'],'')
     attributes=page.locator('[alt],[title],[aria-label],meta[content]').evaluate_all(
      """els => els.map(el => ['alt', 'title', 'aria-label', 'content'].map(name => el.getAttribute(name) || '').join(' '))""")
     if route=='':
      public_copy=public_copy.replace('Real estate investment fund','').replace('an offer or an invitation to invest.','')
      expect(page.locator('#interest form')).to_be_visible()
      expect(page.locator('#interest form a')).to_have_attribute('href',f'#/{lang}/privacy')
      expect(page.locator('footer a[href$="/interest"]')).to_have_attribute('href',f'#/{lang}/interest')
     destinations={'build':'','brokers':'brokers.html','institutions':'cmi.html','apply/broker':'brokers.html','apply/institution':'cmi.html'}
     if route in destinations:
      buttons=page.locator('main a[href^="https://waslcapital.netlify.app/"]')
      expect(buttons).to_have_count(2 if route in ('build','institutions') else 1)
      for button in buttons.all():
       expect(button).to_be_visible()
       expect(button).to_have_attribute('href','https://waslcapital.netlify.app/'+destinations[route])
       expect(button).to_have_attribute('target','_blank')
       expect(button).to_have_attribute('rel','noopener noreferrer')
      expect(page.locator('main form')).to_have_count(0)
     hit=prohibited.search(public_copy+'\n'+'\n'.join(attributes))
     assert not hit,f'prohibited public copy: {hit.group() if hit else ""}'
     links=page.locator('a[href]').evaluate_all("els => els.map(el => el.getAttribute('href'))")
     assert not any(public_demo_link.search(url) for url in links),'public demo link'
     assert page.locator('#amt' if not route else '#f-ticket,#f-interest,#amt').count()==0,'public investment field'
     if route=='build':
      assert not re.search(r'(?:~|≈)\s*(?:60|20|٦٠|٢٠)|Time to close|مدة الإغلاق',public_copy),'closing-time comparison'
    except AssertionError as e:failed.append(f'{width} {lang}/{route}: {e}')
   if width==390:
    page.goto(f'{base}/#/{lang}');page.get_by_role('button',name='Menu' if lang=='en' else 'القائمة',exact=True).click();assert page.locator('.drawer').is_visible();page.locator('.drawer a').first.click();expect(page.locator('.drawer')).to_have_count(0);checks+=1
 # Screenshot all content after scrolling to settle image decoding and reveal effects.
 for lang,width in [('en',1440),('ar',1440),('en',390),('ar',390)]:
  page.set_viewport_size({'width':width,'height':900});page.goto(f'{base}/#/{lang}')
  page.evaluate('document.fonts.ready');page.wait_for_timeout(300)
  for top in range(0,page.evaluate('document.body.scrollHeight'),650):page.evaluate('(y)=>scrollTo(0,y)',top);page.wait_for_timeout(60)
  page.evaluate('scrollTo(0,0)');page.wait_for_timeout(800)
  page.screenshot(path=str(out/f'home-{lang}-{width}.png'),full_page=True)
 # Marketing interactions, keyboard focus trap and form validation.
 page.set_viewport_size({'width':1440,'height':1000});page.goto(f'{base}/#/en')
 page.get_by_role('link',name='Sign in',exact=True).click();expect(page).to_have_url(f'{base}/#/en/sign-in')
 expect(page.locator('.access-grid a')).to_have_count(3)
 page.goto(f'{base}/#/en/institutions')
 page.get_by_role('button',name='View product demo',exact=True).click();assert page.get_by_role('dialog').is_visible()
 page.keyboard.press('Shift+Tab');assert page.get_by_role('dialog').evaluate('(d)=>d.contains(document.activeElement)')
 page.keyboard.press('Escape');expect(page.get_by_role('dialog')).to_have_count(0)
 for lang in ['en','ar']:
  page.goto(f'{base}/#/{lang}/brokers')
  page.locator('footer a[href$="/interest"]').click()
  expect(page.locator('#interest')).to_be_in_viewport()
  page.goto(f'{base}/#/{lang}')
  page.locator('.doors a[href$="/interest"]').click()
  expect(page.locator('#interest')).to_be_in_viewport()
  expect(page.locator('#interest a[href="https://cma.gov.sa"]')).to_be_visible()
  expect(page.locator('.home-hero a[href$="/build"]')).to_have_text('Submit Your Project' if lang=='en' else 'قدّم مشروعك')
  form=page.locator('#interest form')
  consent=form.locator('input[type=checkbox]')
  expect(consent).not_to_be_checked()
  submit=form.locator('[type=submit]')
  submit.click()
  expect(form.locator('.ferr')).to_have_count(5)
  form.locator('#f-name').fill('Bunyan QA Example')
  form.locator('#f-email').fill('invalid')
  form.locator('#f-mobile').fill('+966 50 000 0000')
  for field,count in [('ticket',4),('interest',3),('city',10)]:
   choices=form.locator(f'#f-{field} button')
   expect(choices).to_have_count(count)
   choices.first.click()
   if field!='ticket': choices.nth(1).click()
  submit.click()
  expect(form.locator('.ferr')).to_have_count(2)
  form.locator('#f-email').fill('qa@example.com')
  submit.click()
  expect(form.locator('.ferr')).to_have_count(1)
  consent.check()
  page.route('**/api/leads',lambda route:route.fulfill(status=503,json={'error':'storage_unavailable'}),times=1)
  submit.click()
  expect(form.locator('[role=alert]')).to_be_visible()
  expect(page.locator('#interest [role=status]')).to_have_count(0)
  requests=[]
  def track(request):
   if request.url.endswith('/api/leads'): requests.append(request.post_data_json)
  page.on('request',track)
  with page.expect_response(lambda r:r.url.endswith('/api/leads')) as response:
   form.evaluate('(f)=>{f.requestSubmit();f.requestSubmit()}')
  assert response.value.status==201,f'Lead endpoint: {response.value.status} {response.value.text()}'
  ref=response.value.json()['id']
  assert re.fullmatch('BN-[A-F0-9]{12}',ref)
  expect(page.locator('#interest .mono')).to_have_text(ref)
  stored=Path('.netlify/blobs-serve/entries/unlinked/site:bunyan-leads/requests')/ref
  if stored.parent.exists():
   record=json.loads(stored.read_text())
   assert record['id']==ref and record['lang']==lang and record['consent']['pdpl']
   assert record['data']==requests[0]['data']
  page.remove_listener('request',track)
  assert len(requests)==1 and requests[0]['type']=='investor'
  assert requests[0]['data']['interest']==['fractional','unit']
  assert requests[0]['data']['city']==['riyadh','jeddah']
  checks+=10

 for lang in ['en','ar']:
  demo=browser.new_page(viewport={'width':390,'height':900})
  demo.on('pageerror',lambda e:errors.append(str(e)))
  demo.goto(f'{base}/#/{lang}/institutions')
  demo.get_by_role('button',name='View product demo' if lang=='en' else 'استعراض النموذج التوضيحي',exact=True).click()
  demo.get_by_role('button',name=re.compile('Investor view' if lang=='en' else 'واجهة المستثمر')).click()
  expect(demo).to_have_url(f'{base}/#/{lang}/projects')
  for route in demo_routes:
   demo.goto(f'{base}/#/{lang}/{route}')
   expect(demo).to_have_url(f'{base}/#/{lang}/{route}')
   expect(demo.locator('.demo-banner')).to_have_text(copy[lang]['banner'])
   assert demo.evaluate('document.documentElement.scrollWidth-innerWidth')<=1, f'demo overflow: {lang}/{route}'
   checks+=1
  if lang=='en':
   demo.goto(f'{base}/#/en/app/projects/khobar-marina')
   demo.get_by_role('link',name='Subscribe with the institution',exact=True).first.click()
   expect(demo).to_have_url(f'{base}/#/en/app/invest/khobar-marina')
   demo.get_by_role('button',name='Continue',exact=True).click()
   demo.get_by_role('button',name=re.compile('Licensed institution A')).click()
   demo.get_by_role('button',name='Continue',exact=True).click()
   demo.get_by_role('button',name='Use example identity',exact=True).click()
   expect(demo.get_by_role('button',name='Continue',exact=True)).to_be_enabled()
   demo.get_by_role('button',name='Continue',exact=True).click()
   for checkbox in demo.get_by_role('checkbox').all(): checkbox.check()
   demo.get_by_role('button',name='Continue',exact=True).click()
   expect(demo.get_by_text('This is a simulated subscription. Do not send money.',exact=True)).to_be_visible()
   expect(demo.get_by_text('IBAN',exact=True)).to_have_count(0)
   demo.get_by_role('button',name='Simulate subscription',exact=True).click()
   demo.get_by_role('link',name='Open example investor view',exact=True).click()
   expect(demo.get_by_role('heading',name='Example investor view (institution-branded)')).to_be_visible()
   checks+=1
  demo.goto(f'{base}/#/{lang}/projects')
  demo.get_by_role('button',name='In construction' if lang=='en' else 'قيد التنفيذ',exact=True).click()
  expect(demo.locator('.pcard')).to_have_count(2)
  demo.evaluate('window.scrollTo(0, document.body.scrollHeight)')
  expect(demo.locator('.demo-banner')).to_be_in_viewport()
  demo.get_by_role('link',name='Exit demo' if lang=='en' else 'إنهاء العرض',exact=True).click()
  demo.goto(f'{base}/#/{lang}/app/portfolio')
  expect(demo).to_have_url(f'{base}/#/{lang}/institutions')
  demo.close()
  checks+=4
 page.goto(f'{base}/#/en/build');page.locator('.track .floor').filter(has_text='Design and cost plan').click();expect(page.get_by_text('Drawings, bill of quantities and contractor.',exact=True)).to_be_visible();checks+=1
 browser.close()
report={'checks':checks,'failures':failed,'browser_errors':errors}
(out/'validation.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
assert not failed and not errors,'See artifacts/validation.json'
