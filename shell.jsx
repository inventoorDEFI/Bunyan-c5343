const NAV = [
  ['build', 'Bunyan Build', 'بنيان بيلد'], ['institutions', 'For institutions', 'للمؤسسات'], ['brokers', 'For brokers', 'للوسطاء'], ['about', 'About', 'عن بنيان'],
];
const DemoCtx = React.createContext(() => {});

function Header({ path }) {
  const t = useT(); const l = useLang(); const h = useHref(); const user = React.useContext(AuthCtx);
  const [menu, setMenu] = React.useState(false);
  const other = l === 'ar' ? 'en' : 'ar';
  const cur = path.join('/');
  React.useEffect(() => setMenu(false), [cur]);
  return <header className="hdr">
    <div className="wrap hdr-in">
      <a href={h('')} aria-label="Bunyan"><Logo /></a>
      <nav className="nav">{NAV.map(([p, en, ar]) => <a key={p} href={h(p)} aria-current={path[0] === p ? 'page' : undefined} className={path[0] === p ? 'on' : ''}>{t(en, ar)}</a>)}</nav>
      <div className="hdr-end">
        <a className="lang" href={href(other, cur)} lang={other}>{l === 'ar' ? 'English' : 'العربية'}</a>
        <a className="btn btn-primary btn-signin" aria-label={user ? t('Account', 'الحساب') : t('Sign in', 'تسجيل الدخول')} href={h(user ? 'account' : 'sign-in')}><Icon name="log-in" flip /><span>{user ? t('Account', 'الحساب') : t('Sign in', 'تسجيل الدخول')}</span></a>
        <button className="menu-btn" aria-expanded={menu} aria-label={t('Menu', 'القائمة')} onClick={() => setMenu(!menu)}><Icon name={menu ? 'x' : 'menu'} /></button>
      </div>
    </div>
    {menu && <div className="drawer"><a href={h(user?'account':'sign-in')}>{user?t('Account','الحساب'):t('Sign in','تسجيل الدخول')}</a>{NAV.map(([p, en, ar]) => <a key={p} href={h(p)}>{t(en, ar)}</a>)}<a href={h('privacy')}>{t('Privacy', 'الخصوصية')}</a><a href={href(other, cur)} lang={other}>{l === 'ar' ? 'English' : 'العربية'}</a></div>}
  </header>;
}

const DISCLAIMER_EN = 'Bunyan is a technology provider. It does not offer securities, arrange offerings, receive or hold investor funds, or give investment advice. Regulated activities are carried out by institutions licensed by the Capital Market Authority.';
const DISCLAIMER_AR = 'بنيان مزوّد تقنية. لا يطرح أوراقًا مالية، ولا يرتّب الطروحات، ولا يستلم أموال المستثمرين أو يحتفظ بها، ولا يقدّم مشورة استثمارية. تتم الأنشطة المنظّمة عبر مؤسسات سوق مالية مرخّصة من هيئة السوق المالية.';

function RegulatoryDisclaimer() {
  const t = useT();
  return <p>{t(DISCLAIMER_EN, DISCLAIMER_AR)}</p>;
}

function Footer() {
  const t = useT(); const h = useHref();
  return <footer className="ftr">
    <div className="parapet paper" style={{ transform: 'scaleY(-1)' }}></div>
    <div className="wrap">
      <div className="ftr-grid">
        <div className="ftr-col" style={{ gap: 16 }}>
          <Logo inverse h={36} />
          <p style={{ maxWidth: 360 }}>{t('From plan to offering', 'من المخطط إلى الطرح')}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><a href="mailto:info@bunyan.capital" dir="ltr" style={{ alignSelf: 'flex-start' }}>info@bunyan.capital</a><span dir="ltr" style={{ alignSelf: 'flex-start' }}>bunyan.capital</span></div>
        </div>
        <div className="ftr-col"><span className="label">{t('Platform', 'المنصة')}</span><a href={h('build')}>{t('Bunyan Build', 'بنيان بيلد')}</a></div>
        <div className="ftr-col"><span className="label">{t('Work with us', 'تعاون معنا')}</span><a href={h('institutions')}>{t('Licensed institutions', 'المؤسسات المرخّصة')}</a><a href={h('brokers')}>{t('Broker programme', 'برنامج الوسطاء')}</a><a href={h('interest')} onClick={scrollToInterest}>{t('Register Investor Interest', 'تسجيل اهتمام مستثمر')}</a></div>
        <div className="ftr-col"><span className="label">{t('Bunyan', 'بنيان')}</span><a href={h('about')}>{t('About', 'عن بنيان')}</a><a href={h('privacy')}>{t('Privacy', 'الخصوصية')}</a></div>
      </div>
      <p className="small" style={{ color: 'var(--slate-300)', paddingBottom: 20, maxWidth: 820 }}>{t('Projects are offered as Real Estate Contributions under REGA rules, through institutions licensed by the CMA. Bunyan does not receive or hold investor funds.', 'تُطرح المشاريع عبر المساهمات العقارية وفق أنظمة الهيئة العامة للعقار، ومن خلال مؤسسات مرخّصة من هيئة السوق المالية. لا يستلم بنيان أموال المستثمرين ولا يحتفظ بها.')}</p>
      <div className="disclaimer">
        <RegulatoryDisclaimer />
      </div>
      <div className="small" style={{ paddingBottom: 28, color: 'var(--slate-500)' }}>© {new Date().getFullYear()} Bunyan</div>
    </div>
  </footer>;
}

const ROLES = [
  { k: 'investor', icon: 'wallet', en: 'Investor view', ar: 'واجهة المستثمر', dEn: 'Explore example projects and the institution’s investor view', dAr: 'استعرض أمثلة المشاريع وواجهة المستثمر لدى المؤسسة', app: 'app' },
  { k: 'developer', icon: 'building-2', en: 'Developer', ar: 'مطوّر', dEn: 'Prepare your project and readiness file', dAr: 'تجهيز المشروع وملف الجاهزية', app: 'build' },
  { k: 'partner', icon: 'landmark', en: 'Licensed institution', ar: 'مؤسسة مرخّصة', dEn: 'Deal room and file review', dAr: 'غرفة الصفقات ومراجعة الملفات', app: 'build' },
  { k: 'inspector', icon: 'hard-hat', en: 'Certified inspector', ar: 'المعاين المعتمد', dEn: 'Submit and sign milestone evidence', dAr: 'رفع أدلة المراحل وتوقيعها', app: 'app' },
  { k: 'shariah', icon: 'shield-check', en: 'Shariah advisor', ar: 'مستشار شرعي', dEn: 'Review structures and sign milestones', dAr: 'مراجعة الهياكل وتوقيع المراحل', app: 'app' },
  { k: 'admin', icon: 'key-round', en: 'Admin', ar: 'مشرف', dEn: 'Track sign-offs and workspace activity', dAr: 'متابعة الاعتمادات ونشاط مساحة العمل', app: 'app' },
];

function Sheet({ title, onClose, children }) {
  const t = useT();
  const panel = React.useRef();
  React.useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => [...panel.current.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select,textarea,[tabindex="0"]')].filter(el => el.getClientRects().length);
    focusables()[0]?.focus();
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const all = focusables(), first = all[0], last = all[all.length-1];
        if (!first) {e.preventDefault();return;}
        if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus();}
        else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first.focus();}
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {window.removeEventListener('keydown', onKey);document.body.style.overflow = oldOverflow;previous?.focus();};
  }, []);
  return <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div ref={panel} className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet-h"><h2 className="h-2">{title}</h2><button className="icbtn" aria-label={t('Close', 'إغلاق')} onClick={onClose}><Icon name="x" /></button></div>
      <div className="sheet-b">{children}</div>
    </div>
  </div>;
}

function RolePicker({ onClose }) {
  const t = useT(); const h = useHref();
  const go = (r) => { onClose(); Session.set(r.k); location.hash = h(r.k === 'investor' ? 'projects' : (r.app === 'build' ? 'build/app/' : 'app/home/') + r.k); };
  return <Sheet title={t('Product demo', 'النموذج التوضيحي')} onClose={onClose}>
    <p className="small muted" style={{ marginBottom: 16 }}>{t('Choose a view to explore. All projects, names and figures are fictional, and no account is needed.', 'اختر الواجهة التي تريد استعراضها. جميع المشاريع والأسماء والأرقام غير حقيقية، ولا يلزم حساب.')}</p>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {['app', 'build'].map((grp) => <React.Fragment key={grp}>
        <span className="label" style={{ marginTop: grp === 'build' ? 12 : 0 }}>{grp === 'app' ? t('Bunyan app', 'تطبيق بنيان') : t('Bunyan Build', 'بنيان بيلد')}</span>
        {ROLES.filter((r) => r.app === grp).map((r) => <button key={r.k} className="role" onClick={() => go(r)}>
          <span className="ri"><Icon name={r.icon} size={20} /></span>
          <span><span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{t(r.en, r.ar)}</span><span className="small muted">{t(r.dEn, r.dAr)}</span></span>
          <Icon name="chevron-right" flip style={{ color: 'var(--text-muted)' }} />
        </button>)}
      </React.Fragment>)}
    </div>
  </Sheet>;
}

const INVESTOR_FIELDS = [
  ['name', 'Full Name', 'الاسم الكامل'],
  ['email', 'Email Address', 'البريد الإلكتروني', 'email'],
  ['mobile', 'Mobile Number (Optional)', 'رقم الجوال (اختياري)', 'tel', true],
  ['ticket', 'Expected Investment Size', 'حجم الاستثمار المتوقع', 'choice', false, [
    ['500-10k', 'SAR 500 – 10,000', '٥٠٠ – ١٠ آلاف ريال'],
    ['10k-100k', 'SAR 10,000 – 100,000', '١٠ آلاف – ١٠٠ ألف ريال'],
    ['100k-1m', 'SAR 100,000 – 1,000,000', '١٠٠ ألف – مليون ريال'],
    ['1m+', 'More than SAR 1,000,000', 'أكثر من مليون ريال']]
  ],
  ['interest', 'Which types of real estate investment interest you?', 'ما أنواع الاستثمار العقاري التي تهمك؟', 'multi', false, [
    ['fractional', 'Fractional investment in a real estate project', 'حصة استثمارية في مشروع عقاري'],
    ['unit', 'Ownership of an entire property unit', 'تملّك وحدة عقارية كاملة'],
    ['fund', 'Real estate investment fund', 'صندوق استثماري عقاري']]
  ],
  ['city', 'Preferred Cities (Optional)', 'المدن التي تهمك (اختياري)', 'multi', true, [
    ['riyadh', 'Riyadh', 'الرياض'],
    ['jeddah', 'Jeddah', 'جدة'],
    ['makkah', 'Makkah', 'مكة المكرمة'],
    ['madinah', 'Madinah', 'المدينة المنورة'],
    ['dammam', 'Dammam', 'الدمام'],
    ['khobar', 'Al Khobar', 'الخبر'],
    ['dhahran', 'Dhahran', 'الظهران'],
    ['abha', 'Abha', 'أبها'],
    ['tabuk', 'Tabuk', 'تبوك'],
    ['other', 'Other', 'أخرى']]
  ]
];

function LeadForm() {
  const t = useT(); const l = useLang(); const h = useHref(); const type = 'investor';
  const [v, setV] = React.useState({}); const [err, setErr] = React.useState({}); const [consent, setConsent] = React.useState(false); const [done, setDone] = React.useState(null);
  const [sending, setSending] = React.useState(false);
  const [website, setWebsite] = React.useState('');
  const pending = React.useRef(false);
  const submit = async (e) => {
    e.preventDefault(); const er = {};
    INVESTOR_FIELDS.forEach(([k, , , ty, opt]) => { const raw = v[k]; const x = Array.isArray(raw) ? raw.join(',') : (raw || '').trim(); if (!opt && !x) er[k] = t('Required', 'مطلوب'); else if (ty === 'email' && x && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)) er[k] = t('Enter a valid email', 'أدخل بريدًا صحيحًا'); });
    if (!consent) er.consent = t('Consent is required to submit', 'الموافقة مطلوبة للإرسال');
    setErr(er); if (Object.keys(er).length) return;
    if (pending.current) return;
    pending.current = true;
    setSending(true);
    try {
      const response = await fetch('/api/leads', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({type, lang:l, data:v, consent:true, website}), signal:AbortSignal.timeout(15000)});
      const result = await response.json();
      if (!response.ok || !/^BN-[A-F0-9]{12}$/.test(result.id || '')) throw new Error('submission');
      setDone(result.id);
    } catch {
      setErr({submit:t('We could not register your interest. Please try again or contact us by email.', 'تعذّر تسجيل اهتمامك. يُرجى المحاولة مرة أخرى أو التواصل معنا عبر البريد الإلكتروني.')});
      pending.current = false;
      setSending(false);
    }
  };
  const confirmation = React.useRef(null);
  React.useEffect(() => {
    if (done) confirmation.current?.focus();
  }, [done]);
  if (done) return <div ref={confirmation} tabIndex={-1} role="status" style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingBlock: 8 }}>
    <span className="badge b-success" style={{ alignSelf: 'flex-start' }}>{t('Received', 'تم الاستلام')}</span>
    <h3 className="h-2">{t('Your Interest Has Been Registered', 'تم تسجيل اهتمامك بنجاح')}</h3>
    <p className="muted">{t('Thank you for your interest in Bunyan. We have received your details and recorded your investment preferences.', 'شكرًا لاهتمامك ببنيان. تم استلام بياناتك وتسجيل اهتماماتك الاستثمارية.')}</p>
    <div className="ev-row card" style={{ padding: 14 }}><span className="muted small">{t('Reference Number', 'الرقم المرجعي')}</span><span className="mono">{done}</span></div>
  </div>;
  return <form onSubmit={submit} noValidate className="form-grid">
    <div className="honey" aria-hidden="true"><label htmlFor={'website-'+type}>Website</label><input id={'website-'+type} tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)} /></div>
    {INVESTOR_FIELDS.map(([k, en, ar, ty, opt, opts]) => <div key={k} className={'field' + (ty === 'choice' || ty === 'multi' ? ' full' : '')}>
      <label htmlFor={'f-' + k}>{t(en, ar)}</label>
      {ty === 'choice' || ty === 'multi' ? <div id={'f-' + k} className="chips" role="group" aria-label={t(en, ar)}>{opts.map(([val, oen, oar]) => { const sel = ty === 'multi' ? (v[k] || []).includes(val) : v[k] === val; return <button type="button" key={val} aria-pressed={sel} className={'btn chip' + (sel ? ' on' : '')} onClick={() => setV({ ...v, [k]: ty === 'multi' ? (sel ? v[k].filter((x) => x !== val) : [...(v[k] || []), val]) : val })}>{sel && <span className="chk-ic" aria-hidden="true"></span>}{t(oen, oar)}</button>; })}</div>
        : <input required={!opt} placeholder={ty === 'tel' ? '+966 5X XXX XXXX' : undefined} id={'f-' + k} className={'inp' + (err[k] ? ' err' : '')} type={ty || 'text'} dir={ty === 'tel' || ty === 'email' ? 'ltr' : undefined} style={ty === 'tel' || ty === 'email' ? { textAlign: l === 'ar' ? 'right' : 'left' } : null} value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
      {err[k] && <span className="ferr">{err[k]}</span>}
    </div>)}
    <div className="full field">
      <label className="chk"><input required type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>{t('I agree that Bunyan may process my personal data to register my interest and contact me regarding my request, in accordance with the Personal Data Protection Law and the ', 'أوافق على معالجة بياناتي الشخصية من قِبل بنيان لأغراض تسجيل الاهتمام والتواصل معي بشأن طلبي، وفق نظام حماية البيانات الشخصية و')}<a href={h('privacy')} target="_blank" rel="noopener noreferrer">{t('privacy notice', 'إشعار الخصوصية')}</a>.</span></label>
      {err.consent && <span className="ferr">{err.consent}</span>}
    </div>
    {err.submit && <p className="ferr full" role="alert">{err.submit}</p>}
    <div className="full"><button className="btn btn-primary btn-lg" disabled={sending} aria-busy={sending} type="submit" style={{ width: '100%' }}>{t('Register Your Interest', 'سجّل اهتمامك')}</button></div>
  </form>;
}

const APPLICATIONS = {
  developer: 'https://waslcapital.netlify.app/',
  broker: 'https://waslcapital.netlify.app/brokers.html',
  institution: 'https://waslcapital.netlify.app/cmi.html',
};
const APPLY_URL = APPLICATIONS.developer;
function PrepareBtn({ cls = 'btn btn-primary btn-lg' }) {
  const t = useT();
  return <a className={cls} href={APPLY_URL} target="_blank" rel="noopener noreferrer">{t('Submit Your Project', 'قدّم مشروعك')}<Icon name="arrow-up-right" flip /></a>;
}

Object.assign(window, { Header, Footer, RolePicker, LeadForm, DemoCtx, RegulatoryDisclaimer, ROLES, PrepareBtn, APPLY_URL, Sheet, DISCLAIMER_EN, DISCLAIMER_AR });
