function DemoBanner() {
  const t = useT();
  return <aside className="demo-banner"><div className="wrap">{t('Product demo for institutions. Data and names are fictitious, and this is not an offer or an invitation to invest. In live use, this screen carries the name of the licensed institution making the offering.', 'نموذج توضيحي لمنتج المؤسسات. بيانات وأسماء غير حقيقية، ولا يمثّل عرضًا أو دعوة للاستثمار. في الاستخدام الفعلي تظهر هذه الواجهة باسم المؤسسة المرخّصة الطارحة.')}</div></aside>;
}

function AppBar({ product, demo = false }) {
  const t = useT(); const h = useHref(); const l = useLang(); const role = ROLES.find((r) => r.k === Session.role());
  const openDemo = React.useContext(DemoCtx);
  const reset = () => {
    sessionStorage.removeItem('bunyan.holdings');
    localStorage.removeItem('bunyan.holdings'); // legacy demo data only
    location.reload();
  };
  return <>{demo && <DemoBanner />}<header className="hdr demo-header"><div className="wrap hdr-in">
    <a href={h('')}><Logo /></a>
    <span className="label app-prod" style={{ paddingInlineStart: 12, borderInlineStart: '1px solid var(--line-strong)' }}>{product === 'build' ? t('Bunyan Build', 'بنيان بيلد') : t('Bunyan app', 'تطبيق بنيان')}</span>
    <div className="hdr-end">
      <a className="lang" href={href(l === 'ar' ? 'en' : 'ar', location.hash.split('/').slice(2).join('/'))}>{l === 'ar' ? 'English' : 'العربية'}</a>
      {role ? <a className="btn btn-secondary" href={h('')} onClick={() => Session.clear()} style={{ height: 36 }}>{t('Exit demo', 'إنهاء العرض')}</a> : null}
    </div>
  </div>
    {demo && role && <nav className="wrap demo-nav" aria-label={t('Demo navigation', 'التنقل في النموذج التوضيحي')}>
      <a href={h('projects')}>{t('Example projects', 'أمثلة المشاريع')}</a>
      <a href={h('app/portfolio')}>{t('Investor view', 'واجهة المستثمر')}</a>
      <button type="button" onClick={openDemo}>{t('Switch demo role', 'تغيير الدور التجريبي')}</button>
      <button type="button" onClick={reset}>{t('Reset demo', 'إعادة ضبط العرض')}</button>
    </nav>}
  </header></>;
}
function AppFooter() {
  const t = useT();
  return <footer style={{ borderTop: '1px solid var(--line)', marginTop: 48 }}><div className="wrap" style={{ paddingTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }} ><a href="mailto:info@bunyan.capital" dir="ltr">info@bunyan.capital</a><span className="muted" dir="ltr">bunyan.capital</span></div><div className="wrap disclaimer" style={{ color: 'var(--text-muted)', borderTop: 0 }}><RegulatoryDisclaimer /></div></footer>;
}

function AppProject({ id }) {
  const t = useT(); const h = useHref();
  const p = PROJECTS.find((x) => x.id === id) || PROJECTS[0];
  const cta = p.open ? <a className="btn btn-accent btn-lg" href={h('app/invest/' + p.id)}>{t('Subscribe with the institution', 'الاشتراك لدى المؤسسة')}</a> : null;
  return <><AppBar product="app" demo />
    <main className={p.open ? 'has-sticky' : ''}>
      <div className="wrap" style={{ paddingTop: 20 }}><a className="crumb" href={h('projects')}><Icon name="arrow-left" size={16} flip />{t('All projects', 'كل المشاريع')}</a></div>
      <section className="wrap" style={{ paddingBlock: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><StatusChip p={p} /><span className="label">{t(p.cityEn, p.cityAr)} · {t(p.typeEn, p.typeAr)}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <h1 className="h-1">{t(p.en, p.ar)}</h1>
          {p.open ? <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}><span className="small muted">{t('Minimum set by the offering', 'الحد الأدنى يحدّده الطرح')}</span>{cta}</div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="badge b-neutral" style={{ alignSelf: 'flex-start' }}>{t('Example: offering closed', 'مثال: أُغلق الطرح')}</span><span className="small muted">{t('The offering closed and construction has started.', 'انتهى الطرح وبدأ التنفيذ.')}</span></div>}
        </div>
      </section>
      <section className="wrap split" style={{ paddingBottom: 48, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="media" style={{ aspectRatio: '16/10', borderRadius: 'var(--radius-lg)' }}><Photo src={p.img} alt={t(p.en, p.ar)} /></div>
          <div className="kv" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))', rowGap: 16 }}>
            <div><span className="label">{t('Project size', 'حجم المشروع')}</span><b className="mono" style={{ fontSize: 14 }}>SAR {p.size}</b></div>
            <div><span className="label">{t('Floors approved', 'الطوابق المعتمدة')}</span><b><Num n={Math.max(0, p.done - 1)} /> {t('of', 'من')} <Num n={p.floors} /></b></div>
            <div><span className="label">{t('Offered by', 'الجهة الطارحة')}</span><b>{p.inst.map((k) => t(INSTITUTIONS[k].en, INSTITUTIONS[k].ar)).join(t(', ', '، '))}</b></div>
            <div><span className="label">{t('Shariah advisor', 'المستشار الشرعي')}</span><b>{t('Shariah advisor (example)', 'المستشار الشرعي (مثال)')}</b></div>
          </div>
          <div><h2 className="h-3" style={{ marginBottom: 12 }}>{t('Documents', 'المستندات')}</h2><DocList p={p} keys={['memo', 'valuation', 'shariah']} /></div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <h2 className="h-3" style={{ marginBottom: 4 }}>{t('Floors and approvals', 'الطوابق والاعتمادات')}</h2>
          <p className="small muted" style={{ marginBottom: 16 }}>{t('Tap a floor to see its amount and documents.', 'اضغط على أي طابق لعرض مبلغه ومستنداته.')}</p>
          <FloorLedger p={p} openFirst />
        </div>
      </section>
      <div className="wrap"><p className="small muted">{t('These sample records illustrate the approval sequence for each floor.', 'توضّح هذه السجلات التجريبية تسلسل الاعتمادات لكل طابق.')}</p><DemoNote /></div>
      {cta && <div className="sticky-cta">{cta}</div>}
    </main><AppFooter /></>;
}

function Portfolio() {
  const t = useT(); const h = useHref();
  const base = [{ p: PROJECTS[0], n: 500000, st: 'active' }, { p: PROJECTS[4], n: 250000, st: 'active' }];
  const extra = extraHoldings().map((x) => ({ p: PROJECTS.find((y) => y.id === x.id), n: x.n, st: 'pending', at: x.at })).filter((x) => x.p);
  const holdings = [...base, ...extra.filter((e) => !base.some((b) => b.p.id === e.p.id))];
  const total = holdings.reduce((a, x) => a + x.n, 0);
  const offers = PROJECTS.filter((x) => x.open && !holdings.some((y) => y.p.id === x.id));
  const feed = [
    ...extra.map((e) => [e.at, e.p, 0, 'Demo subscription recorded, pending example allocation', 'تم تسجيل الاشتراك التجريبي، بانتظار التخصيص التوضيحي', 'pending']),
    ['2026-10-12', PROJECTS[0], 4, 'Floor 4: inspector report and Shariah approval issued', 'الطابق ٤: صدر تقرير المعاين والاعتماد الشرعي', 'verified'],
    ['2026-10-03', PROJECTS[4], 4, 'Floor 4 amount released', 'صُرف مبلغ الطابق ٤', 'released'],
    ['2026-08-12', PROJECTS[0], 3, 'Floor 3 amount released', 'صُرف مبلغ الطابق ٣', 'released'],
    ['2026-07-20', PROJECTS[4], 0, 'Quarterly progress report published', 'نُشر تقرير التقدم الربعي', 'info'],
  ];
  return <><AppBar product="app" demo />
    <main className="wrap" style={{ paddingBlock: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}><div><span className="label">{t('Investor', 'مستثمر')}</span><h1 className="h-1">{t('Example investor view (institution-branded)', 'مثال لواجهة المستثمر لدى المؤسسة')}</h1></div></div>
      <div className="split" style={{ gap: 16 }}>
        <div className="card band-ink" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, border: 0 }}>
          <span className="label">{t('Total subscribed', 'إجمالي المساهمات')}</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span className="mono" style={{ color: 'var(--sand-500)' }}>SAR</span><span style={{ fontSize: 'clamp(20px, 6vw, 40px)', fontWeight: 600, fontFamily: 'Sora', direction: 'ltr' }}>{total.toLocaleString('en')}</span></div>
          <div className="small"><Num n={holdings.length} /> {t('projects', 'مشاريع')}</div>
          <p className="small" style={{ color: 'var(--slate-200)' }}>{t('Returns are expected, not guaranteed. See each offering memorandum.', 'العوائد متوقعة وغير مضمونة. راجع نشرة كل طرح.')}</p>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <span className="label">{t('Activity', 'آخر التحديثات')}</span>
          <div className="list" style={{ marginTop: 12 }}>{feed.map(([d, p, f, en, ar, s], i) => <div key={i} style={{ gridTemplateColumns: '10px minmax(0,1fr)' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, marginTop: 6, background: s === 'released' ? 'var(--teal-600)' : s === 'verified' ? 'var(--teal-100)' : s === 'pending' ? 'var(--sand-500)' : 'var(--slate-300)' }}></span>
            <span><span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, fontWeight: 500 }}><span>{t(p.en, p.ar)}</span><span className="mono muted">{d}</span></span><span className="small muted">{t(en, ar)}</span></span>
          </div>)}</div>
        </div>
      </div>
      <h2 className="h-2" style={{ marginTop: 8 }}>{t('Holdings', 'استثماراتك')}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {holdings.map(({ p, n, st }) => <a key={p.id} className="card pcard" href={h('app/projects/' + p.id)} style={{ flexDirection: 'row', alignItems: 'stretch' }}>
          <div className="media" style={{ width: 'min(30%,120px)', flex: 'none', aspectRatio: 'auto' }}><Photo src={p.img} alt="" /></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><span style={{ fontWeight: 600 }}>{t(p.en, p.ar)}</span><span className={'badge ' + (st === 'active' ? 'b-success' : 'b-pending')}>{st === 'active' ? t('Active', 'نشط') : t('Pending allocation', 'بانتظار التخصيص')}</span></div>
            <Courses total={p.floors} done={p.done} cur={p.done > 0} />
            <div className="small muted" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><span className="mono">SAR {n.toLocaleString('en')}</span><span>{t('Floor', 'الطابق')} <Num n={p.done} />/<Num n={p.floors} /></span></div>
          </div>
        </a>)}
      </div>
      {offers.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 className="h-2" style={{ marginTop: 8 }}>{t('Opportunities', 'فرص جديدة')}</h2>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>{offers.map((x) => <div key={x.id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="media" style={{ aspectRatio: '16/9' }}><Photo src={x.img} alt="" /></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}><StatusChip p={x} /><b>{t(x.en, x.ar)}</b><span className="small muted">{t(x.cityEn, x.cityAr)} · {sarM(x.size)} · {t('Minimum set by the offering', 'الحد الأدنى يحدّده الطرح')}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 8 }}><a className="btn btn-primary" href={h('app/invest/' + x.id)}>{t('Subscribe with the institution', 'الاشتراك لدى المؤسسة')}</a><a className="btn btn-ghost" href={h('app/projects/' + x.id)}>{t('Details', 'التفاصيل')}</a></div></div>
        </div>)}</div>
      </div>}
      <DemoNote />
    </main><AppFooter /></>;
}
Object.assign(window, { AppProject, Portfolio, AppBar, AppFooter });
