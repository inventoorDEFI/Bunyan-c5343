function PageHead({ label, title, lead, children }) {
  return <section className="wrap page-head" style={{ paddingBlock: '48px 40px' }}>
    <div className="sec-head" style={{ marginBottom: 0, maxWidth: 760 }}>
      <span className="label" style={{ color: 'var(--sand-700)' }}>{label}</span>
      <h1 className="h-display">{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  </section>;
}

function FormBand({ url, title, lead, cta }) {
  const t = useT();
  return <section className="sec band-card anchor" id="apply">
    <div className="wrap split" style={{ alignItems: 'center' }}>
      <div className="sec-head" style={{ marginBottom: 0 }}><h2 className="h-1">{title}</h2><p className="lead">{lead}</p></div>
      <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
        <a className="btn btn-primary btn-lg" href={url} target="_blank" rel="noopener noreferrer">{cta}<Icon name="arrow-up-right" flip /></a>
        <span className="small muted">{t('The application opens in a new tab.', 'الطلب يفتح في نافذة جديدة.')}</span>
      </div>
    </div>
  </section>;
}

function Institutions() {
  const t = useT(); const openDemo = React.useContext(DemoCtx);
  return <main>
    <PageHead label={t('For licensed institutions', 'للمؤسسات المرخّصة')} title={t('Prepared files in, verified milestones out.', 'ملفات مجهّزة عند الدخول، ومراحل موثّقة بعد الإغلاق.')} lead={t('Bunyan gives CMA-licensed institutions tools to receive and review complete developer files, and an operating record to document milestones after close.', 'يوفّر بنيان للمؤسسات المرخّصة من هيئة السوق المالية أدوات لاستقبال ملفات مطوّرين مكتملة ومراجعتها، وسجلًا تشغيليًا لتوثيق المراحل بعد الإغلاق.')}>
      <div><a className="btn btn-primary btn-lg" href={APPLICATIONS.institution} target="_blank" rel="noopener noreferrer">{t('Apply for Partnership', 'قدّم طلب الشراكة')}</a> <button type="button" className="btn btn-secondary btn-lg" onClick={openDemo}>{t('View product demo', 'استعراض النموذج التوضيحي')}</button></div>
    </PageHead>
    <div className="wrap"><div className="parapet"></div></div>
    <section className="sec">
      <div className="wrap split">
        <div><span className="label">{t('Before close', 'قبل الإغلاق')}</span><h2 className="h-2" style={{ margin: '8px 0 20px' }}>{t('In Bunyan Build', 'في بنيان بيلد')}</h2>
          <Checklist items={[t('Files that have passed the Prepare and Qualify phases', 'ملفات اجتازت مرحلتي التجهيز والتأهيل'), t('Filter files by project size, asset type and city', 'تصفية الملفات حسب حجم المشروع ونوع الأصل والمدينة'), t('Planned: a deal room with permissions, versions and a question log', 'مخطط لها: غرفة صفقات بصلاحيات وإصدارات وسجل أسئلة'), t('Shariah review notes alongside the file', 'ملاحظات المراجعة الشرعية مع الملف')]} /></div>
        <div><span className="label">{t('After close', 'بعد الإغلاق')}</span><h2 className="h-2" style={{ margin: '8px 0 20px' }}>{t('In the Bunyan app', 'في تطبيق بنيان')}</h2>
          <Checklist items={[t('An investor view under your institution\'s name, run under your offering documents', 'واجهة مستثمرين تحمل اسم مؤسستك، تُدار وفق مستندات طرحك'), t('Inspector evidence and signatures for every milestone', 'أدلة المعاين وتوقيعاته لكل مرحلة'), t('Release sign-offs documented on a tamper-proof record', 'توثيق اعتمادات الصرف في سجل لا يمكن تعديله'), t('One record shared with investors, under your offering documents', 'سجل واحد يُشارك مع المستثمرين وفق مستندات طرحك')]} /></div>
      </div>
    </section>
    <section className="sec band-sand">
      <div className="wrap">
        <div className="sec-head"><span className="label">{t('Roles stay where they belong', 'كل جهة في دورها')}</span><h2 className="h-1">{t('You offer, market, arrange and take subscriptions. Bunyan provides the technology.', 'تتولّون الطرح والتسويق والترتيب والاشتراك، ويوفّر بنيان البنية التقنية.')}</h2></div>
        <p className="lead" style={{ maxWidth: 720 }}>{t('Offerings are made through the licensed institution’s own channels. Investor suitability, offering documents and terms remain with the institution.', 'تُقدَّم الطروحات عبر قنوات المؤسسة المرخّصة. وتبقى ملاءمة المستثمر ومستندات الطرح وشروطه لدى المؤسسة.')}</p>
      </div>
    </section>
    <FormBand url={APPLICATIONS.institution} cta={t('Apply for Partnership', 'قدّم طلب الشراكة')} title={t('Partner with Bunyan', 'الشراكة مع بنيان')} lead={t('Tell us about your institution and mandate. We reply within three working days.', 'أخبرنا عن مؤسستك ومجال اهتمامها، وسنرد خلال ثلاثة أيام عمل.')} />
  </main>;
}

function Brokers() {
  const t = useT();
  return <main>
    <PageHead label={t('Broker programme', 'برنامج الوسطاء')} title={t('Introduce projects that are ready to be built.', 'عرّف بمشاريع جاهزة للبناء.')} lead={t('Licensed real estate brokers can refer developers and land owners to Bunyan Build and follow each referral through the track.', 'يستطيع الوسطاء العقاريون المرخّصون إحالة المطوّرين وملّاك الأراضي إلى بنيان بيلد ومتابعة كل إحالة عبر المسار.')} />
    <div className="wrap"><div className="parapet"></div></div>
    <section className="sec">
      <div className="wrap split">
        <div className="sec-head"><h2 className="h-1">{t('How the programme works', 'كيف يعمل البرنامج')}</h2></div>
        <Checklist items={[t('Register with your REGA FAL licence number.', 'سجّل برقم رخصة فال من الهيئة العامة للعقار.'), t('Refer a developer or land owner with a mid-sized real estate development project across Saudi Arabia.', 'أحِل مطوّرًا أو مالك أرض لديه مشروع تطوير عقاري متوسط الحجم في المملكة.'), t('See which stage the referral has reached.', 'تابع المرحلة التي وصلت إليها الإحالة.'), t('Referral terms are agreed in writing before the first referral.', 'تُتّفق شروط الإحالة كتابيًا قبل أول إحالة.')]} />
      </div>
    </section>
    <section className="band-sand" style={{ paddingBlock: 32 }}>
      <div className="wrap"><p className="small" style={{ maxWidth: 760 }}>{t('Brokers refer developers to Bunyan Build. Brokers do not market or arrange real estate contribution certificates to investors; that is done by CMA-licensed institutions.', 'يحيل الوسطاء المطوّرين إلى بنيان بيلد، ولا يسوّقون شهادات المساهمة العقارية للمستثمرين ولا يرتّبونها؛ إذ تتولّى ذلك مؤسسات مرخّصة من هيئة السوق المالية.')}</p></div>
    </section>
    <FormBand url={APPLICATIONS.broker} cta={t('Join the Broker Programme', 'انضم لبرنامج الوسطاء')} title={t('Join the broker programme', 'الانضمام إلى برنامج الوسطاء')} lead={t('We verify your FAL licence before activating your account.', 'نتحقق من رخصة فال قبل تفعيل حسابك.')} />
  </main>;
}

function About() {
  const t = useT(); const h = useHref();
  return <main>
    <PageHead label={t('About Bunyan', 'عن بنيان')} title={t('From plan to offering.', 'من المخطط إلى الطرح.')} lead={t('Bunyan is a Saudi technology platform for preparing Real Estate Contribution projects. Developers prepare their project files on Bunyan and share them with the licensed institutions they choose. The institution decides on the offering and makes it.', 'بنيان منصة تقنية سعودية لتجهيز مشاريع المساهمات العقارية. يجهّز المطوّرون ملفات مشاريعهم على بنيان ويشاركونها مع المؤسسات المرخّصة التي يختارونها، وتتولّى المؤسسة قرار الطرح والطرح نفسه.')} />
    <div className="wrap"><div className="parapet lg"></div></div>
    <section className="sec" style={{ paddingTop: 40 }}>
      <div className="wrap split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <span className="label">{t('Within existing law', 'ضمن الأنظمة القائمة')}</span>
          <h2 className="h-1">{t('Built on the real estate contributions framework', 'قائم على إطار المساهمات العقارية')}</h2>
          <p className="lead">{t('Bunyan does not create a new kind of investment. It runs the technology for real estate contributions as they already exist under the rules of the Real Estate General Authority (REGA) and the Capital Market Authority (CMA).', 'لا يبتكر بنيان نوعًا جديدًا من الاستثمار، بل يشغّل التقنية للمساهمات العقارية كما هي قائمة وفق أنظمة الهيئة العامة للعقار وهيئة السوق المالية.')}</p>
        </div>
        <div className="card" style={{ padding: 4 }}>
          {[['REGA', 'الهيئة العامة للعقار', 'Real estate contributions rules.', 'أنظمة المساهمات العقارية.'], ['CMA', 'هيئة السوق المالية', 'Offering, marketing and arranging of real estate contribution certificates by licensed institutions.', 'طرح شهادات المساهمة العقارية وتسويقها وترتيبها عبر مؤسسات مرخّصة.']].map(([en, ar, dEn, dAr]) => <div key={en} style={{ display: 'grid', gridTemplateColumns: '72px minmax(0,1fr)', gap: 16, padding: 20, borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
            <div style={{ height: 56, background: 'var(--sand-50)', borderRadius: 'var(--radius-sm)', display: 'grid', placeItems: 'center', fontWeight: 600, color: 'var(--bronze-700)' }}>{en}</div>
            <div><b style={{ display: 'block' }}>{t(en === 'REGA' ? 'Real Estate General Authority' : 'Capital Market Authority', ar)}</b><span className="small muted">{t(dEn, dAr)}</span></div>
          </div>)}
        </div>
      </div>
    </section>
    <section className="sec band-card">
      <div className="wrap split">
        <div className="sec-head"><span className="label">{t('How we work', 'كيف نعمل')}</span><h2 className="h-1">{t('Every release follows a documented sign-off', 'كل صرف يسبقه اعتماد موثّق')}</h2></div>
        <Checklist items={[t('Developers prepare a complete readiness file before any institution sees it.', 'يجهّز المطوّر ملف جاهزية مكتملًا قبل أن تطّلع عليه أي مؤسسة.'), t('A CMA-licensed institution decides whether to offer the project, and makes the offer.', 'تقرّر مؤسسة مرخّصة من هيئة السوق المالية طرح المشروع، وتتولّى الطرح.'), t('Independent inspectors and a Shariah advisor approve each floor.', 'يعتمد معاينون مستقلون ومستشار شرعي كل طابق.'), t('Amounts are released from the escrow account after sign-off under the offering terms, and every sign-off is kept on a record that cannot be edited.', 'يُصرف من حساب الضمان بعد الاعتماد وفق شروط الطرح، ويُحفظ كل اعتماد في سجل لا يمكن تعديله.')]} />
      </div>
    </section>
    <section className="sec">
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <h2 className="h-2">{t('Contact', 'تواصل معنا')}</h2>
        <a className="h-2" href="mailto:info@bunyan.capital" style={{ fontFamily: 'Sora', direction: 'ltr' }}>info@bunyan.capital</a>
      </div>
    </section>
  </main>;
}

function Privacy() {
  const t = useT();
  const secs = [
    [t('Who we are', 'من نحن'), t('Bunyan operates bunyan.capital and is the controller of personal data collected through this website. Contact: rand@bunyan.capital.', 'يشغّل بنيان موقع bunyan.capital، وهو جهة التحكم في البيانات الشخصية التي تُجمع عبره. للتواصل: rand@bunyan.capital.')],
    [t('What we collect', 'ما نجمعه'), t('Details you enter when you register interest or request institution access: name, contact details, preferences, institution, job title and licence number. We also keep the time and version of your consent, and a one-way digest of your IP address to limit repeated submissions.', 'البيانات التي تدخلها عند تسجيل الاهتمام أو طلب وصول المؤسسات: الاسم وبيانات التواصل والتفضيلات واسم المؤسسة والمسمى الوظيفي ورقم الترخيص. ونحتفظ أيضًا بوقت موافقتك وإصدارها، وببصمة مشفّرة باتجاه واحد لعنوان الإنترنت للحد من الطلبات المتكررة.')],
    [t('Institution accounts', 'حسابات المؤسسات'), t('If you create an account, our hosting provider’s sign-in service stores your email, the details you entered and a hashed form of your password. Bunyan cannot read your password. The service emails you to confirm your address or reset your password.', 'عند إنشاء حساب، تحفظ خدمة تسجيل الدخول لدى مزوّد الاستضافة بريدك والبيانات التي أدخلتها وصيغة مشفّرة من كلمة المرور. ولا يستطيع بنيان الاطّلاع على كلمة مرورك. وترسل الخدمة رسائل لتأكيد بريدك أو إعادة تعيين كلمة المرور.')],
    [t('Why we use it', 'لماذا نستخدمها'), t('To respond to your request, check licences, and manage institution access. We process this data on the basis of your consent, and we do not sell it.', 'للرد على طلبك والتحقق من التراخيص وإدارة وصول المؤسسات. ونعالج هذه البيانات بناءً على موافقتك، ولا نبيعها.')],
    [t('Where it is stored', 'أين تُحفظ'), t('The website and its data are hosted by Netlify on servers outside the Kingdom of Saudi Arabia, including in the United States.', 'يُستضاف الموقع وبياناته لدى Netlify على خوادم خارج المملكة العربية السعودية، بما في ذلك الولايات المتحدة.')],
    [t('Application forms', 'نماذج الطلبات'), t('The developer, broker and partnership applications open on a separate page and store your answers in a separate database. Each form asks for its own consent.', 'تُفتح طلبات المطوّرين والوسطاء والشراكة في صفحة مستقلة وتُحفظ إجاباتها في قاعدة بيانات منفصلة، ويطلب كل نموذج موافقة خاصة به.')],
    [t('Cookies and browser storage', 'ملفات الارتباط والتخزين في المتصفح'), t('We use cookies and browser storage only to keep you signed in, remember your language, and run the product demo. We do not use advertising or tracking cookies.', 'نستخدم ملفات الارتباط والتخزين في المتصفح فقط لإبقاء دخولك نشطًا وتذكّر لغتك وتشغيل النموذج التوضيحي. ولا نستخدم ملفات ارتباط للإعلان أو التتبع.')],
    [t('Your rights', 'حقوقك'), t('Under the Personal Data Protection Law you may request access, correction or deletion, and withdraw consent at any time by writing to rand@bunyan.capital.', 'وفق نظام حماية البيانات الشخصية يحق لك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، وسحب موافقتك في أي وقت بالكتابة إلى rand@bunyan.capital.')],
  ];
  return <main>
    <PageHead label={t('Privacy notice', 'إشعار الخصوصية')} title={t('How Bunyan handles personal data', 'كيف يتعامل بنيان مع البيانات الشخصية')} lead={t('Last updated 1 January 2027. Version privacy-2027-01.', 'آخر تحديث: ١ يناير ٢٠٢٧. الإصدار privacy-2027-01.')} />
    <section className="wrap" style={{ paddingBottom: 72 }}>
      <div className="list" style={{ maxWidth: 820 }}>{secs.map(([h, p], i) => <div key={i} style={{ gridTemplateColumns: '1fr', gap: 6, paddingBlock: 20 }}><h2 className="h-3">{h}</h2><p className="muted">{p}</p></div>)}</div>
    </section>
  </main>;
}
Object.assign(window, { Institutions, Brokers, About, Privacy, PageHead });

function ApplicationPage({type}) {
  const t = useT();
  const cta = type === 'broker' ? t('Join the Broker Programme', 'انضم لبرنامج الوسطاء') : t('Apply for Partnership', 'قدّم طلب الشراكة');
  return <main><FormBand url={APPLICATIONS[type]} title={cta} cta={cta} /></main>;
}
