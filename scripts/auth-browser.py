"""Run against isolated auth-enabled dist on loopback, never a provider."""
from playwright.sync_api import sync_playwright,expect
import secrets,os
from pathlib import Path
from urllib.parse import urlparse
out=Path(os.getenv('EVIDENCE','artifacts'))
out.mkdir(exist_ok=True)
base='http://127.0.0.1:3111/'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844})
 page.set_default_timeout(3500)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 user=dict(id='isolated',email='sample@example.invalid',aud='authenticated',user_metadata={},app_metadata={})
 session=dict(access_token='local.mock.only',refresh_token='fixture',expires_in=3600,token_type='bearer',user=user)
 calls=[]
 def mock(route):
    u=urlparse(route.request.url)
    if u.hostname=='127.0.0.1':return route.continue_()
    if u.hostname!='aaaaaaaaaaaaaaaaaaaa.supabase.co':return route.abort()
    name=u.path.split('/')[-1]
    calls.append(name)
    response={'signup':user,'token':session,'verify':session,'user':user,'bunyan_workspace':dict(id=user['id'],role=role,org='Demo QA',items=[])}.get(name,{})
    route.fulfill(json=response,headers={'Access-Control-Allow-Origin':'*'})
 page.route('**/*',mock)
 password=secrets.token_urlsafe(16)+'a2'
 def visit(path):
    page.goto(base+'#/en/'+path)
    page.locator('main h1').first.wait_for()
 def shot(k):
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(out/('mock-'+k+'.png')),full_page=True)
 def submit():
    page.locator('main button[type=submit]').click()
 def newpass():
    for k in ('password','again'):page.fill('#a-'+k,password)
 role='developer'
 visit('register/developer')
 shot('registration')
 submit()
 expect(page.locator('.ferr').first).to_be_visible()
 for k,x in dict(name='QA',org='QA',email=user['email'],mobile='+966 50 000 0000',cr='1234567890').items():page.fill('#a-'+k,x)
 newpass()
 page.locator('main input[type=checkbox]').check()
 submit()
 page.get_by_text('Resend verification email').click()
 page.goto(base+'?callback=1#token_hash=isolated&type=signup')
 def dashboard():
    page.get_by_text('Real Account',exact=True).wait_for()
    page.get_by_text('Account Settings',exact=True).click()
    page.locator('main nav button').first.click()
    shot(role)
    page.get_by_text('Sign Out',exact=True).click()
    page.locator('.access-grid').wait_for()
 dashboard()
 for role in ['developer','institution']:
    visit('sign-in/'+role)
    shot('signin-'+role)
    page.fill('#a-email',user['email']);page.fill('#a-password',password);submit()
    dashboard()
 visit('forgot-password')
 page.fill('#a-email',user['email']);submit()
 page.get_by_text('Check your email').wait_for()
 page.goto(base+'?callback=2#token_hash=isolated&type=recovery')
 newpass();submit()
 page.get_by_text('Password updated').wait_for()
 page.goto(base+'?callback=3#token_hash=isolated&type=invite')
 newpass();page.locator('main input[type=checkbox]').check();submit()
 dashboard()
 assert not errors,errors
 assert set(['signup','resend','verify','token','logout','recover','user','bunyan_accept','bunyan_workspace']).issubset(calls),calls
 print('PASS isolated Supabase client journeys',calls)
