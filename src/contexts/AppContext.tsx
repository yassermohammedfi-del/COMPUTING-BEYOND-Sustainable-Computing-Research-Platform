import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Language = 'ar' | 'en';
export type Theme = 'dark' | 'light';
export type ChapterId = 'evolution' | 'energy' | 'demand' | 'servers' | 'accelerators';
export type GreenTabId = 'initiative' | 'twin' | 'dashboard' | 'challenge';
export type PageId =
  | 'home'
  | ChapterId
  | 'green'
  | 'report'
  | 'references'
  | 'admin';

export interface BilingualString {
  ar: string;
  en: string;
}

export interface TeamMemberConfig {
  id: string;
  numberLabel: string;
  catalogCode: string;
  nameAr: string;
  nameEn: string;
  chapterId: ChapterId;
  roleTitle: BilingualString;
  workSummary: BilingualString;
  sealVariant: 1 | 2 | 3 | 4 | 5;
}

export interface ChapterOverride {
  title: BilingualString;
  subtitle: BilingualString;
  deliverables: BilingualString;
  visible: boolean;
}

export interface CustomSectionItem {
  id: string;
  title: BilingualString;
  subtitle: BilingualString;
  body: BilingualString;
  imageUrl?: string;
  imageCaption?: BilingualString;
  referenceLabel?: string;
  referenceUrl?: string;
  visible: boolean;
  placement: 'home' | 'green';
}

export interface SiteCmsConfig {
  projectCode: string;
  projectTitleAr: string;
  projectTitleEn: string;
  teamNameAr: string;
  teamNameEn: string;
  schoolNameAr: string;
  schoolNameEn: string;
  institutionLineAr: string;
  institutionLineEn: string;
  heroTitleAr: string;
  heroTitleEn: string;
  heroSummaryAr: string;
  heroSummaryEn: string;
  researchQuestionAr: string;
  researchQuestionEn: string;
  executiveAbstractAr: string;
  executiveAbstractEn: string;
  supervisorNoteAr: string;
  supervisorNoteEn: string;
  greenInitiativeTitleAr: string;
  greenInitiativeTitleEn: string;
  greenObjectivesAr: string;
  greenObjectivesEn: string;
  greenMethodologyAr: string;
  greenMethodologyEn: string;
  greenRecommendationsAr: string;
  greenRecommendationsEn: string;
  referenceAccessDate: string;
  showGreenCompute: boolean;
  showTeamSection: boolean;
  showLabSection: boolean;
  showBaselineTable: boolean;
  deletedChapters: ChapterId[];
  chapterOrder: ChapterId[];
  imageOverrides: Record<string, string>;
  customSections: CustomSectionItem[];
  members: TeamMemberConfig[];
  chapters: Record<ChapterId, ChapterOverride>;
}

const STORAGE_KEY = 'computing_beyond_cms_v3';

export const DEFAULT_SITE_CONFIG: SiteCmsConfig = {
  projectCode: 'COMPUTING & BEYOND',
  projectTitleAr: 'الحوسبة وما وراء التطور',
  projectTitleEn: 'COMPUTING & BEYOND',
  teamNameAr: 'فريق نَواة البحثي',
  teamNameEn: 'NAWAA Research',
  schoolNameAr: 'المدرسة الثانوية',
  schoolNameEn: 'Secondary School',
  institutionLineAr: 'الصف الثاني الثانوي 2026–2027 · مشروع علوم الحاسب والذكاء الاصطناعي (المشروع الأول)',
  institutionLineEn: 'Second Secondary (Grade 11) 2026–2027 · Computer Science & AI Project 1',
  heroTitleAr: 'قانون مور: بين كفاءة المعالجات والطلب المتزايد على الحوسبة',
  heroTitleEn: "Moore's Law: Computing Power vs. Energy Efficiency",
  heroSummaryAr:
    'دراسة علمية منهجية توثق تطور المعالجات منذ الصمامات المفرغة حتى مسرعات الذكاء الاصطناعي، وتحلل الحدود الفيزيائية لتصغير الترانزستورات أمام النمو المتسارع لاستهلاك الكهرباء في مراكز البيانات، مع مبادرة عملية للحوسبة الخضراء وتوأم رقمي لمركز البيانات.',
  heroSummaryEn:
    'An academic research monograph tracing processor architectures from vacuum tubes to AI accelerators, examining physical silicon limits alongside rising global data center electricity demand, paired with the GREEN COMPUTE school initiative and a Data Center Digital Twin.',
  researchQuestionAr: 'هل لا يزال قانون مور كافيًا لتعويض الانفجار العالمي في استهلاك الطاقة؟',
  researchQuestionEn: 'Can silicon efficiency still offset the global surge in computing electricity demand?',
  executiveAbstractAr:
    'في عام 1965 صاغ غوردون مور ملاحظته التاريخية بأن عدد المكونات على الدائرة المتكاملة يتضاعف دوريًا، قبل تنقيحها عام 1975 إلى التضاعف كل نحو 24 شهرًا. وعلى مدى ثلاثة عقود، دعم تحجيم دينارد (Dennard Scaling, 1974) هذا المسار عبر خفض الجهد الكهربائي مع تصغير الأبعاد، فبقيت كثافة الطاقة شبه ثابتة. غير أن تعثر خفض الجهد نحو عام 2005 وظهور التسرب الكهربائي والسيليكون المظلم غيّرا المعادلة: ارتفعت كفاءة الخوادم بأكثر من 10 أضعاف منذ 2010، لكن توسع السحابة والذكاء الاصطناعي رفع استهلاك مراكز البيانات عالميًا إلى نحو 415 تيراواط ساعة في 2024.',
  executiveAbstractEn:
    'In 1965 Gordon Moore observed component counts doubling on integrated circuits, revising the cadence in 1975 to roughly every 24 months. For three decades, Dennard Scaling (1974) preserved constant power density as feature sizes shrank. After voltage scaling stalled around 2005 due to leakage and thermal density, server efficiency still rose >10× since 2010—yet surging cloud and AI adoption pushed global data center electricity to ~415 TWh in 2024.',
  supervisorNoteAr: 'مُقدَّم إلى الإدارة المدرسية ولجنة تقييم مشروعات علوم الحاسب والذكاء الاصطناعي',
  supervisorNoteEn: 'Prepared for School Administration & CS/AI Academic Evaluation Committee',
  greenInitiativeTitleAr: 'GREEN COMPUTE — مبادرة الحوسبة الخضراء المدرسية',
  greenInitiativeTitleEn: 'GREEN COMPUTE — Sustainable Computing Initiative',
  greenObjectivesAr:
    'تهدف مبادرة GREEN COMPUTE إلى تحويل نتائج البحث العلمي حول قانون مور وكفاءة الطاقة إلى تطبيق عملي داخل المدرسة عبر: (1) تقدير البصمة الكهربائية لأجهزة ومعامل الحاسب بمعادلات شفافة، (2) نمذجة التوأم الرقمي لمركز البيانات لفهم أثر الاستخدام والتبريد PUE، و(3) نشر سلوكيات ترشيد الطاقة الموثقة بين الطلاب.',
  greenObjectivesEn:
    'The GREEN COMPUTE Initiative translates our Moore’s Law & energy efficiency research into actionable school practice by: (1) estimating lab equipment electricity via transparent equations, (2) modeling a Data Center Digital Twin to analyze utilization and PUE cooling overhead, and (3) engaging students in measurable energy conservation habits.',
  greenMethodologyAr:
    'تُحسب الطاقة الكهربائية اليومية والسنوية في أداة التدقيق وفق العلاقة الفيزيائية القياسية E(kWh) = (N × P_avg × H_day × D_year) / 1000، وتُميَّز كافة القيم بوضوح بوصفها تقديرات نموذجية ما لم تُؤخذ قراءات فعلية بجهاز قياس القدرة (Wattmeter). أما نموذج التوأم الرقمي فيستند إلى منحنيات الحمل الخامل-إلى-الذروي المرجعية في معيار SPECpower_ssj2008 وتعريف معامل كفاءة الطاقة PUE = Total_Facility_Power / IT_Power.',
  greenMethodologyEn:
    'Lab energy audits follow the standard physical equation E(kWh) = (N × P_avg × H_day × D_year) / 1000, explicitly labeled as engineering estimates unless wattmeter-logged. The Digital Twin models idle-to-peak server power curves calibrated to SPECpower_ssj2008 proportionality alongside PUE = Total_Facility_Power / IT_Power.',
  greenRecommendationsAr:
    '1. تفعيل سياسات السكون التلقائي للشاشات والحواسيب في معامل المدرسة بعد 10 دقائق من عدم الاستخدام.\n2. فصل مشغلات الطاقة والشواحن غير المستخدمة في نهاية اليوم الدراسي لتجنب الاستهلاك الشبحي.\n3. عند تحديث الأجهزة أو الخوادم المدرسية، اعتماد معالجات عالية الكفاءة لكل واط بدل الاعتماد على الترددات المرتفعة.\n4. توثيق استهلاك المعامل مستقبلاً بمقياس طاقة فعلي (Wattmeter) قبل مقارنة الوفر المالي المتحقق فعليًا.',
  greenRecommendationsEn:
    '1. Enforce 10-minute automatic display and system sleep policies across school computer labs.\n2. Power down unused lab power strips at day end to eliminate overnight standby phantom load.\n3. Prioritize performance-per-watt efficiency tiers when upgrading school workstations or local servers.\n4. Log future baseline wattmeter readings before claiming verified school utility savings.',
  referenceAccessDate: '2026-12-07',
  showGreenCompute: true,
  showTeamSection: true,
  showLabSection: true,
  showBaselineTable: true,
  deletedChapters: [],
  chapterOrder: ['evolution', 'energy', 'demand', 'servers', 'accelerators'],
  imageOverrides: {},
  customSections: [],
  members: [
    {
      id: 'member-01',
      numberLabel: '01',
      catalogCode: 'NW-01',
      nameAr: 'ياسر محمد',
      nameEn: 'Yasser Mohamed',
      chapterId: 'evolution',
      roleTitle: {
        ar: 'المحور 01: تطور المعالجات والطاقة لكل عملية',
        en: 'Chapter 01: Processor Evolution & Energy per Op',
      },
      workSummary: {
        ar: 'إعداد الخط الزمني الهندسي للحوسبة عبر خمس حقب (من ENIAC بالصمامات المفرغة حتى شرائح 3nm)، وحساب ومقارنة الطاقة المستهلكة لكل عملية حسابية.',
        en: 'Authored the five-era processor timeline (from ENIAC vacuum tubes to 3nm silicon) and computed energy-per-operation comparisons.',
      },
      sealVariant: 1,
    },
    {
      id: 'member-02',
      numberLabel: '02',
      catalogCode: 'NW-02',
      nameAr: 'عبدالله راسم',
      nameEn: 'Abdullah Rasem',
      chapterId: 'energy',
      roleTitle: {
        ar: 'المحور 02: الحدود الفيزيائية ومنحنى الترانزستورات',
        en: 'Chapter 02: Physical Limits & Transistor Scaling',
      },
      workSummary: {
        ar: 'تحليل ظواهر التسرب الكهربائي، الكثافة الحرارية، توقف تحجيم دينارد، والسيليكون المظلم، مع بناء الرسوم البيانية لنمو الترانزستورات (1971–2023) ومحاكاة القدرة الديناميكية.',
        en: 'Analyzed subthreshold leakage, thermal density, Dennard breakdown, and Dark Silicon, building the 1971–2023 transistor chart and power simulator.',
      },
      sealVariant: 2,
    },
    {
      id: 'member-03',
      numberLabel: '03',
      catalogCode: 'NW-03',
      nameAr: 'إياد شادي',
      nameEn: 'Eyad Shady',
      chapterId: 'demand',
      roleTitle: {
        ar: 'المحور 03: الطلب الرقمي ومراكز البيانات والاستبيان',
        en: 'Chapter 03: Digital Demand, Data Centers & Survey',
      },
      workSummary: {
        ar: 'دراسة نمو الخدمات الرقمية (2010–2025) وتقارير IEA وLBNL لاستهلاك الكهرباء، وإعداد وتحليل الاستبيان الميداني المرتبط بقاعدة بيانات Cloud SQL.',
        en: 'Compiled 2010–2025 digital adoption metrics from IEA and LBNL reports alongside the Cloud SQL field survey analysis.',
      },
      sealVariant: 3,
    },
    {
      id: 'member-04',
      numberLabel: '04',
      catalogCode: 'NW-04',
      nameAr: 'مصطفى أسامة',
      nameEn: 'Mostafa Osama',
      chapterId: 'servers',
      roleTitle: {
        ar: 'المحور 04: المقارنة الكمية والنوعية للخوادم',
        en: 'Chapter 04: Quantitative & Qualitative Server Study',
      },
      workSummary: {
        ar: 'إجراء المقارنة الموثقة وفق معيار SPECpower_ssj2008 بين خادم Dell PowerEdge R610 (2010) وPowerEdge R7615 الحديث، وحساب كفاءة الأداء لكل واط.',
        en: 'Conducted the verified SPECpower_ssj2008 comparison between Dell PowerEdge R610 (2010) and PowerEdge R7615, calculating ops-per-watt gains.',
      },
      sealVariant: 4,
    },
    {
      id: 'member-05',
      numberLabel: '05',
      catalogCode: 'NW-05',
      nameAr: 'زياد',
      nameEn: 'Ziad',
      chapterId: 'accelerators',
      roleTitle: {
        ar: 'المحور 05: كفاءة وقيود مسرعات GPU و TPU',
        en: 'Chapter 05: GPU & TPU Efficiency Evaluation',
      },
      workSummary: {
        ar: 'إعداد التقرير المقارن بين المعالجات العامة ومسرعات NVIDIA H100 SXM5 وGoogle TPU v5p، وتحليل جدار الذاكرة وكثافة التبريد والقيود البرمجية.',
        en: 'Prepared the comparative technical report evaluating CPU vs. NVIDIA H100 SXM5 and Google TPU v5p, memory walls, and cooling constraints.',
      },
      sealVariant: 5,
    },
  ],
  chapters: {
    evolution: {
      title: {
        ar: 'تطور المعالجات من الصمامات المفرغة حتى اليوم',
        en: 'Processor Evolution: Vacuum Tubes to Modern Silicon',
      },
      subtitle: {
        ar: 'تاريخ تطور الحوسبة والطاقة المستهلكة لكل عملية حسابية',
        en: 'Processor evolution & energy per computation',
      },
      deliverables: {
        ar: 'خط زمني بصري عبر 5 حقب، مقارنة الحجم والأداء، وتحليل الطاقة لكل عملية حسابية.',
        en: 'Visual timeline across five eras, size/performance comparison, and energy-per-op analysis.',
      },
      visible: true,
    },
    energy: {
      title: {
        ar: 'الحدود الفيزيائية لقانون مور: التسرب والحرارة',
        en: "Physical Limits of Moore's Law: Leakage & Heat",
      },
      subtitle: {
        ar: 'القيود الفيزيائية ومنحنى نمو الترانزستورات',
        en: 'Physical limits, leakage, heat & transistor growth',
      },
      deliverables: {
        ar: 'تحليل التسرب الكهربائي وتوقف تحجيم دينارد، منحنى تضاعف الترانزستورات، ومعادلة القدرة.',
        en: 'Subthreshold leakage, end of Dennard scaling, transistor-count chart, and thermal model.',
      },
      visible: true,
    },
    demand: {
      title: {
        ar: 'انتشار الخدمات الرقمية واستهلاك مراكز البيانات',
        en: 'Digital Service Adoption & Data Center Energy',
      },
      subtitle: {
        ar: 'نمو الطلب الرقمي (2010–2025) والاستبيان الميداني',
        en: 'Digital adoption (2010–2025), survey & data centers',
      },
      deliverables: {
        ar: 'مقارنة 2010 و2025، تحليل تقارير IEA وLBNL، واستبيان بحثي محفوظ بقاعدة Cloud SQL.',
        en: '2010–2025 IEA/LBNL data center analysis alongside a live PostgreSQL field survey.',
      },
      visible: true,
    },
    servers: {
      title: {
        ar: 'مقارنة الخوادم وفق معيار SPECpower_ssj2008',
        en: 'Server Comparison: Dell R610 (2010) vs. R7615',
      },
      subtitle: {
        ar: 'مقارنة كمية ونوعية بين خادم 2010 وخادم حديث',
        en: 'Quantitative & qualitative 2010 vs. modern server study',
      },
      deliverables: {
        ar: 'جدول كمي ونوعي موثق من SPEC.org وحساب كفاءة الأداء لكل واط عبر أحمال التشغيل.',
        en: 'Verified SPEC.org tables and performance-per-watt analysis across server load levels.',
      },
      visible: true,
    },
    accelerators: {
      title: {
        ar: 'تقييم كفاءة الطاقة والتحديات في مسرعات GPU و TPU',
        en: 'GPU & TPU Efficiency, Limitations & Comparative Report',
      },
      subtitle: {
        ar: 'تقييم كفاءة الطاقة والقيود في GPU وTPU',
        en: 'GPU & TPU energy efficiency evaluation & report',
      },
      deliverables: {
        ar: 'تقرير مقارن بين NVIDIA H100 وGoogle TPU v5p مع تحليل جدار الذاكرة وكثافة التبريد.',
        en: 'Comparative report on NVIDIA H100 SXM5 vs. Google TPU v5p, memory wall, and cooling.',
      },
      visible: true,
    },
  },
};

function mergeConfig(raw: Partial<SiteCmsConfig> | null): SiteCmsConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_CONFIG;
  const members =
    Array.isArray(raw.members) && raw.members.length === 5
      ? raw.members.map((m, i) => ({
          ...DEFAULT_SITE_CONFIG.members[i],
          ...m,
          roleTitle: { ...DEFAULT_SITE_CONFIG.members[i].roleTitle, ...(m?.roleTitle || {}) },
          workSummary: { ...DEFAULT_SITE_CONFIG.members[i].workSummary, ...(m?.workSummary || {}) },
        }))
      : DEFAULT_SITE_CONFIG.members;

  const chapters: Record<ChapterId, ChapterOverride> = { ...DEFAULT_SITE_CONFIG.chapters };
  if (raw.chapters && typeof raw.chapters === 'object') {
    (['evolution', 'energy', 'demand', 'servers', 'accelerators'] as ChapterId[]).forEach((cid) => {
      const incoming = raw.chapters?.[cid];
      if (incoming) {
        chapters[cid] = {
          title: { ...DEFAULT_SITE_CONFIG.chapters[cid].title, ...(incoming.title || {}) },
          subtitle: { ...DEFAULT_SITE_CONFIG.chapters[cid].subtitle, ...(incoming.subtitle || {}) },
          deliverables: {
            ...DEFAULT_SITE_CONFIG.chapters[cid].deliverables,
            ...(incoming.deliverables || {}),
          },
          visible: typeof incoming.visible === 'boolean' ? incoming.visible : true,
        };
      }
    });
  }

  const validChapterSet = new Set<ChapterId>([
    'evolution',
    'energy',
    'demand',
    'servers',
    'accelerators',
  ]);
  const deletedChapters = Array.isArray(raw.deletedChapters)
    ? raw.deletedChapters.filter((c): c is ChapterId => validChapterSet.has(c))
    : [];

  const chapterOrder =
    Array.isArray(raw.chapterOrder) && raw.chapterOrder.length === 5
      ? raw.chapterOrder.filter((c): c is ChapterId => validChapterSet.has(c))
      : DEFAULT_SITE_CONFIG.chapterOrder;

  const customSections = Array.isArray(raw.customSections)
    ? raw.customSections.filter((s) => s && typeof s.id === 'string' && s.title)
    : [];

  const imageOverrides =
    raw.imageOverrides && typeof raw.imageOverrides === 'object' ? { ...raw.imageOverrides } : {};

  return {
    ...DEFAULT_SITE_CONFIG,
    ...raw,
    deletedChapters,
    chapterOrder: chapterOrder.length === 5 ? chapterOrder : DEFAULT_SITE_CONFIG.chapterOrder,
    customSections,
    imageOverrides,
    members,
    chapters,
  };
}

function loadSavedSiteConfig(): SiteCmsConfig {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('computing_beyond_cms_v2');
    if (!raw) return DEFAULT_SITE_CONFIG;
    return mergeConfig(JSON.parse(raw) as Partial<SiteCmsConfig>);
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function isValidClientImageSrc(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  if (/^https:\/\/[^\s<>"']+$/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
  return false;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  currentPage: PageId;
  greenTab: GreenTabId;
  setGreenTab: (tab: GreenTabId) => void;
  navigateTo: (page: PageId, subTab?: GreenTabId) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  siteConfig: SiteCmsConfig;
  updateSiteConfig: (updater: (prev: SiteCmsConfig) => SiteCmsConfig) => void;
  importSiteConfigJson: (jsonText: string) => { ok: boolean; error?: string };
  resetSiteConfig: () => void;
  publishSiteConfigToDb: (token: string, configOverride?: SiteCmsConfig) => Promise<{ ok: boolean; error?: string }>;
  resolveImage: (imageKey: string, fallbackUrl: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_PAGES: Set<PageId> = new Set([
  'home',
  'evolution',
  'energy',
  'demand',
  'servers',
  'accelerators',
  'green',
  'report',
  'references',
]);

function parseHashRoute(): { page: PageId; greenTab: GreenTabId } {
  const raw = window.location.hash.replace('#', '');
  if (raw === 'nawaa-control') return { page: 'admin', greenTab: 'initiative' };
  if (raw === 'green-twin') return { page: 'green', greenTab: 'twin' };
  if (raw === 'green-dashboard') return { page: 'green', greenTab: 'dashboard' };
  if (raw === 'green-challenge') return { page: 'green', greenTab: 'challenge' };
  if (raw === 'green' || raw === 'green-initiative') return { page: 'green', greenTab: 'initiative' };
  const page = VALID_PAGES.has(raw as PageId) ? (raw as PageId) : 'home';
  return { page, greenTab: 'initiative' };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parseHashRoute();
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<Theme>('light');
  const [currentPage, setCurrentPage] = useState<PageId>(initialRoute.page);
  const [greenTab, setGreenTab] = useState<GreenTabId>(initialRoute.greenTab);
  const [searchOpen, setSearchOpen] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteCmsConfig>(loadSavedSiteConfig);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [theme]);

  // Fetch published CMS overrides from Cloud SQL on startup
  useEffect(() => {
    let active = true;
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config && typeof data.config === 'object') {
          const merged = mergeConfig(data.config as Partial<SiteCmsConfig>);
          setSiteConfig(merged);
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota warning
          }
        }
      })
      .catch(() => {
        // Keep local cache silently if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setCurrentPage(parsed.page);
      if (parsed.page === 'green') {
        setGreenTab(parsed.greenTab);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId, subTab?: GreenTabId) => {
    setCurrentPage(page);
    if (page === 'green') {
      const nextTab = subTab || 'initiative';
      setGreenTab(nextTab);
      window.location.hash = nextTab === 'initiative' ? '#green' : `#green-${nextTab}`;
    } else if (page === 'admin') {
      window.location.hash = '#nawaa-control';
    } else {
      window.location.hash = page === 'home' ? '' : `#${page}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSearchOpen(false);
  }, []);

  const updateSiteConfig = useCallback((updater: (prev: SiteCmsConfig) => SiteCmsConfig) => {
    setSiteConfig((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const importSiteConfigJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SiteCmsConfig>;
      const merged = mergeConfig(parsed);
      setSiteConfig(merged);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return { ok: true };
    } catch {
      return { ok: false, error: 'صيغة JSON غير صالحة.' };
    }
  }, []);

  const resetSiteConfig = useCallback(() => {
    setSiteConfig(DEFAULT_SITE_CONFIG);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('computing_beyond_cms_v2');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const publishSiteConfigToDb = useCallback(
    async (token: string, configOverride?: SiteCmsConfig): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/cms', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ config: configOverride || siteConfig }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Failed to publish to Cloud SQL.' };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while saving to Cloud SQL.' };
      }
    },
    [siteConfig]
  );

  const resolveImage = useCallback(
    (imageKey: string, fallbackUrl: string): string => {
      const override = siteConfig.imageOverrides?.[imageKey];
      if (override && isValidClientImageSrc(override)) {
        return override.trim();
      }
      return fallbackUrl;
    },
    [siteConfig.imageOverrides]
  );

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        setTheme,
        toggleTheme,
        currentPage,
        greenTab,
        setGreenTab,
        navigateTo,
        searchOpen,
        setSearchOpen,
        siteConfig,
        updateSiteConfig,
        importSiteConfigJson,
        resetSiteConfig,
        publishSiteConfigToDb,
        resolveImage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
