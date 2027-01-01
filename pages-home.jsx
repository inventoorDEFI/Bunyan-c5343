function RegSection({ band = 'band-card' }) {
  const t = useT();
  return <section className={'sec ' + band}>
    <div className="wrap split">
      <div className="sec-head" style={{ marginBottom: 0 }}>
        <span className="label">{t('Regulatory framework', 'الإطار النظامي')}</span>
        <h2 className="h-1">{t('We work within the Saudi regulatory framework', 'نعمل ضمن الإطار النظامي السعودي')}</h2>
        <p className="lead">{t('Projects are offered as Real Estate Contributions under the rules issued by the Real Estate General Authority, and regulated activities are carried out through institutions licensed by the Capital Market Authority. Bunyan does not receive or hold investor funds. Bunyan does not offer securities or arrange offerings.', 'تُطرح المشاريع عبر المساهمات العقارية وفق الأنظمة الصادرة عن الهيئة العامة للعقار، وتتم الأنشطة المنظمة عبر مؤسسات سوق مالية مرخصة من هيئة السوق المالية. لا يستلم بنيان أموال المستثمرين ولا يحتفظ بها، ولا يطرح بنيان أوراقًا مالية ولا يرتّب الطروحات.')}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'center' }}>
        <span className="label">{t('The regulatory framework we work within', 'الإطار النظامي الذي نعمل ضمنه')}</span>
        <div className="regstrip">
          <div><b style={{ fontSize: 17 }}>{t('Real Estate General Authority', 'الهيئة العامة للعقار')}</b><span className="small muted">{t('Real Estate Contributions rules', 'أنظمة المساهمات العقارية')}</span></div>
          <div><b style={{ fontSize: 17 }}>{t('Capital Market Authority', 'هيئة السوق المالية')}</b><span className="small muted">{t('Licensing of capital market institutions', 'ترخيص مؤسسات السوق المالية')}</span></div>
        </div>
        <p className="small muted">{t("Rules we work within: REGA's Real Estate Contributions rules and CMA regulations.", 'الأنظمة التي نعمل وفقها: أنظمة المساهمات العقارية الصادرة عن الهيئة العامة للعقار، وأنظمة هيئة السوق المالية.')}</p>
      </div>
    </div>
  </section>;
}

function scrollToInterest(event) {
  const section = document.getElementById('interest');
  if (!section) return;
  event?.preventDefault();
  section.scrollIntoView({ behavior: 'smooth' });
}

function Home() {
  const t = useT(); const h = useHref();

  const doors = [
    { k: 'developer', en: 'For developers', ar: 'للمطوّرين', dEn: 'Prepare your project file and see the gaps before any review.', dAr: 'جهّز ملف مشروعك، واعرف نواقصه قبل أي مراجعة.', cEn: 'Bunyan Build', cAr: 'بنيان بيلد', to: 'build', dark: true },
    { k: 'institution', en: 'For licensed financial institutions', ar: 'للمؤسسات المالية المرخصة', dEn: 'Review complete developer files in one standard structure.', dAr: 'اطّلع على ملفات مطوّرين مكتملة بهيكل موحّد.', cEn: 'Learn more', cAr: 'تعرّف على المزيد', to: 'institutions' },
    { k: 'investor', en: 'For investors', ar: 'للمستثمرين', dEn: 'Tell us about your investment interests and preferred investment size.', dAr: 'شاركنا اهتماماتك الاستثمارية وحجم الاستثمار الذي يناسبك.', cEn: 'Register Your Interest', cAr: 'سجّل اهتمامك', anchor: true },
    { k: 'broker', en: 'For brokers', ar: 'للوسطاء', dEn: 'Refer a developer and follow the file stage by stage.', dAr: 'أحِل مطوّرًا وتابع ملفه مرحلة بمرحلة.', cEn: 'Join the programme', cAr: 'انضم للبرنامج', to: 'brokers' },
  ];
  const storeys = [
    { lEn: 'Ground', lAr: 'الأرضي', en: 'The developer prepares', ar: 'المطور يجهّز', dEn: 'Bunyan Build puts the file together: title, permits, feasibility, valuation and track record.', dAr: 'بنيان بيلد يجمع الملف كاملًا: الصك والتراخيص والجدوى والتقييم وسجل الأعمال.' },
    { lEn: 'Floor 1', lAr: 'الطابق ١', en: 'A licensed institution reviews', ar: 'مؤسسة مرخصة تراجع', dEn: 'The institution reviews the file and decides whether to offer it.', dAr: 'تراجع المؤسسة الملف وتقرر الطرح.' },
    { lEn: 'Floor 2', lAr: 'الطابق ٢', en: 'The institution offers', ar: 'المؤسسة تطرح', dEn: 'The licensed institution offers the contribution through its own channels, and investors subscribe with it.', dAr: 'تطرح المؤسسة المرخّصة المساهمة العقارية عبر قنواتها، ويشترك المستثمرون لديها.' },
    { lEn: 'Floor 3', lAr: 'الطابق ٣', en: 'Each stage is documented', ar: 'كل مرحلة موثقة', dEn: 'Inspector report, Shariah approval and financial approval for every floor, all recorded in Bunyan.', dAr: 'تقرير المعاين والاعتماد الشرعي والاعتماد المالي لكل طابق، وتُسجَّل في بنيان.' },
    { lEn: 'Roof', lAr: 'السطح', en: 'Release after sign-off', ar: 'الصرف بعد الاعتماد', dEn: 'The floor’s amount is released from the escrow account under the offering terms, and the sign-off record is visible to the institution and its investors.', dAr: 'يُصرف مبلغ الطابق من حساب الضمان وفق شروط الطرح، ويظهر سجل الاعتماد للمؤسسة ومستثمريها.', top: true },
  ];
  return <main>
    <section className="home-hero">
      <img className="hero-photo" src="assets/projects/diriyah-courtyard.webp" alt="" fetchPriority="high" />
      <div className="hero-shade" />
      <div className="wrap hero-inner">
      <span className="hero-eyebrow"><span className="hero-dot" />{t('Bunyan', 'بنيان')}<span className="hero-eyebrow-line" />{t('Real Estate Development & Investment Technology', 'تقنية التطوير والاستثمار العقاري')}</span>
      <div className="hero-content">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 40 }}>
          <h1 className="h-display">{t('From Real Estate Projects to Investment Opportunities', 'من مشروع عقاري إلى فرصة استثمارية')}</h1>
          <p className="lead" style={{ maxWidth: 560 }}>{t('Bunyan is a Saudi technology platform that helps developers prepare their real estate projects and supports licensed financial institutions in dividing investments into shares, enabling investors to participate without purchasing an entire property.', 'بنيان منصة تقنية سعودية تساعد المطوّرين على تجهيز مشاريعهم العقارية، وتدعم المؤسسات المالية المرخّصة في تجزئة الاستثمار فيها إلى حصص تتيح للمستثمرين المشاركة دون الحاجة إلى شراء عقار كامل.')}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a className="btn btn-primary btn-lg" href={h('build')}>{t('Submit Your Project', 'قدّم مشروعك')}</a>
            <a className="btn btn-secondary btn-lg" href={h('institutions')}>{t('For Financial Institutions', 'للمؤسسات المالية')}</a>
          </div>
        </div>
        
      </div>
      <div className="hero-bottom"><span className="hero-coordinate" dir="ltr">BUNYAN / بنيان</span><a href={h('interest')} onClick={scrollToInterest} aria-label={t('Register Your Interest', 'سجّل اهتمامك')}><Icon name="chevron-down" size={20} /></a><span>{t('From Real Estate Projects to Investment Opportunities', 'من مشروع عقاري إلى فرصة استثمارية')}</span></div>
      </div>
    </section>
    <div className="wall"></div>

    <section className="sec suite-section">
      <div className="wrap suite-heading"><span className="label">{t('Bunyan', 'بنيان')}</span><h2 className="h-1">{t('One Platform for the Real Estate Ecosystem', 'منظومة واحدة، لكل أطراف التطوير العقاري')}</h2></div>
      <div className="wrap doors">
        {doors.map((d, i) => <div key={d.k} className={'door' + (d.dark ? ' dark' : '')}>
          <div className="suite-top"><span className="mono">0{i + 1}</span><Icon name={['building-2','landmark','wallet','arrow-up-right'][i]} size={28} /></div><h3 className="h-2">{t(d.en, d.ar)}</h3>
          <p className="muted">{t(d.dEn, d.dAr)}</p>
          <a className={'btn ' + (d.dark ? 'btn-accent' : 'btn-secondary')} href={d.anchor ? h('interest') : h(d.to)} onClick={d.anchor ? scrollToInterest : undefined} style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>{t(d.cEn, d.cAr)}</a>
          {d.anchor&&<a href={h('sign-in/investor')}>{t('Investor demo','تجربة المستثمر التوضيحية')}</a>}
        </div>)}
      </div>
    </section>

    <section className="sec band-sand anchor" id="interest">
      <div className="wrap split" style={{ alignItems: 'start' }}>
        <div className="sec-head" style={{ marginBottom: 0 }}>
          <span className="label">{t('For investors', 'للمستثمرين')}</span>
          <h2 className="h-1">{t('Register Your Interest in Real Estate Investment', 'سجّل اهتمامك بالاستثمار العقاري')}</h2>
          <p className="lead">{t('Tell us about your investment interests and the investment size that suits you so we can better understand your needs and keep you informed about Bunyan’s real estate investment developments.', 'عرّفنا باهتماماتك الاستثمارية وحجم الاستثمار الذي يناسبك، لنفهم احتياجاتك بشكل أفضل ونطلعك على مستجدات بنيان في مجال الاستثمار العقاري.')}</p>
          <p className="small muted">{t('Registering your interest does not constitute a subscription, an investment commitment, an offer or an invitation to invest. Offerings and subscriptions are conducted through capital market institutions licensed by the Capital Market Authority, in accordance with their offering documents.', 'تسجيل الاهتمام لا يُعدّ اشتراكًا أو التزامًا استثماريًا، ولا يمثّل عرضًا أو دعوة للاستثمار. تتم الطروحات والاشتراكات من خلال مؤسسات سوق مالية مرخّصة من هيئة السوق المالية، وفق مستندات الطرح الخاصة بها.')}</p>
          <a href="https://cma.gov.sa" target="_blank" rel="noopener noreferrer">{t('Capital Market Authority website', 'موقع هيئة السوق المالية')}</a>
        </div>
        <div className="card" style={{ padding: 24 }}><LeadForm /></div>
      </div>
    </section>

    <section className="sec">
      <div className="wrap split">
        <div className="sec-head" style={{ position: 'sticky', top: 100, alignSelf: 'start' }}>
          <span className="label">{t('How it works', 'كيف يعمل بنيان')}</span>
          <h2 className="h-1">{t('Built from the ground up, one floor at a time.', 'نبني من الأساس، طابقًا بعد طابق.')}</h2>
          <p className="lead">{t('No floor\'s amount is released before the floor below it is documented. Read from the bottom.', 'لا يُصرف مبلغ طابق قبل توثيق الطابق الذي تحته. اقرأ من الأسفل.')}</p>
        </div>
        <div>
          <div className="parapet lg ink"></div>
          <div className="tower" style={{ marginTop: 4 }}>
            {storeys.map((s, i) => <Reveal key={i} delay={i * 120} className={'storey' + (s.top ? ' top' : '')}>
              <span className="lvl">{t(s.lEn, s.lAr)}</span>
              <h3 className="h-3">{t(s.en, s.ar)}</h3>
              <p className="small muted">{t(s.dEn, s.dAr)}</p>
            </Reveal>)}
          </div>
          <div className="plinth" style={{ height: 10 }}></div>
        </div>
      </div>
    </section>

    <RegSection band="band-sand" />

  </main>;
}

function Projects() {
  const t = useT(); const [f, setF] = React.useState('all');
  const filters = [['all', 'All', 'الكل'], ['open', 'Example: offering by a licensed institution', 'مثال: طرح لدى مؤسسة مرخّصة'], ['build', 'In construction', 'قيد التنفيذ']];
  const items = PROJECTS.filter((p) => f === 'all' || (f === 'open' ? p.open : !p.open));
  return <><AppBar product="app" demo />
  <main>
    <section className="wrap" style={{ paddingBlock: '48px 24px' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <span className="label">{t('Projects', 'المشاريع')}</span>
        <h1 className="h-1">{t('Example projects', 'أمثلة المشاريع')}</h1>
        <p className="lead">{t('Browse example projects. Open one to see its floors and approvals.', 'تصفّح أمثلة المشاريع، وافتح أي مشروع لترى طوابقه واعتماداته.')}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {filters.map(([k, en, ar]) => <button key={k} className={'btn ' + (f === k ? 'btn-ink' : 'btn-secondary')} style={{ height: 36 }} onClick={() => setF(k)}>{t(en, ar)}</button>)}
      </div>
      <ProjectRail key={f} items={items} />
    </section>
    <section className="wrap" style={{ paddingBlock: '24px 56px' }}>
      <div className="card" style={{ padding: 24, display: 'grid', gap: 16 }}>
        <span className="label">{t('Reading the floors', 'كيف تقرأ الطوابق')}</span>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
          {[['on', 'Floor approved, amount released', 'طابق معتمد وصُرف مبلغه'], ['cur', 'Floor in construction', 'طابق قيد البناء'], ['', 'Floor not started', 'طابق لم يبدأ']].map(([c, en, ar]) => <div key={c} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><div className="courses" style={{ width: 40 }}><i className={c}></i></div><span className="small">{t(en, ar)}</span></div>)}
        </div>
        <p className="small muted">{t('Each offering is made by the named licensed institution under its own documents. Returns are not guaranteed.', 'كل طرح تقدّمه المؤسسة المرخصة المذكورة وفق مستنداتها. العوائد غير مضمونة.')}</p>
      </div>
      <DemoNote />
    </section>
  </main><AppFooter /></>;
}
Object.assign(window, { Home, Projects, RegSection });
