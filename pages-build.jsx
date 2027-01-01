const PHASES = [
  { en: 'Prepare', ar: 'التجهيز', stages: [['Company profile', 'ملف الشركة', 'Registration, ownership, team and past projects.', 'السجل والملكية والفريق والمشاريع السابقة.'], ['Land and title', 'الأرض والصك', 'Title deed or lease, survey and zoning.', 'الصك أو عقد الإيجار والرفع المساحي والتصنيف.'], ['Permits and approvals', 'التراخيص والموافقات', 'Building permit, Balady and utility approvals.', 'رخصة البناء وبلدي وموافقات الخدمات.'], ['Design and cost plan', 'التصاميم وخطة التكاليف', 'Drawings, bill of quantities and contractor.', 'المخططات وجدول الكميات والمقاول.']] },
  { en: 'Qualify', ar: 'التأهيل', stages: [['Feasibility study', 'دراسة الجدوى', 'Market, sales or lease plan, cash flow.', 'السوق وخطة البيع أو التأجير والتدفقات النقدية.'], ['Independent valuation', 'التقييم المستقل', 'Valuation by an accredited valuer.', 'تقييم من مقيّم معتمد.'], ['Readiness score (planned)', 'درجة الجاهزية (مخطط لها)', 'Gaps listed with what to fix before review.', 'قائمة بالنواقص وما يلزم إصلاحه قبل المراجعة.']] },
  { en: 'Review', ar: 'المراجعة', stages: [['Data room (planned)', 'غرفة البيانات (مخطط لها)', 'One controlled file shared with selected partners.', 'ملف واحد مضبوط يُشارك مع شركاء مختارين.'], ['Share the file with institutions', 'مشاركة الملف مع المؤسسات', 'Share the file with the licensed institutions you choose.', 'شارك الملف مع المؤسسات المرخّصة التي تختارها.'], ['Institutional and Shariah review', 'المراجعة المؤسسية والشرعية', 'Questions and answers on the record, in one place.', 'الأسئلة والإجابات موثّقة في مكان واحد.']] },
  { en: 'Execute', ar: 'التنفيذ', stages: [['Terms and close', 'الشروط والإغلاق', 'Term sheet, documents and milestone schedule agreed.', 'الاتفاق على ورقة الشروط والمستندات وجدول المراحل.']] },
];

function Track() {
  const t = useT(); const [sel, setSel] = React.useState(null); let n = 0;
  return <div>
    <div className="track">
      {PHASES.map((ph, pi) => <div key={pi} className="track-col" style={{ '--step': pi }}>
        <div className="track-head"><span className="label" style={{ color: 'var(--sand-700)' }}>{t('Phase', 'المرحلة')} {t(String(pi + 1), arNum(pi + 1))}</span><h3 className="h-3">{t(ph.en, ph.ar)}</h3></div>
        <div className="track-floors">
          {ph.stages.map((s) => { n++; const id = n; return <button key={id} className={'floor ' + (sel === id ? 'current' : pi === 3 ? 'released' : 'verified')} onClick={() => setSel(sel === id ? null : id)} style={{ gridTemplateColumns: '32px minmax(0,1fr)' }}>
            <span className="fl-n">{String(id).padStart(2, '0')}</span>
            <span><span className="fl-t" style={{ display: 'block' }}>{t(s[0], s[1])}</span>{sel === id && <span className="fl-s" style={{ display: 'block', marginTop: 4, fontSize: 13 }}>{t(s[2], s[3])}</span>}</span>
          </button>; })}
        </div>
        <div className="pedestal"></div>
      </div>)}
    </div>
    <div className="plinth" style={{ height: 8 }}></div>
    <p className="small muted" style={{ marginTop: 12 }}>{t('Select a stage to see what it covers.', 'اختر مرحلة لترى ما تشمله.')}</p>
  </div>;
}

function Build() {
  const h=useHref();
  const t = useT();
  return <main>
    <section className="band-ink">
      <div className="wrap split" style={{ paddingBlock: '48px 0', alignItems: 'end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 48 }}>
          <span className="label">{t('Bunyan Build', 'بنيان بيلد')}</span>
          <h1 className="h-display">{t('Get your project ready for an offering', 'جهّز مشروعك للطرح')}</h1>
          <p className="lead">{t('Bunyan Build prepares your project file to Real Estate Contributions requirements and lets you share it with the licensed institutions you choose. After close, construction stages are documented on a record the institution can see.', 'بنيان بيلد يجهّز ملف مشروعك وفق متطلبات المساهمات العقارية، ويتيح لك مشاركته مع المؤسسات المرخّصة التي تختارها. وبعد الإغلاق، تُوثَّق مراحل البناء في سجل تطّلع عليه المؤسسة.')}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><PrepareBtn cls="btn btn-accent btn-lg" /><a className="btn btn-secondary btn-lg" href={h('sign-in/developer')}>{t('Developer Sign In','تسجيل دخول المطوّرين')}</a></div>
        </div>
        <NajdiMotif stroke="var(--sand-500)" wall="var(--ink-700)" tower="var(--ink-900)" accent="var(--sand-500)" style={{ maxWidth: 640, marginInline: 'auto' }} />
      </div>
      <div className="parapet lg paper"></div>
    </section>

    <section className="sec">
      <div className="wrap">
        <div className="sec-head"><span className="label">{t('What you get', 'ما ستحصل عليه')}</span><h2 className="h-1">{t('One complete file for institutional review', 'ملف واحد مكتمل للمراجعة المؤسسية')}</h2></div>
        <div className="split">
          <div><h3 className="h-3" style={{ marginBottom: 16 }}>{t('Developers', 'المطورون')}</h3>
            <Checklist items={[t('A guided checklist that tells you which document is needed and why.', 'قائمة إرشادية توضّح المستندات المطلوبة وسبب طلبها.'), t('Planned: a readiness score with the gaps to close before review.', 'مخطط لها: درجة جاهزية توضّح النواقص قبل المراجعة.'), t('Planned: one data room shared with the institutions you choose.', 'مخطط لها: غرفة بيانات واحدة تشاركها مع المؤسسات التي تختارها.'), t('Clear status at every stage, with the next step named.', 'حالة واضحة لكل مرحلة مع تحديد الخطوة التالية.')]} /></div>
          <div><h3 className="h-3" style={{ marginBottom: 16 }}>{t('Licensed institutions', 'المؤسسات المرخصة')}</h3>
            <Checklist items={[t('Prepared files in one structure, easy to compare.', 'ملفات مجهّزة بهيكل واحد وسهلة المقارنة.'), t('Valuation and permits checked before you open the file.', 'التقييم والتراخيص متحقَّق منها قبل أن تفتح الملف.'), t('Questions, answers and Shariah notes in one place.', 'الأسئلة والأجوبة والملاحظات الشرعية في مكان واحد.'), t('Floor-by-floor approvals after close.', 'اعتمادات طابق بطابق بعد الإغلاق.')]} /></div>
        </div>
      </div>
    </section>

    <section className="sec band-card">
      <div className="wrap">
        <div className="sec-head"><span className="label">{t('The track', 'المسار')}</span><h2 className="h-1">{t('11 stages in 4 phases', '١١ مرحلة في ٤ أقسام')}</h2><p className="lead">{t('Each phase sits on the one before it. Institutions see the file only after Prepare and Qualify are complete.', 'يُبنى كل قسم على ما قبله، ولا تطّلع المؤسسات على الملف إلا بعد اكتمال التجهيز والتأهيل.')}</p></div>
        <Track />
      </div>
    </section>

    <section className="sec">
      <div className="wrap split">
        <div className="sec-head"><span className="label">{t('Readiness score (planned)', 'درجة الجاهزية (مخطط لها)')}</span><h2 className="h-1">{t('Know where your project stands before an institution does', 'اعرف جاهزية مشروعك قبل أن تطّلع عليه المؤسسة')}</h2><p className="lead">{t('This feature is in development. The score will be built from six areas, with each missing requirement listed and what to do next.', 'هذه الميزة قيد التطوير. ستُبنى الدرجة على ستة محاور، وسيُذكر كل متطلب ناقص مع الخطوة المطلوبة.')}</p></div>
        <div className="card" style={{ padding: 20 }}><ReadinessBars score={74} /><p className="demo-note">{t('Example score with fictional data.', 'درجة توضيحية ببيانات غير حقيقية.')}</p></div>
      </div>
    </section>

    <section className="sec band-sand">
      <div className="wrap split">
        <div className="sec-head"><span className="label">{t('After close', 'بعد الإغلاق')}</span><h2 className="h-1">{t('After close: each release is tied to a floor\'s sign-off', 'بعد الإغلاق: الصرف مرتبط باعتماد كل طابق')}</h2>
          <p className="lead">{t('Each floor needs an inspector report, a Shariah approval and a financial approval before its amount is released. Release is made from the escrow account under the offering terms.', 'كل طابق يحتاج تقرير معاين واعتماد شرعي واعتماد مالي قبل صرف مبلغه، ويتم الصرف من حساب الضمان وفق شروط الطرح.')}</p></div>
        <div className="card" style={{ padding: 20 }}><FloorLedger p={PROJECTS[0]} openFirst /><DemoNote /></div>
      </div>
    </section>

    <section className="sec">
      <div className="wrap split">
        <div className="sec-head"><span className="label">{t('Who it is for', 'لمن بنيان بيلد')}</span><h2 className="h-1">{t('Mid-sized real estate development projects across Saudi Arabia', 'مشاريع تطوير عقاري متوسطة الحجم في المملكة')}</h2></div>
        <Checklist items={[t('Developers with a title deed or long-term lease', 'مطورون لديهم صك أو عقد إيجار طويل الأجل'), t('Residential, office, hospitality and mixed-use projects', 'مشاريع سكنية ومكتبية وفندقية ومتعددة الاستخدام'), t('Projects with design and permits under way', 'مشاريع بدأت تصاميمها وتراخيصها'), t('Institutions licensed by the Capital Market Authority', 'مؤسسات مرخصة من هيئة السوق المالية')]} />
      </div>
    </section>

    <RegSection />

    <section className="band-ink">
      <div className="parapet lg paper" style={{ transform: 'scaleY(-1)' }}></div>
      <div className="wrap" style={{ paddingBlock: 56, display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
        <h2 className="h-1">{t('Apply with your project', 'قدّم مشروعك')}</h2>
        <p className="lead" style={{ maxWidth: 620 }}>{t('The application has about 80 questions and opens in a new tab. Our team reviews it and contacts you by email.', 'يتضمن الطلب نحو ٨٠ سؤالًا ويفتح في نافذة جديدة. يراجعه فريقنا ويتواصل معك عبر البريد.')}</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><PrepareBtn cls="btn btn-accent btn-lg" /></div>
        <a href="mailto:info@bunyan.capital" dir="ltr" style={{ color: 'var(--sand-500)' }}>info@bunyan.capital</a>
      </div>
    </section>
  </main>;
}
Object.assign(window, { Build, PHASES });
