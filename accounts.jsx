// Institution accounts on bunyan.capital. `Identity` is the same-origin auth client
// imported by scripts/build.mjs; the raw HTML preview runs without it.
const AuthApi = typeof Identity === 'undefined' ? null : Identity;
const AuthCtx = React.createContext(null);
const AUTH_LANG = 'bunyan.lang';
const AUTH_TOKEN = /(?:^|[#&/])(?:confirmation_token|recovery_token|invite_token|email_change_token|access_token)=/;
const PASSWORD_MIN = 10;
const MAIL = 'rand@bunyan.capital';

// Email links return to the site root, so the token is handled before the router reads the hash.
async function consumeAuthLink() {
  if (!AuthApi || !AUTH_TOKEN.test(location.hash)) return;
  const lang = localStorage.getItem(AUTH_LANG) === 'en' ? 'en' : 'ar';
  let next = 'sign-in/link-expired';
  try {
    const result = await AuthApi.handleAuthCallback();
    if (result?.type === 'recovery') next = 'sign-in/reset';
    else if (result?.type === 'invite') { window.BUNYAN_INVITE = result.token; next = 'sign-in/invite'; }
    else if (result) next = 'account';
  } catch { /* An expired or used link gets its own message. */ }
  history.replaceState(null, '', location.pathname + href(lang, next));
}

function useAuthUser() {
  const [user, setUser] = React.useState(null);
  React.useEffect(() => {
    if (!AuthApi) return undefined;
    let live = true;
    AuthApi.getUser().then((u) => live && setUser(u)).catch(() => {});
    const off = AuthApi.onAuthChange((_, u) => live && setUser(u));
    return () => { live = false; off(); };
  }, []);
  return user;
}

function authMessage(error, t) {
  const text = String(error?.message || '');
  if (error?.status === 429) return t('Too many attempts. Please wait 15 minutes and try again.', 'محاولات كثيرة. يُرجى الانتظار ١٥ دقيقة ثم المحاولة مرة أخرى.');
  if (/not confirmed/i.test(text)) return t('Confirm your email first. Open the link we sent you, then sign in.', 'أكّد بريدك الإلكتروني أولًا. افتح الرابط الذي أرسلناه إليك، ثم سجّل الدخول.');
  if (/already (?:been )?registered|already exists/i.test(text)) return t('This email already has an account. Sign in or reset your password.', 'هذا البريد مرتبط بحساب قائم. سجّل الدخول أو أعد تعيين كلمة المرور.');
  if (/invalid|no user found|grant/i.test(text)) return t('The email or password is incorrect.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
  return t('Something went wrong. Please try again, or write to ', 'حدث خطأ. يُرجى المحاولة مرة أخرى أو مراسلتنا على ') + MAIL;
}

const ACCOUNT_FIELDS = [
  ['org', 'Institution name', 'اسم المؤسسة', 'text', 'organization'],
  ['licence', 'CMA licence number', 'رقم ترخيص هيئة السوق المالية', 'text', 'off', true],
  ['name', 'Full name', 'الاسم الكامل', 'text', 'name'],
  ['title', 'Job title', 'المسمى الوظيفي', 'text', 'organization-title'],
  ['email', 'Work email', 'البريد الإلكتروني للعمل', 'email', 'email', true],
  ['mobile', 'Mobile number', 'رقم الجوال', 'tel', 'tel', true],
];

function AuthField({ id, label, error, ltr, hint, ...input }) {
  const l = useLang();
  return <div className="field">
    <label htmlFor={'a-' + id}>{label}</label>
    <input id={'a-' + id} name={id} className={'inp' + (error ? ' err' : '')} aria-invalid={!!error} aria-describedby={error || hint ? 'a-' + id + '-note' : undefined} dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: l === 'ar' ? 'right' : 'left' } : null} {...input} />
    {(error || hint) && <span id={'a-' + id + '-note'} className={error ? 'ferr' : 'small muted'}>{error || hint}</span>}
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
  ...((v.password || '').length < PASSWORD_MIN ? { password: t('Use at least 10 characters', 'استخدم ١٠ أحرف على الأقل') } : {}),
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
    <AuthField {...form.bind('password')} label={t('Password', 'كلمة المرور')} type="password" autoComplete="new-password" ltr hint={t('At least 10 characters', '١٠ أحرف على الأقل')} />
    <AuthField {...form.bind('again')} label={t('Repeat password', 'تأكيد كلمة المرور')} type="password" autoComplete="new-password" ltr />
  </>;
}

function LoginForm() {
  const t = useT(); const h = useHref();
  const form = useAuthForm(async (v) => { await AuthApi.login(v.email.trim(), v.password); location.hash = h('account'); });
  return <form className="auth-form" noValidate onSubmit={form.submit((v, tt) => ({ ...needEmail(v, tt), ...(v.password ? {} : { password: tt('Required', 'مطلوب') }) }))}>
    <AuthField {...form.bind('email')} label={t('Work email', 'البريد الإلكتروني للعمل')} type="email" autoComplete="username" ltr />
    <AuthField {...form.bind('password')} label={t('Password', 'كلمة المرور')} type="password" autoComplete="current-password" ltr />
    <SubmitRow form={form}>{t('Sign in', 'تسجيل الدخول')}</SubmitRow>
    <a className="small" href={h('sign-in/forgot')}>{t('Forgot your password?', 'نسيت كلمة المرور؟')}</a>
  </form>;
}

// Creates an account, or records an access request when accounts are not open.
function InstitutionForm({ account }) {
  const t = useT(); const l = useLang(); const h = useHref();
  const [done, setDone] = React.useState(null); const [consent, setConsent] = React.useState(false);
  const form = useAuthForm(async (v) => {
    const data = Object.fromEntries(ACCOUNT_FIELDS.map(([k]) => [k, v[k].trim()]));
    if (account) {
      localStorage.setItem(AUTH_LANG, l);
      const { email, name, ...rest } = data;
      const user = await AuthApi.signup(email, v.password, { ...rest, full_name: name, lang: l, account_type: 'institution', consent: { version: 'privacy-2027-01', at: new Date().toISOString() } });
      if (user.confirmedAt) location.hash = h('account'); else setDone({ email });
      return;
    }
    const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'institution', lang: l, data, consent: true, website: v.website || '' }), signal: AbortSignal.timeout(15000) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !/^BN-[A-F0-9]{12}$/.test(result.id || '')) throw Object.assign(new Error('submission'), { status: response.status });
    setDone({ id: result.id });
  });
  const check = (v, tt) => ({
    ...Object.fromEntries(ACCOUNT_FIELDS.filter(([k]) => !(v[k] || '').trim()).map(([k]) => [k, tt('Required', 'مطلوب')])),
    ...((v.email || '').trim() ? needEmail(v, tt) : {}),
    ...(account ? needNewPassword(v, tt) : {}),
    ...(consent ? {} : { consent: tt('Consent is required to continue', 'الموافقة مطلوبة للمتابعة') }),
  });
  if (done?.email) return <Notice title={t('Confirm your email', 'أكّد بريدك الإلكتروني')}>
    <p className="muted">{t('We sent a confirmation link to ', 'أرسلنا رابط التأكيد إلى ')}<bdi dir="ltr">{done.email}</bdi>{t('. Open it to activate your account. Check your spam folder if it does not arrive.', '. افتحه لتفعيل حسابك، وتحقق من مجلد الرسائل غير المرغوبة إن لم يصلك.')}</p>
  </Notice>;
  if (done) return <Notice title={t('Your request has been received', 'تم استلام طلبك')}>
    <p className="muted">{t('We will check your licence details and contact you by email.', 'سنتحقق من بيانات الترخيص ونتواصل معك عبر البريد الإلكتروني.')}</p>
    <div className="ev-row card" style={{ padding: 14 }}><span className="muted small">{t('Reference number', 'الرقم المرجعي')}</span><span className="mono">{done.id}</span></div>
  </Notice>;
  return <form className="auth-form" noValidate onSubmit={form.submit(check)}>
    {!account && <div className="honey" aria-hidden="true"><label htmlFor="a-website">Website</label><input id="a-website" tabIndex={-1} autoComplete="off" value={form.v.website || ''} onChange={(e) => form.setV({ ...form.v, website: e.target.value })} /></div>}
    {ACCOUNT_FIELDS.map(([k, en, ar, type, auto, ltr]) => <AuthField key={k} {...form.bind(k)} label={t(en, ar)} type={type} autoComplete={auto} ltr={ltr} maxLength={200} />)}
    {account && <NewPassword form={form} />}
    <div className="field">
      <label className="chk"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>{t('I am authorised to represent this institution, and I agree that Bunyan may process my details to set up and manage its access, as described in the ', 'أقرّ بأنني مفوّض بتمثيل هذه المؤسسة، وأوافق على معالجة بنيان لبياناتي لإعداد وصولها وإدارته، وفق ')}<a href={h('privacy')} target="_blank" rel="noopener noreferrer">{t('privacy notice', 'إشعار الخصوصية')}</a>.</span></label>
      {form.err.consent && <span className="ferr">{form.err.consent}</span>}
    </div>
    <SubmitRow form={form}>{account ? t('Create account', 'إنشاء الحساب') : t('Request access', 'طلب الوصول')}</SubmitRow>
  </form>;
}

function ForgotForm() {
  const t = useT(); const l = useLang(); const h = useHref(); const [sent, setSent] = React.useState(false);
  const form = useAuthForm(async (v) => {
    localStorage.setItem(AUTH_LANG, l);
    try { await AuthApi.requestPasswordRecovery(v.email.trim()); } catch (error) { if (error?.status === 429 || !(error?.status < 500)) throw error; /* Do not reveal whether an account exists. */ }
    setSent(true);
  });
  if (sent) return <Notice title={t('Check your email', 'راجع بريدك الإلكتروني')}><p className="muted">{t('If this email has an account, a link to set a new password is on its way.', 'إن كان لهذا البريد حساب، فسيصلك رابط لتعيين كلمة مرور جديدة.')}</p><a href={h('sign-in')}>{t('Back to sign in', 'العودة إلى تسجيل الدخول')}</a></Notice>;
  return <form className="auth-form" noValidate onSubmit={form.submit(needEmail)}>
    <AuthField {...form.bind('email')} label={t('Work email', 'البريد الإلكتروني للعمل')} type="email" autoComplete="username" ltr />
    <SubmitRow form={form}>{t('Send reset link', 'إرسال رابط إعادة التعيين')}</SubmitRow>
    <a className="small" href={h('sign-in')}>{t('Back to sign in', 'العودة إلى تسجيل الدخول')}</a>
  </form>;
}

function SetPasswordForm({ invite }) {
  const t = useT(); const h = useHref();
  const form = useAuthForm(async (v) => {
    if (invite) { await AuthApi.acceptInvite(window.BUNYAN_INVITE, v.password); delete window.BUNYAN_INVITE; } else await AuthApi.updateUser({ password: v.password });
    location.hash = h('account');
  });
  return <form className="auth-form" noValidate onSubmit={form.submit(needNewPassword)}><NewPassword form={form} /><SubmitRow form={form}>{t('Save password', 'حفظ كلمة المرور')}</SubmitRow></form>;
}

function DemoEntry() {
  const t = useT(); const openDemo = React.useContext(DemoCtx);
  return <div className="auth-demo">
    <p className="small muted">{t('Want to see the product first? The demo uses fictional data and needs no account.', 'تريد الاطّلاع على المنتج أولًا؟ النموذج التوضيحي ببيانات غير حقيقية ولا يتطلب حسابًا.')}</p>
    <button type="button" className="btn btn-secondary" onClick={openDemo}>{t('View product demo', 'استعراض النموذج التوضيحي')}</button>
  </div>;
}

function InstitutionSignIn({ mode }) {
  const t = useT(); const h = useHref(); const user = React.useContext(AuthCtx);
  const [settings, setSettings] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    (AuthApi ? AuthApi.getSettings() : Promise.reject(new Error('unavailable'))).then((s) => live && setSettings({ open: true, signup: !s.disableSignup }), () => live && setSettings({ open: false }));
    return () => { live = false; };
  }, []);
  const settingPassword = (mode === 'reset' && user) || (mode === 'invite' && window.BUNYAN_INVITE);
  React.useEffect(() => { if (user && (!mode || mode === 'new')) location.hash = h('account'); }, [user, mode]);
  let title = t('Institution sign-in', 'دخول المؤسسات');
  let lead = t('For capital market institutions licensed by the CMA.', 'لمؤسسات السوق المالية المرخّصة من هيئة السوق المالية.');
  let body;
  if (!settings) body = <p className="muted" role="status">{t('Loading', 'جارٍ التحميل')}</p>;
  else if (!settings.open) {
    title = t('Institution access', 'وصول المؤسسات');
    lead = t('For capital market institutions licensed by the CMA. Send your details and we will set up access with you directly.', 'لمؤسسات السوق المالية المرخّصة من هيئة السوق المالية. أرسل بياناتك وسنتواصل معك مباشرة لإعداد الوصول.');
    body = <InstitutionForm />;
  } else if (settingPassword) { title = t('Set a new password', 'تعيين كلمة مرور جديدة'); lead = null; body = <SetPasswordForm invite={mode === 'invite'} />; }
  else if (mode === 'forgot') { title = t('Reset your password', 'إعادة تعيين كلمة المرور'); lead = t('We will email you a link to set a new one.', 'سنرسل إليك رابطًا لتعيين كلمة مرور جديدة.'); body = <ForgotForm />; }
  else {
    const create = mode === 'new';
    body = <>
      {['link-expired', 'reset', 'invite'].includes(mode) && <p className="ferr" role="alert">{t('This link has expired or was already used. Sign in, or request a new link.', 'انتهت صلاحية هذا الرابط أو سبق استخدامه. سجّل الدخول أو اطلب رابطًا جديدًا.')}</p>}
      <nav className="tabs" aria-label={t('Account', 'الحساب')}>
        <a href={h('sign-in')} className={create ? '' : 'on'} aria-current={create ? undefined : 'page'}>{t('Sign in', 'تسجيل الدخول')}</a>
        <a href={h('sign-in/new')} className={create ? 'on' : ''} aria-current={create ? 'page' : undefined}>{settings.signup ? t('Create account', 'إنشاء حساب') : t('Request access', 'طلب الوصول')}</a>
      </nav>
      {create ? <InstitutionForm account={settings.signup} /> : <LoginForm />}
    </>;
  }
  return <main className="wrap auth-page"><div className="card auth-card">
    <div><h1 className="h-1">{title}</h1>{lead && <p className="muted" style={{ marginTop: 8 }}>{lead}</p>}</div>
    {body}
    <DemoEntry />
  </div></main>;
}

function AccountPage() {
  const t = useT(); const h = useHref(); const user = React.useContext(AuthCtx);
  const [checked, setChecked] = React.useState(!!user); const [busy, setBusy] = React.useState(false); const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    if (user) { setChecked(true); return undefined; }
    let live = true;
    (AuthApi ? AuthApi.getUser() : Promise.resolve(null)).catch(() => null).then((u) => { if (live) { if (u) setChecked(true); else location.hash = h('sign-in'); } });
    return () => { live = false; };
  }, [user]);
  if (!user) return <main className="wrap auth-page"><p className="muted" role="status">{checked ? '' : t('Loading', 'جارٍ التحميل')}</p></main>;
  const m = user.userMetadata || {}; const verified = (user.roles || []).includes('verified');
  const out = async () => { setBusy(true); setFailed(false); try { await AuthApi.logout(); location.hash = h('sign-in'); } catch { setFailed(true); setBusy(false); } };
  const rows = [[t('Institution', 'المؤسسة'), m.org], [t('CMA licence number', 'رقم ترخيص هيئة السوق المالية'), m.licence], [t('Name', 'الاسم'), m.full_name || user.name], [t('Job title', 'المسمى الوظيفي'), m.title], [t('Email', 'البريد الإلكتروني'), user.email], [t('Mobile', 'الجوال'), m.mobile]].filter(([, x]) => x);
  return <main className="wrap auth-page"><div className="card auth-card">
    <div><h1 className="h-1">{t('Institution account', 'حساب المؤسسة')}</h1></div>
    <span className={'badge ' + (verified ? 'b-success' : 'b-pending')} style={{ alignSelf: 'flex-start' }}>{verified ? t('Licence checked', 'تم التحقق من الترخيص') : t('Licence check pending', 'التحقق من الترخيص قيد الإجراء')}</span>
    <div>{rows.map(([k, x]) => <div key={k} className="ev-row" style={{ paddingBlock: 10, borderBottom: '1px solid var(--line)' }}><span className="muted small">{k}</span><bdi>{String(x)}</bdi></div>)}</div>
    <p className="muted">{t('We contact you by email about projects that fit your institution. Project files are not shared through this account.', 'نتواصل معك عبر البريد الإلكتروني بشأن المشاريع المناسبة لمؤسستك. لا تُشارك ملفات المشاريع عبر هذا الحساب.')}</p>
    <p className="small muted">{t('To correct or delete your details, write to ', 'لتصحيح بياناتك أو حذفها، راسلنا على ')}<a href={'mailto:' + MAIL} dir="ltr">{MAIL}</a></p>
    {failed && <p className="ferr" role="alert">{t('Could not sign out. Please try again.', 'تعذّر تسجيل الخروج. يُرجى المحاولة مرة أخرى.')}</p>}
    <button className="btn btn-secondary" onClick={out} disabled={busy}>{t('Sign out', 'تسجيل الخروج')}</button>
    <DemoEntry />
  </div></main>;
}
Object.assign(window, { AuthCtx, useAuthUser, consumeAuthLink, InstitutionSignIn, AccountPage, DemoEntry });
