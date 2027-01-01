// The build includes only the public client, and only for explicitly enabled deployments.
const dbClient = typeof accountClient === 'undefined' ? null : accountClient;
const AuthCtx = React.createContext(null);
const AUTH_LANG = 'bunyan.lang';
const publicRoles = [
  ['developer','Real Estate Developer','مطوّر عقاري','Manage your projects, applications, documents and development progress.','أدر مشاريعك وتابع طلباتك ومستنداتك ومراحل التنفيذ.'],
  ['institution','Licensed Financial Institution','مؤسسة مالية مرخّصة','Review project files, conduct assessments and monitor development milestones.','راجع ملفات المشاريع وتابع إجراءات الدراسة ومراحل التنفيذ.'],
  ['investor','Investor','مستثمر','Explore a demonstration of the investor experience, including sample holdings and project updates.','استكشف نموذج تجربة المستثمر وتابع محفظة ومشاريع توضيحية.'],
];

function useAuthUser() {
  const [user,set] = React.useState(null);
  React.useEffect(() => {
    if (!dbClient) return;
    const {data} = dbClient.auth.onAuthStateChange((event, session) => set(session?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

// Email templates deliver single-use hashes in the fragment, outside HTTP logs.
let callbackType;
async function consumeAuthLink() {
  if (!location.hash.startsWith('#token_hash=')) return;
  const params = new URLSearchParams(location.hash.slice(1));
  const lang = localStorage.getItem(AUTH_LANG) === 'en' ? 'en' : 'ar';
  const type = params.get('type');
  history.replaceState(null,'',href(lang,'sign-in/link-expired'));
  if (!dbClient || !['signup','invite','recovery'].includes(type)) return;
  try {
    const {error,data} = await dbClient.auth.verifyOtp({type, token_hash:params.get('token_hash')});
    if (error || !data.session) return;
    callbackType = type;
    history.replaceState(null,'',href(lang,type === 'invite' ? 'sign-in/invite' : type === 'recovery' ? 'reset-password' : 'account'));
  } catch { /* Keep the expired-link route */ }
}
function authMessage(error,t) {
  if (error.status === 429) return t('Too many attempts. Please try again later.','محاولات كثيرة. يُرجى المحاولة لاحقًا.');
  if (error.code === 'invalid_credentials' || error.code === 'email_not_confirmed') return t('Check your email and password and confirm your email before signing in.','تحقق من البريد وكلمة المرور وأكّد بريدك قبل الدخول.');
  return t('Unable to complete the request. Please try again.','تعذّر إكمال الطلب. يُرجى المحاولة مرة أخرى.');
}
function AuthField({ id, label, error, ltr, hint, ...input }) {
  const l = useLang(); const t = useT();
  const [shown, show] = React.useState(false);
  const password = input.type === 'password';
  return <div className="field">
    <label htmlFor={'a-' + id}>{label}</label>
    <input id={'a-' + id} name={id} className={'inp' + (error ? ' err' : '')} aria-invalid={!!error} aria-describedby={error || hint ? 'a-' + id + '-note' : undefined} dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: l === 'ar' ? 'right' : 'left' } : null} {...input} type={password && shown ? 'text' : input.type} />
    {password && <button className="small reveal-password" type="button" aria-controls={'a-' + id} aria-pressed={shown} onClick={() => show(!shown)}>{shown ? t('Hide password','إخفاء كلمة المرور') : t('Show password','إظهار كلمة المرور')}</button>}
    {(error || hint) && <span role={error ? "alert" : undefined} id={'a-' + id + '-note'} className={error ? 'ferr' : 'small muted'}>{error || hint}</span>}
  </div>;
}

function useAuthForm(run) {
  const t = useT();
  const [v, setV] = React.useState({}); const [err, setErr] = React.useState({}); const [busy, setBusy] = React.useState(false);
  const pending = React.useRef(false);
  const bind = (k) => ({ id: k, value: v[k] || '', error: err[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  const submit = (check) => async (e) => {
    e.preventDefault();
    const found = check(v, t); setErr(found);
    if (Object.keys(found).length || pending.current) return;
    pending.current = true; setBusy(true);
    try { await run(v); } catch (error) { setErr({ submit: authMessage(error, t) }); } finally { pending.current = false; setBusy(false); }
  };
  return { v, setV, err, busy, bind, submit };
}
const isEmail = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((x || '').trim());
const needEmail = (v, t) => (isEmail(v.email) ? {} : { email: t('Enter a valid email', 'أدخل بريدًا صحيحًا') });
const needNewPassword = (v, t) => ({
  ...(! /^(?=.*\p{L})(?=.*[0-9]).{12,128}$/u.test(v.password || '') ? { password: t('Use 12–128 characters including letters and numbers', 'استخدم من ١٢ إلى ١٢٨ حرفًا تشمل حروفًا وأرقامًا') } : {}),
  ...(v.password !== v.again ? { again: t('The passwords do not match', 'كلمتا المرور غير متطابقتين') } : {}),
});

function SubmitRow({ form, children }) {
  return <>
    {form.err.submit && <p className="ferr" role="alert">{form.err.submit}</p>}
    <button className="btn btn-primary btn-lg" type="submit" disabled={form.busy} aria-busy={form.busy}>{children}</button>
  </>;
}
function Notice({ title, children }) {
  const ref = React.useRef(null);
  React.useEffect(() => { ref.current?.focus(); }, []);
  return <div ref={ref} tabIndex={-1} role="status" className="auth-form"><h2 className="h-2">{title}</h2>{children}</div>;
}
function NewPassword({ form }) {
  const t = useT();
  return <>
    <AuthField {...form.bind('password')} label={t('Password', 'كلمة المرور')} type="password" autoComplete="new-password" ltr hint={t('12–128 characters including letters and numbers', 'من ١٢ إلى ١٢٨ حرفًا تشمل حروفًا وأرقامًا')} />
    <AuthField {...form.bind('again')} label={t('Repeat password', 'تأكيد كلمة المرور')} type="password" autoComplete="new-password" ltr />
  </>;
}

function DemoEntry({role}) {
  const t=useT(), h=useHref(), open=React.useContext(DemoCtx);
  function enter() {
    if (!role) return open();
    const k=role==='institution'?'partner':role;
    Session.set(k);
    location.hash=h(k==='investor'?'projects':'build/app/'+k);
  }
  return <div className="auth-demo">
    <span className="label">{t('Demo Workspace','النسخة التجريبية')}</span>
    <p className="small muted">{t('Explore fictional data without an account. No real transactions take place.','استكشف بيانات افتراضية دون حساب. لا تُنفّذ أي معاملات فعلية.')}</p>
    <button type="button" className="btn btn-primary" onClick={enter}>{t('Enter Demo Workspace','الدخول إلى النسخة التجريبية')}</button>
  </div>;
}
function InstitutionSignIn({mode}) {
  const t=useT(), h=useHref();
  if (!mode || mode==='link-expired') return <main className="wrap access">
    <h1 className="h-1">{t('Sign in','تسجيل الدخول')}</h1>
    {mode && <p role="alert">{t('This link is invalid or expired. Request a new link.','الرابط غير صالح أو منتهي الصلاحية. اطلب رابطًا جديدًا.')}</p>}
    <div className="access-grid">{publicRoles.map(([k,en,ar,de,da])=>
      <a key={k} className="card access-choice" href={h('sign-in/'+k)}>
        <h2 className="h-2">{t(en,ar)}</h2><p className="muted">{t(de,da)}</p>
        <span>{t('Continue','متابعة')} <Icon name="arrow-right" flip /></span>
      </a>)}</div>
  </main>;
  const role=mode==='investor'?'investor':['institution','invite'].includes(mode)?'institution':'developer';
  const institution=role==='institution', investor=role==='investor';
  const allowed=dbClient && !investor;
  const title=allowed && mode==='new'?t('Create a Developer Account','إنشاء حساب مطوّر عقاري'):
    allowed && mode==='forgot'?t('Forgot your password?','نسيت كلمة المرور؟'):
    allowed && mode==='reset'?t('Reset password','إعادة تعيين كلمة المرور'):
    allowed && mode==='invite'?t('Activate invitation','تفعيل الدعوة'):
    investor?t('Investor','مستثمر'):institution?t('Financial Institution Sign In','تسجيل دخول المؤسسات المالية'):t('Developer Sign In','تسجيل دخول المطوّرين');
  return <main className="wrap auth-page"><div className="card auth-card">
    <a className="small" href={h('sign-in')}>{t('All roles','جميع الفئات')}</a>
    <h1 className="h-1">{title}</h1>
    {allowed && <AccountForm role={role} mode={mode} />}
    {investor?<a className="btn btn-secondary" href={h('interest')}>{t('Register interest','سجّل اهتمامك')}</a>:
      <a className="btn btn-secondary" target="_blank" rel="noopener noreferrer" href={APPLICATIONS[role]}>{institution?t('Apply for Partnership','قدّم طلب الشراكة'):t('Submit Your Project','قدّم مشروعك')}<Icon name="arrow-up-right" flip /></a>}
    <DemoEntry role={role}/>
    <a className="small" href={h('')}>{t('Back to homepage','العودة إلى الرئيسية')}</a>
  </div></main>;
}

function AccountPage({expected}) {
  const user=React.useContext(AuthCtx), h=useHref(), t=useT();
  const [state,set]=React.useState(null);
  const [tab,select]=React.useState('home');
  const [failed,fail]=React.useState(false);
  React.useEffect(()=>{
    let live=true;
    if(!dbClient) {location.hash=h('sign-in'); return;}
    async function refresh() {
      const {data:{session}}=await dbClient.auth.getSession();
      if(!live) return;
      if(!session){location.hash=h('sign-in');return;}
      if(!user) return;
      const {data,error}=await dbClient.rpc('bunyan_workspace');
      if(!live) return;
      if(error || !data || data.id!==user.id) { set(null); fail(true); return; }
      if(data.role!==expected) {location.hash=h(data.role+'/dashboard');return;}
      set(data); fail(false);
    }
    refresh();
    const timer=setInterval(refresh,30000);
    window.addEventListener('focus',refresh);
    return ()=>{live=false;clearInterval(timer);window.removeEventListener('focus',refresh);};
  },[user,expected]);
  const out=async()=>{
    set(null);
    const {error}=await dbClient.auth.signOut({scope:'local'});
    if(error) fail(true); else location.hash=h('sign-in');
  };
  const signOut=<button className="btn btn-secondary" onClick={out}>{t('Sign Out','تسجيل الخروج')}</button>;
  if(!state || state.id!==user?.id) return <main className="wrap auth-page">{failed?<div role="alert">{t('Account access is unavailable. Check your invitation or contact Bunyan.','تعذّر الوصول للحساب. تحقق من الدعوة أو تواصل مع بنيان.')}{signOut}</div>:t('Loading','جارٍ التحميل')}</main>;
  const dev=state.role==='developer';
  const sections=[
    ['home','Home','الرئيسية'],['projects',dev?'My Projects':'Project Files',dev?'مشاريعي':'ملفات المشاريع'],
    ...(dev?[['submit','Submit a Project','تقديم مشروع'],['applications','Submitted applications','الطلبات المقدّمة'],['readiness','Project readiness','جاهزية المشروع'],['enquiries','Institutional enquiries','استفسارات المؤسسات']]:
      [['review','Review','المراجعة'],['diligence','Due Diligence','العناية الواجبة'],['analysis','Financial analysis','التحليل المالي'],['room','Data rooms','غرف البيانات'],['monitoring','Monitoring','المتابعة']]),
    ['requirements','Outstanding requirements','المتطلبات المتبقية'],['documents','Documents','المستندات'],
    ['notifications','Notifications','الإشعارات'],['settings','Account Settings','إعدادات الحساب']
  ];
  const items=state.items.filter(i=>i.section===tab || (tab==='home' && i.section==='projects'));
  const profile=<div><h3>{dev?t('Company profile','ملف الشركة'):t('Institution profile','ملف المؤسسة')}</h3>
    {[state.org,state.name,user.email,state.mobile,state.identifier].filter(Boolean).map((x,i)=><p key={i}><bdi>{x}</bdi></p>)}
    {dev&&<small>{t('Commercial registration is self-reported.','بيانات السجل التجاري مقدّمة من صاحب الحساب.')}</small>}</div>;
  return <main className="wrap access">
    <span className="label">{t('Real Account','الحساب الفعلي')}</span>
    <h1 className="h-1">{state.org}</h1>
    <div className="account-layout">
      <nav className="auth-form">{sections.map(([k,en,ar])=><button key={k} className={'btn '+(tab===k?'btn-primary':'btn-secondary')} aria-pressed={tab===k} onClick={()=>select(k)}>{t(en,ar)}</button>)}{signOut}</nav>
      <section className="card auth-card" aria-live="polite">
        <h2 className="h-2">{t(...sections.find(([k])=>k===tab).slice(1))}</h2>
        {['home','settings'].includes(tab)&&profile}
        {tab==='settings'?<a href={h('forgot-password')}>{t('Reset password','إعادة تعيين كلمة المرور')}</a>:
          items.length?items.map(i=><article key={i.id}><h3>{i.title}</h3><p>{i.status}</p><p>{i.details}</p></article>):
          tab!=='submit'&&<p>{['home','projects'].includes(tab)?dev?t("You haven't added any projects yet. Start by submitting your first project.",'لم تُضف أي مشاريع بعد. ابدأ بتقديم مشروعك الأول.'):t('No project files have been shared with your institution yet.','لا توجد ملفات مشاريع مشتركة مع مؤسستكم حاليًا.'):t('No records in this section.','لا توجد سجلات في هذا القسم.')}</p>}
        {dev&&['home','projects','applications','submit'].includes(tab)&&<><p>{t('Applications open on a separate site and do not appear here automatically.','يُفتح الطلب في موقع مستقل ولا يظهر هنا تلقائيًا.')}</p><PrepareBtn/></>}
      </section>
    </div>
  </main>;
}

function AccountForm({mode,role}) {
  const t=useT(), h=useHref(), lang=useLang();
  const [done,finish]=React.useState(''), [consent,agree]=React.useState(false);
  const create=mode==='new', invite=mode==='invite', reset=mode==='reset', forgot=mode==='forgot';
  const login=!create&&!invite&&!reset&&!forgot, institution=role==='institution';
  const auth=dbClient.auth;
  const fields=[['name','Full name','الاسم الكامل','name'],['org','Company name','اسم الشركة','organization'],
    ['mobile','Mobile number','رقم الجوال','tel'],['cr','Commercial registration number','رقم السجل التجاري','off']];
  const normalize=x=>(x||'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[ ()-]/g,'');
  const form=useAuthForm(async v=>{
    localStorage.setItem(AUTH_LANG,lang);
    const email=v.email?.trim();
    if(create){
      const {error}=await auth.signUp({email,password:v.password,options:{data:{
        full_name:v.name.trim(),org:v.org.trim(),mobile:normalize(v.mobile).replace(/^(?:00966|0)/,'+966'),
        cr:normalize(v.cr),consent:'privacy-2027-01'
      }}});
      if(error&&!['user_already_exists','email_exists'].includes(error.code)) throw error;
      finish('verification');
    }else if(forgot){
      const {error}=await auth.resetPasswordForEmail(email);
      if(error && (error.status===429 || !error.status || error.status>=500)) throw error;
      finish('sent');
    }else if(invite||reset){
      const {error}=await auth.updateUser({password:v.password});
      if(error) throw error;
      if(invite){
        const activation=await dbClient.rpc('bunyan_accept');
        if(activation.error) throw activation.error;
        callbackType=null;
        location.hash=h('institution/dashboard');
      }else{
        const {data}=await dbClient.rpc('bunyan_workspace');
        const result=await auth.signOut();
        if(result.error) throw result.error;
        callbackType=null;
        finish(data?.role==='institution'?'institution':'developer');
      }
    }else{
      const {error}=await auth.signInWithPassword({email,password:v.password});
      if(error) throw error;
      location.hash=h(role+'/dashboard');
    }
  });
  if(done) return <Notice title={done==='verification'||done==='sent'?t('Check your email','راجع بريدك الإلكتروني'):t('Password updated','تم تحديث كلمة المرور')}>
    {done==='verification'&&<><p>{t('For eligible addresses, open the confirmation email. If you already have an account, sign in.','إذا كان البريد مؤهلًا، افتح رسالة التأكيد. إذا كان لديك حساب، فسجّل الدخول.')}</p>
      <button type="button" className="btn btn-secondary" onClick={async e=>{
        e.currentTarget.disabled=true;
        const {error}=await auth.resend({type:'signup',email:form.v.email.trim()});
        finish(error?.status===429?'wait':'resent');
      }}>{t('Resend verification email','إعادة إرسال رسالة التأكيد')}</button></>}
    {done==='wait'&&t('Please try again later.','يُرجى المحاولة لاحقًا.')}
    {['sent','resent'].includes(done)&&t('If eligible, you will receive a link by email.','إذا كان البريد مؤهلًا، فسيصلك رابط عبر البريد الإلكتروني.')}
    <a href={h('sign-in/'+(['developer','institution'].includes(done)?done:role))}>{t('Sign In','تسجيل الدخول')}</a>
  </Notice>;
  if((invite&&callbackType!=='invite')||(reset&&callbackType!=='recovery')) return <p role="status">{t('Open the latest link in your email. If it expired, request a new one.','افتح أحدث رابط في بريدك الإلكتروني. إذا انتهت صلاحيته، اطلب رابطًا جديدًا.')}</p>;
  function validate(v){
    const errors=invite||reset?{}:needEmail(v,t);
    if(create){
      for(const [k] of fields) if(!v[k]?.trim()) errors[k]=t('Required','مطلوب');
      if(!/^(?:0|00966|\+966)5[0-9]{8}$/.test(normalize(v.mobile))) errors.mobile=t('Enter a Saudi mobile number','أدخل رقم جوال سعوديًا');
      if(!/^[0-9]{10}$/.test(normalize(v.cr))) errors.cr=t('Enter 10 digits','أدخل ١٠ أرقام');
    }
    if((create||invite)&&!consent) errors.consent=t('Consent is required','الموافقة مطلوبة');
    if(login&&!v.password) errors.password=t('Required','مطلوب');
    if(create||invite||reset) Object.assign(errors,needNewPassword(v,t));
    return errors;
  }
  return <form className="auth-form" noValidate onSubmit={form.submit(validate)}>
    <span className="label">{t('Real Account','الحساب الفعلي')}</span>
    {login&&institution&&<p>{t('Access is available to financial institutions whose accounts have been activated by the Bunyan team.','الدخول متاح للمؤسسات المالية التي تم تفعيل حساباتها من قبل فريق بنيان.')}</p>}
    {forgot&&<p>{t('Enter your email address to receive a password reset link.','أدخل بريدك الإلكتروني لتلقي رابط إعادة تعيين كلمة المرور.')}</p>}
    {create&&fields.map(([k,en,ar,auto])=><AuthField key={k} {...form.bind(k)} label={t(en,ar)} autoComplete={auto} maxLength={150} type={k==='mobile'?'tel':'text'} ltr={['mobile','cr'].includes(k)}/>)}
    {!invite&&!reset&&<AuthField {...form.bind('email')} label={create||institution?t('Work email','البريد الإلكتروني للعمل'):t('Email Address','البريد الإلكتروني')} type="email" autoComplete="username" ltr/>}
    {login?<AuthField {...form.bind('password')} label={t('Password','كلمة المرور')} type="password" autoComplete="current-password" ltr/>:!forgot&&<NewPassword form={form}/>}
    {(invite||create)&&<><label className="chk"><input type="checkbox" checked={consent} onChange={e=>agree(e.target.checked)}/><span>{t('I agree to the ','أوافق على ')}<a href={h('privacy')} target="_blank" rel="noopener noreferrer">{t('privacy notice','إشعار الخصوصية')}</a></span></label>{form.err.consent&&<span className="ferr" role="alert">{form.err.consent}</span>}</>}
    <SubmitRow form={form}>{login?t('Sign In','تسجيل الدخول'):create?t('Create Account','إنشاء الحساب'):forgot?t('Send Reset Link','إرسال رابط إعادة التعيين'):invite?t('Activate invitation','تفعيل الدعوة'):t('Save password','حفظ كلمة المرور')}</SubmitRow>
    {login?<><a href={h('forgot-password')}>{t('Forgot password?','نسيت كلمة المرور؟')}</a>
      {institution?<a href={h('sign-in/invite')}>{t('Activate invitation','تفعيل الدعوة')}</a>:<a href={h('register/developer')}>{t('Create Account','إنشاء حساب جديد')}</a>}</>:
      <a href={h('sign-in/'+role)}>{t('Already have an account? Sign in','لديك حساب؟ سجّل الدخول')}</a>}
  </form>;
}
Object.assign(window,{AuthCtx,useAuthUser,consumeAuthLink,InstitutionSignIn,AccountPage,DemoEntry});
