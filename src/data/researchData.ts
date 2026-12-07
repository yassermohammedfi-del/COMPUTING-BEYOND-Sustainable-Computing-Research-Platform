import { Language, PageId } from '../contexts/AppContext.tsx';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface StudentDivision {
  id: PageId;
  sectionIndex: string;
  studentLabel: BilingualText;
  assignedTask: BilingualText;
  title: BilingualText;
  deliverables: BilingualText;
}

export interface TeamMemberProfile {
  id: string;
  numberLabel: string;
  catalogCode: string;
  nameAr: string;
  sealVariant: 1 | 2 | 3 | 4 | 5;
}

export interface ProcessorEra {
  id: string;
  period: string;
  title: BilingualText;
  milestone: BilingualText;
  description: BilingualText;
  mooreContext: BilingualText;
  representativeSystem: string;
  transistorOrSwitchCount: string;
  powerDraw: string;
  energyPerComputation: BilingualText;
  physicalFootprint: string;
  image?: string;
  diagramType?: 'transistor' | 'microprocessor';
  source: string;
}

export interface TransistorDataPoint {
  year: number;
  processor: string;
  transistors: number;
  nodeNm: number;
  clockMHz: number;
  tdpWatts: number;
}

export interface DemandTimelinePoint {
  year: string;
  globalDataCenterTWh: number;
  type: 'measured_estimate' | 'projected';
  internetUsersBillions: number;
  avgPue: number;
  source: string;
}

export interface ReferenceItem {
  id: string;
  category: 'papers' | 'benchmarks' | 'energy' | 'vendors';
  authorsOrOrg: string;
  year: string;
  title: string;
  publication: string;
  relevance: BilingualText;
  url: string;
  accessedDate?: string;
}

export interface SearchableEntry {
  id: string;
  page: PageId;
  title: BilingualText;
  snippet: BilingualText;
  keywords: string[];
}

export const IMAGES = {
  heroWafer: '/src/assets/images/hero_silicon_wafer_1796650857475.jpg',
  vacuumTubes: '/src/assets/images/era_vacuum_tubes_1796650850303.jpg',
  discreteTransistor: '/src/assets/images/era_discrete_transistor_1796655082931.jpg',
  transistorIc: '/src/assets/images/era_transistor_ic_1796650849987.jpg',
  microprocessorDie: '/src/assets/images/era_microprocessor_die_1796655083185.jpg',
  modernProcessor: '/src/assets/images/era_modern_processor_1796650850583.jpg',
  thermalDie: '/src/assets/images/thermal_processor_die_1796650849875.jpg',
  datacenter: '/src/assets/images/hyperscale_datacenter_1796650850424.jpg',
  serverChassis: '/src/assets/images/enterprise_server_chassis_1796651760490.jpg',
  gpuModule: '/src/assets/images/gpu_accelerator_module_1796651759848.jpg',
  greenSchoolLab: '/src/assets/images/green_school_lab_1796655082502.jpg',
  digitalTwinRack: '/src/assets/images/digital_twin_datacenter_1796655082296.jpg',
  wattmeterLab: '/src/assets/images/energy_wattmeter_desk_1796655082699.jpg',
};

export const NAV_ITEMS: Array<{ id: PageId; label: BilingualText }> = [
  { id: 'home', label: { ar: 'المقدمة', en: 'Overview' } },
  { id: 'evolution', label: { ar: '1. المعالجات', en: '1. Evolution' } },
  { id: 'energy', label: { ar: '2. الفيزياء', en: '2. Limits' } },
  { id: 'demand', label: { ar: '3. الطلب', en: '3. Demand' } },
  { id: 'servers', label: { ar: '4. الخوادم', en: '4. Servers' } },
  { id: 'accelerators', label: { ar: '5. GPU/TPU', en: '5. GPU/TPU' } },
  { id: 'green', label: { ar: 'Green Compute', en: 'Green Compute' } },
  { id: 'report', label: { ar: 'التقرير PDF', en: 'PDF Report' } },
  { id: 'references', label: { ar: 'المراجع', en: 'References' } },
];

export const STUDENT_DIVISIONS: StudentDivision[] = [
  {
    id: 'evolution',
    sectionIndex: '01',
    studentLabel: { ar: 'الطالب الأول', en: 'Student 1' },
    assignedTask: {
      ar: 'تاريخ تطور المعالجات والطاقة لكل عملية',
      en: 'Processor evolution & energy per computation',
    },
    title: { ar: 'تطور المعالجات من الصمامات المفرغة حتى اليوم', en: 'Processor Evolution: Vacuum Tubes to Modern Silicon' },
    deliverables: {
      ar: 'خط زمني بصري عبر 5 حقب، مقارنة الحجم والأداء، وتحليل الطاقة لكل عملية حسابية.',
      en: 'Visual timeline across five eras, size/performance comparison, and energy-per-op analysis.',
    },
  },
  {
    id: 'energy',
    sectionIndex: '02',
    studentLabel: { ar: 'الطالب الثاني', en: 'Student 2' },
    assignedTask: {
      ar: 'القيود الفيزيائية ومنحنى نمو الترانزستورات',
      en: 'Physical limits, leakage, heat & transistor growth',
    },
    title: { ar: 'الحدود الفيزيائية لقانون مور: التسرب والحرارة', en: "Physical Limits of Moore's Law: Leakage & Heat" },
    deliverables: {
      ar: 'تحليل التسرب الكهربائي وتوقف تحجيم دينارد، منحنى تضاعف الترانزستورات، ومعادلة القدرة.',
      en: 'Subthreshold leakage, end of Dennard scaling, transistor-count chart, and thermal model.',
    },
  },
  {
    id: 'demand',
    sectionIndex: '03',
    studentLabel: { ar: 'الطالب الثالث', en: 'Student 3' },
    assignedTask: {
      ar: 'نمو الطلب الرقمي (2010–2025) والاستبيان الميداني',
      en: 'Digital adoption (2010–2025), survey & data centers',
    },
    title: { ar: 'انتشار الخدمات الرقمية واستهلاك مراكز البيانات', en: 'Digital Service Adoption & Data Center Energy' },
    deliverables: {
      ar: 'مقارنة 2010 و2025، تحليل تقارير IEA وLBNL، واستبيان بحثي محفوظ بقاعدة Cloud SQL.',
      en: '2010–2025 IEA/LBNL data center analysis alongside a live PostgreSQL field survey.',
    },
  },
  {
    id: 'servers',
    sectionIndex: '04',
    studentLabel: { ar: 'الطالب الرابع', en: 'Student 4' },
    assignedTask: {
      ar: 'مقارنة كمية ونوعية بين خادم 2010 وخادم حديث',
      en: 'Quantitative & qualitative 2010 vs. modern server study',
    },
    title: { ar: 'مقارنة الخوادم وفق معيار SPECpower_ssj2008', en: 'Server Comparison: Dell R610 (2010) vs. R7615' },
    deliverables: {
      ar: 'جدول كمي ونوعي موثق من SPEC.org وحساب كفاءة الأداء لكل واط عبر أحمال التشغيل.',
      en: 'Verified SPEC.org tables and performance-per-watt analysis across server load levels.',
    },
  },
  {
    id: 'accelerators',
    sectionIndex: '05',
    studentLabel: { ar: 'الطالب الخامس', en: 'Student 5' },
    assignedTask: {
      ar: 'تقييم كفاءة الطاقة والقيود في GPU وTPU',
      en: 'GPU & TPU energy efficiency evaluation & report',
    },
    title: { ar: 'تقييم كفاءة الطاقة والتحديات في مسرعات GPU و TPU', en: 'GPU & TPU Efficiency, Limitations & Comparative Report' },
    deliverables: {
      ar: 'تقرير مقارن بين NVIDIA H100 وGoogle TPU v5p مع تحليل جدار الذاكرة وكثافة التبريد.',
      en: 'Comparative report on NVIDIA H100 SXM5 vs. Google TPU v5p, memory wall, and cooling.',
    },
  },
];

export const PROCESSOR_ERAS: ProcessorEra[] = [
  {
    id: 'vacuum',
    period: '1940s',
    title: { ar: 'حقبة الصمامات المفرغة', en: 'Vacuum Tube Era' },
    milestone: { ar: 'حاسوب ENIAC (1945) — الحوسبة الإلكترونية الأولى', en: 'ENIAC (1945) — First Electronic General Computer' },
    description: {
      ar: 'اعتمدت الحواسيب الأولى على آلاف الصمامات الزجاجية المفرغة كمفاتيح منطقية، مما تطلب قاعات كاملة وتبريدًا هوائيًا صناعيًا مع احتراق متكرر للفتائل الحرارية.',
      en: 'Early electronic computers relied on thousands of thermionic glass valves as logic switches, occupying entire rooms and requiring heavy industrial cooling.',
    },
    mooreContext: {
      ar: 'مرحلة ما قبل قانون مور: المكونات المنفصلة لم تسمح بالتكامل على شريحة واحدة.',
      en: 'Pre-Moore’s Law baseline: discrete glass tubes prevented monolithic integration.',
    },
    representativeSystem: 'ENIAC (University of Pennsylvania, 1945)',
    transistorOrSwitchCount: '17,468 vacuum tubes',
    powerDraw: '~150,000 W (150 kW)',
    energyPerComputation: {
      ar: 'نحو 30 جول لكل عملية جمع (150,000 واط ÷ 5,000 عملية جمع/ثانية)',
      en: '~30 Joules per addition (150,000 W / 5,000 additions per second)',
    },
    physicalFootprint: '~167 m² · ~30 metric tons',
    image: IMAGES.vacuumTubes,
    source: 'University of Pennsylvania ENIAC Technical Reports; Computer History Museum',
  },
  {
    id: 'transistor',
    period: '1947–1958',
    title: { ar: 'عصر الترانزستور المنفصل', en: 'Discrete Transistor Era' },
    milestone: { ar: 'اختراع الترانزستور (1947) وحاسوب TRADIC (1954)', en: 'Bell Labs Transistor (1947) & TRADIC (1954)' },
    description: {
      ar: 'استبدل الترانزستور أشباه الموصلات الصمام الزجاجي بمفتاح صلب لا يحتاج إلى فتيل تسخين، مما خفض استهلاك الكهرباء والحجم الفيزيائي بأكثر من مئة ضعف.',
      en: 'Solid-state semiconductor transistors eliminated heated cathodes, cutting power consumption and physical volume by orders of magnitude.',
    },
    mooreContext: {
      ar: 'الأساس المادي لقانون مور: أثبت موثوقية التبديل داخل بلورات الجرمانيوم والسيليكون.',
      en: 'Material foundation for Moore’s Law: reliable solid-state switching in semiconductor crystals.',
    },
    representativeSystem: 'Bell Labs TRADIC (1954)',
    transistorOrSwitchCount: '~700–800 transistors',
    powerDraw: '< 100 W',
    energyPerComputation: {
      ar: 'نحو 0.1 ملي جول لكل عملية (تحسن بأكثر من 100,000× مقارنة بأنظمة الصمامات)',
      en: '~0.1 mJ per operation order of magnitude (>100,000× reduction vs. tube computers)',
    },
    physicalFootprint: '~0.08 m³ airborne chassis',
    image: IMAGES.discreteTransistor,
    diagramType: 'transistor',
    source: 'IEEE Milestones — Bell Labs (1947); TRADIC Airborne Computer Documentation',
  },
  {
    id: 'ic',
    period: '1958–1970',
    title: { ar: 'الدوائر المتكاملة (ICs)', en: 'Integrated Circuits Era' },
    milestone: { ar: 'دائرة كيلبي ونويس المتكاملة وحاسوب أبولو (AGC)', en: 'Kilby & Noyce Planar IC & Apollo Guidance Computer' },
    description: {
      ar: 'دمجت الدوائر المتكاملة الترانزستورات والموصلات على رقاقة سيليكون واحدة عبر الطباعة الضوئية، مما أنهى التلحيم اليدوي للمكونات الفردية.',
      en: 'Planar photolithography fabricated transistors, resistors, and interconnects onto a single silicon wafer without manual wiring.',
    },
    mooreContext: {
      ar: 'صياغة قانون مور (1965): رصد غوردون مور تضاعف عدد المكونات على الدائرة المتكاملة سنويًا في مجلة Electronics.',
      en: 'Origin of Moore’s Law (1965): Gordon Moore documented annual component doubling on integrated circuits.',
    },
    representativeSystem: 'Apollo Guidance Computer Block II (1966)',
    transistorOrSwitchCount: '~2,800 ICs (dual 3-input NOR gates)',
    powerDraw: '~55 W',
    energyPerComputation: {
      ar: 'نحو ~1.3 ملي جول لكل تعليمات أساسية (بزمن دورة ~11.7 ميكروثانية عند ~55 واط)',
      en: '~1.3 mJ per basic instruction cycle (~11.7 µs memory cycle at ~55 W total system)',
    },
    physicalFootprint: '~32 kg flight unit',
    image: IMAGES.transistorIc,
    source: 'G. E. Moore, Electronics (1965); NASA Apollo Guidance Computer Technical Documentation',
  },
  {
    id: 'microprocessor',
    period: '1971–1999',
    title: { ar: 'عصر المعالجات الدقيقة', en: 'Microprocessor Revolution' },
    milestone: { ar: 'من Intel 4004 (1971) إلى Intel Pentium III (1999)', en: 'Intel 4004 (1971) to Pentium III (1999)' },
    description: {
      ar: 'جمع المعالج الدقيق وحدة الحساب والمنطق والتحكم والمسجلات في شريحة واحدة، ليتوسع الأداء بوتيرة متسارعة مدفوعة بتحجيم دينارد.',
      en: 'Placed a complete CPU on a single silicon die while Dennard scaling shrank gate lengths from 10 µm to 250 nm.',
    },
    mooreContext: {
      ar: 'تنقيح 1975 لقانون مور (التضاعف كل ~24 شهرًا) وتحجيم دينارد (1974) الذي أبقى كثافة الطاقة ثابتة تقريبًا مع خفض الجهد.',
      en: '1975 Moore revision (~24-month cadence) paired with 1974 Dennard Scaling kept power density nearly constant.',
    },
    representativeSystem: 'Intel 4004 (1971) → Pentium III (1999)',
    transistorOrSwitchCount: '2,300 → 9,500,000 transistors',
    powerDraw: '~0.45 W → ~29.7 W',
    energyPerComputation: {
      ar: 'من ~6 ميكروجول/تعليمة في 4004 (740 kHz) إلى عشرات النانوجول في Pentium III',
      en: 'From ~6 µJ/instruction on Intel 4004 (~0.45 W, 740 kHz) down to tens of nJ on Pentium III',
    },
    physicalFootprint: '10,000 nm → 250 nm lithography',
    image: IMAGES.microprocessorDie,
    diagramType: 'microprocessor',
    source: 'Intel Museum Archives; R. Dennard et al., IEEE JSSC (1974)',
  },
  {
    id: 'modern',
    period: '2000–2025',
    title: { ar: 'المعالجات الحديثة ومتعددة النوى', en: 'Modern Multi-Core & EUV Era' },
    milestone: { ar: 'تقنيات FinFET و EUV (5nm–3nm) ومعالجات الخوادم الكثيفة', en: 'FinFET, GAAFET & EUV Lithography (5nm–3nm)' },
    description: {
      ar: 'بعد توقف تحجيم دينارد نحو عام 2005، اتجه المصممون إلى تعدد النوى وتراص الرقائق (Chiplets) والترانزستورات ثلاثية الأبعاد للوصول إلى عشرات المليارات من الترانزستورات.',
      en: 'Following the end of Dennard scaling ~2005, architects adopted multi-core layouts, chiplet packaging, and FinFET gates exceeding 90 billion transistors.',
    },
    mooreContext: {
      ar: 'مرحلة ما بعد دينارد: لم يعد التصغير يخفض الطاقة مجانًا، مما فرض الاعتماد على التوازي والمهام المتخصصة.',
      en: 'Post-Dennard era: node shrinks no longer yield free power reductions, prioritizing architectural efficiency.',
    },
    representativeSystem: 'Dell PowerEdge R7615 / AMD EPYC 9754 (5 nm) & Apple M3 Max (3 nm)',
    transistorOrSwitchCount: '90–92 billion transistors',
    powerDraw: '341 W active (R7615 @ 100%) / 78 W (M3 Max)',
    energyPerComputation: {
      ar: 'نحو ~26 ميكروجول لكل عملية خادم SPECpower في R7615 (341 واط ÷ 13.08 مليون عملية/ثانية)',
      en: '~26 µJ per server SSJ operation on R7615 (341 W / 13.08M ssj_ops/s)—over a million-fold better than ENIAC',
    },
    physicalFootprint: '5 nm / 3 nm EUV process nodes',
    image: IMAGES.modernProcessor,
    source: 'SPECpower_ssj2008 (R7615); AMD EPYC 9004 Technical Brief; Apple M3 Specifications',
  },
];

export const TRANSISTOR_GROWTH_DATA: TransistorDataPoint[] = [
  { year: 1971, processor: 'Intel 4004', transistors: 2300, nodeNm: 10000, clockMHz: 0.74, tdpWatts: 0.45 },
  { year: 1978, processor: 'Intel 8086', transistors: 29000, nodeNm: 3000, clockMHz: 5, tdpWatts: 1.75 },
  { year: 1985, processor: 'Intel 386DX', transistors: 275000, nodeNm: 1500, clockMHz: 16, tdpWatts: 2.0 },
  { year: 1993, processor: 'Intel Pentium', transistors: 3100000, nodeNm: 800, clockMHz: 60, tdpWatts: 16 },
  { year: 1999, processor: 'Pentium III', transistors: 9500000, nodeNm: 250, clockMHz: 500, tdpWatts: 29.7 },
  { year: 2004, processor: 'Pentium 4 (Prescott)', transistors: 125000000, nodeNm: 90, clockMHz: 3400, tdpWatts: 103 },
  { year: 2008, processor: 'Core i7-965', transistors: 731000000, nodeNm: 45, clockMHz: 3200, tdpWatts: 130 },
  { year: 2014, processor: 'Core i7-5960X', transistors: 2600000000, nodeNm: 22, clockMHz: 3000, tdpWatts: 140 },
  { year: 2019, processor: 'AMD EPYC 7742', transistors: 39540000000, nodeNm: 7, clockMHz: 2250, tdpWatts: 225 },
  { year: 2023, processor: 'Apple M3 Max', transistors: 92000000000, nodeNm: 3, clockMHz: 4050, tdpWatts: 78 },
];

export const DIGITAL_DEMAND_TIMELINE: DemandTimelinePoint[] = [
  {
    year: '2010',
    globalDataCenterTWh: 194,
    type: 'measured_estimate',
    internetUsersBillions: 2.0,
    avgPue: 2.0,
    source: 'Masanet et al., Science (2020); ITU (2010); Uptime Institute',
  },
  {
    year: '2015',
    globalDataCenterTWh: 200,
    type: 'measured_estimate',
    internetUsersBillions: 3.1,
    avgPue: 1.7,
    source: 'Masanet et al., Science (2020); ITU; Uptime Institute',
  },
  {
    year: '2018',
    globalDataCenterTWh: 205,
    type: 'measured_estimate',
    internetUsersBillions: 3.9,
    avgPue: 1.58,
    source: 'Masanet et al., Science (2020); ITU; Uptime Institute (2018)',
  },
  {
    year: '2022',
    globalDataCenterTWh: 340,
    type: 'measured_estimate',
    internetUsersBillions: 5.1,
    avgPue: 1.55,
    source: 'IEA Electricity Reports; ITU Facts & Figures',
  },
  {
    year: '2024',
    globalDataCenterTWh: 415,
    type: 'measured_estimate',
    internetUsersBillions: 5.5,
    avgPue: 1.56,
    source: 'IEA Energy and AI (2025); ITU Facts & Figures (2024)',
  },
  {
    year: '2030 (Proj.)',
    globalDataCenterTWh: 945,
    type: 'projected',
    internetUsersBillions: 6.4,
    avgPue: 1.4,
    source: 'IEA Energy and AI (2025) Base Case Projection',
  },
];

export const US_DATACENTER_LBNL = [
  { year: '2014', twh: 58, sharePct: 1.4, status: 'measured_estimate' },
  { year: '2018', twh: 76, sharePct: 1.76, status: 'measured_estimate' },
  { year: '2023', twh: 176, sharePct: 4.4, status: 'measured_estimate' },
  { year: '2028 (Low)', twh: 325, sharePct: 6.7, status: 'projected' },
  { year: '2028 (High)', twh: 580, sharePct: 12.0, status: 'projected' },
];

export const SERVER_COMPARISON_SUMMARY = {
  legacy: {
    model: 'Dell PowerEdge R610',
    year: 'May 2010',
    cpu: '2 × Intel Xeon X5670 (2.93 GHz, 32 nm Westmere-EP)',
    coresThreads: '12 Cores / 24 Threads (2 Sockets)',
    memory: '24 GB DDR3-1333',
    peakOps: 914076,
    peakPowerW: 244,
    idlePowerW: 62.3,
    overallScore: 2938,
    sourceUrl: 'https://www.spec.org/power_ssj2008/results/2010/',
  },
  modern: {
    model: 'Dell PowerEdge R7615',
    year: '2023 / 2024',
    cpu: '1 × AMD EPYC 9754 (2.25 GHz, 5 nm Bergamo)',
    coresThreads: '128 Cores / 256 Threads (1 Socket)',
    memory: '2,250 GB DDR5 (12-channel ECC)',
    peakOps: 13079941,
    peakPowerW: 341,
    idlePowerW: 74.0,
    overallScore: 29782,
    sourceUrl: 'https://www.spec.org/power_ssj2008/results/power_ssj2008.html',
  },
};

export const R7615_LOAD_CURVE = [
  { load: '100%', ops: 13079941, watts: 341, opsPerWatt: 38406 },
  { load: '90%', ops: 11848219, watts: 319, opsPerWatt: 37164 },
  { load: '80%', ops: 10525186, watts: 290, opsPerWatt: 36254 },
  { load: '70%', ops: 9204267, watts: 262, opsPerWatt: 35178 },
  { load: '60%', ops: 7892517, watts: 242, opsPerWatt: 32580 },
  { load: '50%', ops: 6580585, watts: 223, opsPerWatt: 29523 },
  { load: '40%', ops: 5266638, watts: 203, opsPerWatt: 25914 },
  { load: '30%', ops: 3947211, watts: 181, opsPerWatt: 21749 },
  { load: '20%', ops: 2639661, watts: 158, opsPerWatt: 16697 },
  { load: '10%', ops: 1310798, watts: 134, opsPerWatt: 9765 },
  { load: 'Idle', ops: 0, watts: 74, opsPerWatt: 0 },
];

export interface AcceleratorSpec {
  metric: BilingualText;
  cpuRef: string;
  gpuH100: string;
  tpuV5p: string;
}

export const ACCELERATOR_COMPARISON: AcceleratorSpec[] = [
  {
    metric: { ar: 'الشركة والمعمارية', en: 'Vendor & Architecture' },
    cpuRef: 'AMD EPYC 9654 (x86 General CPU)',
    gpuH100: 'NVIDIA H100 SXM5 (Hopper SIMT + Tensor)',
    tpuV5p: 'Google TPU v5p (Systolic Matrix ASIC)',
  },
  {
    metric: { ar: 'دقة التصنيع', en: 'Process Node' },
    cpuRef: 'TSMC 5 nm',
    gpuH100: 'TSMC 4N (5 nm custom)',
    tpuV5p: 'TSMC 5 nm class',
  },
  {
    metric: { ar: 'القدرة الذروية BF16 (كثيفة)', en: 'Peak BF16 Dense Compute' },
    cpuRef: '~5–10 TFLOPS (AVX-512)',
    gpuH100: '989 TFLOPS (1,979 w/ Sparsity)',
    tpuV5p: '459 TFLOPS (Dense BF16)',
  },
  {
    metric: { ar: 'الذاكرة عالية النطاق', en: 'High-Bandwidth Memory' },
    cpuRef: 'DDR5 (12-channel)',
    gpuH100: '80 GB HBM3',
    tpuV5p: '95 GB HBM2e',
  },
  {
    metric: { ar: 'عرض نطاق الذاكرة', en: 'Memory Bandwidth' },
    cpuRef: '~460.8 GB/s',
    gpuH100: '3,350 GB/s (3.35 TB/s)',
    tpuV5p: '2,765 GB/s (2.77 TB/s)',
  },
  {
    metric: { ar: 'استهلاك الطاقة التصميمي (TDP)', en: 'Thermal Design Power (TDP)' },
    cpuRef: '360 W',
    gpuH100: '700 W',
    tpuV5p: '~450 W',
  },
  {
    metric: { ar: 'الكفاءة الذروية النظرية (BF16 / واط)', en: 'Peak Theoretical BF16 / Watt' },
    cpuRef: '~0.02 TFLOPS / W',
    gpuH100: '~1.41 TFLOPS / W (Dense)',
    tpuV5p: '~1.02 TFLOPS / W (Dense)',
  },
  {
    metric: { ar: 'ربط التوسع البيني', en: 'Scale-Out Interconnect' },
    cpuRef: 'PCIe Gen5 / xGMI',
    gpuH100: 'NVLink 4.0 (900 GB/s)',
    tpuV5p: '3D Torus ICI (4,800 Gbps / chip)',
  },
];

export const REFERENCES_LIST: ReferenceItem[] = [
  {
    id: 'moore-1965',
    category: 'papers',
    authorsOrOrg: 'Gordon E. Moore',
    year: '1965',
    title: 'Cramming more components onto integrated circuits',
    publication: 'Electronics, Vol. 38, No. 8 (Reprinted IEEE SSC Newsletter, 2006)',
    relevance: {
      ar: 'الورقة التأسيسية التي صاغت قانون مور الأول لتضاعف المكونات على الدوائر المتكاملة.',
      en: 'Foundational paper establishing component doubling in integrated circuits.',
    },
    url: 'https://ieeexplore.ieee.org/document/4785860',
  },
  {
    id: 'dennard-1974',
    category: 'papers',
    authorsOrOrg: 'Robert H. Dennard et al.',
    year: '1974',
    title: 'Design of ion-implanted MOSFETs with very small physical dimensions',
    publication: 'IEEE Journal of Solid-State Circuits, Vol. 9, No. 5',
    relevance: {
      ar: 'صياغة قانون تحجيم دينارد الذي حافظ على ثبات كثافة الطاقة لثلاثة عقود قبل توقفه.',
      en: 'Established Dennard constant-power-density scaling prior to its ~2005 breakdown.',
    },
    url: 'https://ieeexplore.ieee.org/document/1050511',
  },
  {
    id: 'dark-silicon-2011',
    category: 'papers',
    authorsOrOrg: 'Hadi Esmaeilzadeh, Emily Blem, Renee St. Amant, Karthikeyan Sankaralingam, Doug Burger',
    year: '2011',
    title: 'Dark Silicon and the End of Multicore Scaling',
    publication: 'ACM/IEEE 38th International Symposium on Computer Architecture (ISCA)',
    relevance: {
      ar: 'يشرح لماذا تعجز الشرائح الحديثة عن تشغيل جميع ترانزستوراتها بكامل ترددها في وقت واحد بسبب السقف الحراري.',
      en: 'Demonstrates why thermal budgets leave increasing silicon fractions dark at full utilization.',
    },
    url: 'https://ieeexplore.ieee.org/document/6307773',
  },
  {
    id: 'masanet-2020',
    category: 'energy',
    authorsOrOrg: 'Eric Masanet, Arman Shehabi, Nuoa Lei, Sarah Smith, Jonathan Koomey',
    year: '2020',
    title: 'Recalibrating global data center energy-use estimates',
    publication: 'Science, Vol. 367, Issue 6481, pp. 984–986',
    relevance: {
      ar: 'المرجع الأساسي لتقديرات استهلاك مراكز البيانات بين 2010 (194 تيراواط ساعة) و2018 (205 تيراواط ساعة).',
      en: 'Authoritative recalibration showing 2010–2018 efficiency gains offset 6× workload growth.',
    },
    url: 'https://www.science.org/doi/10.1126/science.aba3758',
  },
  {
    id: 'iea-2025',
    category: 'energy',
    authorsOrOrg: 'International Energy Agency (IEA)',
    year: '2025',
    title: 'Energy and AI — World Energy Outlook Special Report',
    publication: 'IEA Publications, Paris',
    relevance: {
      ar: 'يوثق استهلاك مراكز البيانات العالمي البالغ 415 تيراواط ساعة في 2024 وتوقعات 945 تيراواط ساعة بحلول 2030.',
      en: 'Reports 415 TWh global data center demand in 2024 and projects ~945 TWh by 2030.',
    },
    url: 'https://www.iea.org/reports/energy-and-ai',
  },
  {
    id: 'lbnl-2024',
    category: 'energy',
    authorsOrOrg: 'Lawrence Berkeley National Laboratory (LBNL / U.S. DOE)',
    year: '2024',
    title: '2024 United States Data Center Energy Usage Report',
    publication: 'U.S. Department of Energy / LBNL-2001637',
    relevance: {
      ar: 'يقيس استهلاك مراكز البيانات الأمريكية عند 176 تيراواط ساعة (4.4% من الكهرباء الوطنية في 2023).',
      en: 'Measures U.S. data center load at 176 TWh (4.4% of electricity) in 2023.',
    },
    url: 'https://eta-publications.lbl.gov/publications/2024-united-states-data-center-energy',
  },
  {
    id: 'itu-2024',
    category: 'energy',
    authorsOrOrg: 'International Telecommunication Union (ITU)',
    year: '2024',
    title: 'Facts and Figures 2024 — Global Internet Usage',
    publication: 'ITU Measuring Digital Development Series',
    relevance: {
      ar: 'يوثق نمو مستخدمي الإنترنت عالميًا إلى 5.5 مليار مستخدم (68% من سكان العالم) في 2024.',
      en: 'Documents global internet adoption reaching 5.5 billion users in 2024.',
    },
    url: 'https://www.itu.int/en/ITU-D/Statistics/Pages/facts/default.aspx',
  },
  {
    id: 'specpower-official',
    category: 'benchmarks',
    authorsOrOrg: 'Standard Performance Evaluation Corporation (SPEC)',
    year: '2008–2025',
    title: 'SPECpower_ssj2008 Official Benchmark Results Repository (2010–Present)',
    publication: 'SPEC Open Systems Group',
    relevance: {
      ar: 'قاعدة البيانات الرسمية لنتائج مقارنة Dell PowerEdge R610 (2010) و Dell PowerEdge R7615 الحديث.',
      en: 'Official verified benchmark source for Dell PowerEdge R610 (2010) and PowerEdge R7615.',
    },
    url: 'https://www.spec.org/power_ssj2008/results/power_ssj2008.html',
  },
  {
    id: 'google-tpu-v5p',
    category: 'vendors',
    authorsOrOrg: 'Google Cloud Architecture & Jouppi et al.',
    year: '2023–2025',
    title: 'Cloud TPU v5p System Architecture & In-Datacenter Performance Analysis of a Tensor Processing Unit',
    publication: 'Google Cloud Documentation / ACM ISCA',
    relevance: {
      ar: 'المواصفات الرسمية لمعالج TPU v5p (459 TFLOPS BF16، ذاكرة 95 GB HBM2e، ربط 3D Torus) وفلسفة المصفوفات السيستولية.',
      en: 'Official TPU v5p specifications and systolic array architectural principles.',
    },
    url: 'https://cloud.google.com/tpu/docs/v5p',
  },
  {
    id: 'nvidia-h100',
    category: 'vendors',
    authorsOrOrg: 'NVIDIA Corporation',
    year: '2023',
    title: 'NVIDIA H100 Tensor Core GPU Architecture Whitepaper',
    publication: 'NVIDIA Technical Documentation',
    relevance: {
      ar: 'المواصفات المعمارية لمعالج NVIDIA H100 SXM5 (قدرة 989 TFLOPS BF16 كثيفة، ذاكرة 80 GB HBM3، واستهلاك 700 W).',
      en: 'Official NVIDIA H100 SXM5 technical architecture, Tensor Core specs, and 700 W thermal envelope.',
    },
    url: 'https://resources.nvidia.com/en-us-tensor-core',
  },
  {
    id: 'amd-epyc-9004',
    category: 'vendors',
    authorsOrOrg: 'Advanced Micro Devices (AMD) & Intel Corporation',
    year: '2023–2024',
    title: 'AMD EPYC 9004 Series Architecture & Intel 4004 Historical Archive',
    publication: 'AMD Technical Briefs / Intel Museum',
    relevance: {
      ar: 'الوثائق الرسمية لمواصفات معالجات الخوادم الحديثة وميلاد أول معالج دقيق تجاري (4004).',
      en: 'Official manufacturer documentation for EPYC 9004 servers and the Intel 4004 microprocessor.',
    },
    url: 'https://www.amd.com/en/products/processors/server/epyc/9004-series.html',
    accessedDate: '2026-12-07',
  },
  {
    id: 'energystar-power-mgmt',
    category: 'energy',
    authorsOrOrg: 'U.S. EPA & U.S. Department of Energy (ENERGY STAR)',
    year: '2024',
    title: 'Computer Power Management & School IT Energy Conservation Guidelines',
    publication: 'ENERGY STAR Technical Guidance',
    relevance: {
      ar: 'مرجع أساسي لمبادرة GREEN COMPUTE حول جدوى تفعيل وضع السكون وإطفاء الشاشات في معامل الحاسب المدرسية.',
      en: 'Authoritative guidance supporting Green Compute school lab sleep-mode and monitor conservation measures.',
    },
    url: 'https://www.energystar.gov/products/low_carbon_it_campaign/put_your_computers_sleep',
    accessedDate: '2026-12-07',
  },
  {
    id: 'uptime-pue',
    category: 'benchmarks',
    authorsOrOrg: 'Uptime Institute',
    year: '2024',
    title: 'Global Data Center Survey — Industry Average PUE Metrics',
    publication: 'Uptime Institute Intelligence',
    relevance: {
      ar: 'المرجع المعياري لمتوسط معامل كفاءة استخدام الطاقة PUE (~1.56) المستخدم في محاكاة التوأم الرقمي لمركز البيانات.',
      en: 'Reference benchmark for average industry PUE (~1.56) used in the Data Center Digital Twin simulator.',
    },
    url: 'https://uptimeinstitute.com/resources/research-and-reports',
    accessedDate: '2026-12-07',
  },
];

export const SEARCHABLE_INDEX: SearchableEntry[] = [
  {
    id: 's-home',
    page: 'home',
    title: { ar: 'المقدمة والسؤال البحثي وفريق نَواة البحثي', en: 'Overview, Core Question & NAWAA Research Team' },
    snippet: {
      ar: 'ملخص البحث، محاكي كفاءة الخوادم التفاعلي، جدول المؤشرات المرجعية، وأعضاء فريق نَواة البحثي وتوزيع مهامهم.',
      en: 'Research abstract, interactive server efficiency simulator, baseline table, and NAWAA team task distribution.',
    },
    keywords: ['moore', 'قانون مور', 'مقدمة', 'فريق', 'نواة', 'computing & beyond', 'الحوسبة', 'ياسر محمد', 'عبدالله راسم', 'إياد شادي', 'مصطفى أسامة', 'زياد'],
  },
  {
    id: 's-evolution',
    page: 'evolution',
    title: { ar: '1. تطور المعالجات والطاقة لكل عملية حسابية', en: '1. Processor Evolution & Energy per Computation' },
    snippet: {
      ar: 'الصمامات المفرغة (ENIAC ~30 J/op)، الترانزستور، الدوائر المتكاملة، المعالجات الدقيقة، وأشباه الموصلات الحديثة.',
      en: 'Vacuum tubes (ENIAC), discrete transistors, ICs, microprocessors, and modern 3nm–5nm silicon.',
    },
    keywords: ['eniac', 'صمامات', 'ترانزستور', '4004', 'energy per op', 'طاقة لكل عملية', 'تطور'],
  },
  {
    id: 's-energy',
    page: 'energy',
    title: { ar: '2. الحدود الفيزيائية ومنحنى نمو الترانزستورات', en: '2. Physical Limits & Transistor Growth Chart' },
    snippet: {
      ar: 'التسرب الكهربائي، الحرارة، توقف تحجيم دينارد، السيليكون المظلم، ومنحنى الترانزستورات (1971–2023).',
      en: 'Leakage currents, heat, Dennard scaling breakdown, Dark Silicon, and transistor-count growth chart.',
    },
    keywords: ['dennard', 'دينارد', 'حرارة', 'تسرب', 'leakage', 'dark silicon', 'transistor', 'ترانزستور'],
  },
  {
    id: 's-demand',
    page: 'demand',
    title: { ar: '3. الطلب الرقمي ومراكز البيانات والاستبيان (2010–2025)', en: '3. Digital Adoption, Data Centers & Survey' },
    snippet: {
      ar: 'انتشار الخدمات الرقمية، تقارير IEA (415 TWh) و LBNL (176 TWh)، والاستبيان الميداني المحفوظ بقاعدة SQL.',
      en: '2010–2025 digital adoption, IEA/LBNL data center electricity, and PostgreSQL field survey.',
    },
    keywords: ['survey', 'استبيان', 'iea', 'lbnl', 'pue', '415', '176', 'مراكز البيانات', 'sql'],
  },
  {
    id: 's-servers',
    page: 'servers',
    title: { ar: '4. المقارنة الكمية والنوعية للخوادم (SPECpower_ssj2008)', en: '4. Quantitative & Qualitative Server Comparison' },
    snippet: {
      ar: 'Dell PowerEdge R610 (2010) مقابل PowerEdge R7615 الحديث وفق نتائج SPEC.org الرسمية.',
      en: 'Dell PowerEdge R610 (2010) vs. PowerEdge R7615 using published SPECpower_ssj2008 results.',
    },
    keywords: ['specpower', 'r610', 'r7615', '2938', '29782', 'ssj_ops', 'خوادم', 'server'],
  },
  {
    id: 's-accelerators',
    page: 'accelerators',
    title: { ar: '5. تقييم كفاءة GPU و TPU والقيود التقنية', en: '5. GPU & TPU Efficiency Evaluation & Limitations' },
    snippet: {
      ar: 'تقرير مقارن بين NVIDIA H100 SXM5 و Google TPU v5p مع تحليل جدار الذاكرة وتحديات التبريد.',
      en: 'Comparative report on NVIDIA H100 SXM5 vs. Google TPU v5p, memory wall, and cooling limits.',
    },
    keywords: ['gpu', 'tpu', 'h100', 'v5p', 'systolic', 'سيستولية', 'nvidia', 'google', 'ai'],
  },
  {
    id: 's-green',
    page: 'green',
    title: { ar: 'مبادرة GREEN COMPUTE والتوأم الرقمي لمركز البيانات', en: 'GREEN COMPUTE Initiative & Data Center Digital Twin' },
    snippet: {
      ar: 'حاسبة استهلاك معامل المدرسة، محاكي التوأم الرقمي لمركز البيانات، لوحة استدامة الإدارة، والتحدي المدرسي الأخضر.',
      en: 'School lab energy audit calculator, Data Center Digital Twin, Sustainability Dashboard, and School Green Challenge.',
    },
    keywords: ['green compute', 'الحوسبة الخضراء', 'توأم رقمي', 'digital twin', 'pue', 'استدامة', 'تحدي', 'مدرسة', 'ترشيد', 'مبادرة'],
  },
  {
    id: 's-report',
    page: 'report',
    title: { ar: 'التقرير البحثي الكامل والطباعة الورقية (PDF)', en: 'Full Printable Research Report (PDF)' },
    snippet: {
      ar: 'نسخة ورقية متكاملة للطباعة أو الحفظ بصيغة PDF تشمل صفحة الغلاف، فريق نَواة البحثي، المحاور الخمسة، الجداول، والمراجع.',
      en: 'Print-ready academic monograph with cover sheet, five chapters, tables, live survey summary, and bibliography.',
    },
    keywords: [
      'pdf',
      'طباعة',
      'تقرير',
      'تحميل',
      'ورقي',
      'print',
      'download',
      'ياسر محمد',
      'عبدالله راسم',
      'إياد شادي',
      'مصطفى أسامة',
      'زياد',
      'نواة',
    ],
  },
  {
    id: 's-references',
    page: 'references',
    title: { ar: 'المراجع العلمية والوثائق الرسمية', en: 'Academic References & Official Documentation' },
    snippet: {
      ar: 'أوراق IEEE و Science وتقارير IEA و LBNL و SPECpower ووثائق Google TPU و NVIDIA.',
      en: 'Peer-reviewed IEEE/Science papers, IEA/LBNL energy reports, SPEC.org benchmarks, and vendor docs.',
    },
    keywords: ['references', 'مراجع', 'ieee', 'science', 'spec.org', 'مصادر', 'citations'],
  },
];

export function t(text: BilingualText, lang: Language): string {
  return text[lang];
}
