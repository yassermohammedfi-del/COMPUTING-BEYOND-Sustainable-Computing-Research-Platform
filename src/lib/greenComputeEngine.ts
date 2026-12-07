/**
 * Scientific calculation engine for the GREEN COMPUTE Initiative and Data Center Digital Twin.
 * Pure functions shared across UI simulations, backend validation, and automated equation tests.
 *
 * All outputs represent transparent engineering estimates/models unless labeled as field wattmeter logs.
 */

export type DeviceCategory = 'desktop' | 'monitor' | 'server' | 'laptop';
export type WorkloadLevel = 'light' | 'balanced' | 'ai_heavy';
export type HardwareTier = 'legacy' | 'standard' | 'modern';

export interface GreenAuditInput {
  deviceCount: number;
  avgWatts: number;
  dailyHours: number;
  annualDays: number;
  tariffPerKwh: number;
  reductionPct: number;
}

export interface GreenAuditResult {
  totalLoadKw: number;
  dailyKwh: number;
  annualKwh: number;
  annualCost: number;
  optimizedAnnualKwh: number;
  optimizedAnnualCost: number;
  savedAnnualKwh: number;
  savedAnnualCost: number;
  improvementPct: number;
  estimatedCo2SavedKg: number;
}

/** IEA Global Average Grid Emission Intensity factor (~0.445 kg CO2e/kWh reference estimate). */
export const IEA_GRID_CO2_KG_PER_KWH = 0.445;

export const DEVICE_REFERENCE_WATTS: Record<
  DeviceCategory,
  { ar: string; en: string; typicalWatts: number; rangeLabel: string; noteAr: string; noteEn: string }
> = {
  desktop: {
    ar: 'حاسوب مكتبي مدرسي (Desktop PC)',
    en: 'School Lab Desktop PC',
    typicalWatts: 120,
    rangeLabel: '65–180 W',
    noteAr: 'يشمل المعالج واللوحة الأم ومزود الطاقة تحت حمل دراسي معتدل (تقديري ما لم يُقَس).',
    noteEn: 'System tower under moderate classroom load (estimated unless wattmeter-logged).',
  },
  monitor: {
    ar: 'شاشة عرض LED (22–24 بوصة)',
    en: 'LED Classroom Monitor (22–24")',
    typicalWatts: 28,
    rangeLabel: '18–45 W',
    noteAr: 'شاشات المعامل؛ يؤدي تفعيل إيقاف العرض التلقائي إلى خفض استهلاك الفترات الفارغة.',
    noteEn: 'Typical LED LCD panel; aggressive screen sleep eliminates idle lab draw.',
  },
  server: {
    ar: 'خادم محلي / شبكة المدرسة',
    en: 'Local / School Rack Server',
    typicalWatts: 320,
    rangeLabel: '200–550 W',
    noteAr: 'يعمل 24 ساعة يوميًا عادةً لخدمات الشبكة المحلية والمختبر.',
    noteEn: 'Typically runs 24/7 for local file, lab, or DNS infrastructure.',
  },
  laptop: {
    ar: 'حاسوب محمول تعليمي (Laptop)',
    en: 'Educational Laptop',
    typicalWatts: 35,
    rangeLabel: '15–65 W',
    noteAr: 'كفاءة أعلى بطبيعته مقارنة بالمكتبي بفضل معالجات الجهد المنخفض.',
    noteEn: 'Inherently more energy-efficient due to mobile low-voltage silicon.',
  },
};

export function calculateGreenAudit(input: GreenAuditInput): GreenAuditResult {
  const devices = Math.max(0, Number(input.deviceCount) || 0);
  const watts = Math.max(0, Number(input.avgWatts) || 0);
  const hours = Math.min(24, Math.max(0, Number(input.dailyHours) || 0));
  const days = Math.min(365, Math.max(0, Number(input.annualDays) || 0));
  const tariff = Math.max(0, Number(input.tariffPerKwh) || 0);
  const reduction = Math.min(90, Math.max(0, Number(input.reductionPct) || 0));

  const totalLoadKw = (devices * watts) / 1000;
  const dailyKwh = totalLoadKw * hours;
  const annualKwh = dailyKwh * days;
  const annualCost = annualKwh * tariff;

  const optimizedAnnualKwh = annualKwh * (1 - reduction / 100);
  const optimizedAnnualCost = optimizedAnnualKwh * tariff;
  const savedAnnualKwh = annualKwh - optimizedAnnualKwh;
  const savedAnnualCost = annualCost - optimizedAnnualCost;
  const improvementPct = annualKwh > 0 ? (savedAnnualKwh / annualKwh) * 100 : 0;
  const estimatedCo2SavedKg = savedAnnualKwh * IEA_GRID_CO2_KG_PER_KWH;

  return {
    totalLoadKw: Number(totalLoadKw.toFixed(3)),
    dailyKwh: Number(dailyKwh.toFixed(2)),
    annualKwh: Number(annualKwh.toFixed(2)),
    annualCost: Number(annualCost.toFixed(2)),
    optimizedAnnualKwh: Number(optimizedAnnualKwh.toFixed(2)),
    optimizedAnnualCost: Number(optimizedAnnualCost.toFixed(2)),
    savedAnnualKwh: Number(savedAnnualKwh.toFixed(2)),
    savedAnnualCost: Number(savedAnnualCost.toFixed(2)),
    improvementPct: Number(improvementPct.toFixed(1)),
    estimatedCo2SavedKg: Number(estimatedCo2SavedKg.toFixed(1)),
  };
}

export interface DigitalTwinInput {
  serverCount: number;
  avgServerWatts: number;
  cpuUtilization: number; // 0..100
  pue: number; // 1.05..2.50
  workloadLevel: WorkloadLevel;
  hardwareTier: HardwareTier;
}

export interface DigitalTwinResult {
  perServerPowerW: number;
  itPowerKw: number;
  coolingPowerKw: number;
  totalFacilityKw: number;
  annualFacilityMwh: number;
  estimatedComputeMops: number;
  facilityEfficiencyOpsPerWatt: number;
  coolingSharePct: number;
  idleFloorKw: number;
  loadCurve: Array<{
    utilPct: number;
    itKw: number;
    coolingKw: number;
    totalKw: number;
    opsPerWatt: number;
  }>;
}

export const HARDWARE_TIER_SPECS: Record<
  HardwareTier,
  {
    labelAr: string;
    labelEn: string;
    idleFraction: number;
    exponent: number;
    referenceOpsPerWatt: number;
    referenceNote: string;
  }
> = {
  legacy: {
    labelAr: 'جيل قديم (فئة 2010 · R610)',
    labelEn: 'Legacy (2010 R610 Class)',
    idleFraction: 0.28,
    exponent: 0.85,
    referenceOpsPerWatt: 2938,
    referenceNote: 'SPECpower_ssj2008 R610 (~25%–28% active idle floor)',
  },
  standard: {
    labelAr: 'جيل قياسي (فئة 2018)',
    labelEn: 'Standard (2018 Enterprise)',
    idleFraction: 0.22,
    exponent: 1.0,
    referenceOpsPerWatt: 12500,
    referenceNote: 'Mid-generation multi-core enterprise baseline',
  },
  modern: {
    labelAr: 'جيل حديث عالي الكفاءة (فئة 2024 · R7615)',
    labelEn: 'Modern High-Efficiency (2024 R7615 Class)',
    idleFraction: 0.18,
    exponent: 1.12,
    referenceOpsPerWatt: 29782,
    referenceNote: 'SPECpower_ssj2008 R7615 (Chiplet 5nm efficiency profile)',
  },
};

export const WORKLOAD_MULTIPLIERS: Record<
  WorkloadLevel,
  { labelAr: string; labelEn: string; factor: number }
> = {
  light: { labelAr: 'حمل ويب وتخزين خفيف (0.85×)', labelEn: 'Light Web / IO (0.85×)', factor: 0.85 },
  balanced: { labelAr: 'حمل خوادم قياسي متوازن (1.00×)', labelEn: 'Balanced Enterprise (1.00×)', factor: 1.0 },
  ai_heavy: { labelAr: 'حمل ذكاء اصطناعي وحسابات كثيفة (1.20×)', labelEn: 'AI / Dense Compute (1.20×)', factor: 1.2 },
};

function computeTwinPoint(
  servers: number,
  ratedW: number,
  utilPct: number,
  pue: number,
  workloadLevel: WorkloadLevel,
  hardwareTier: HardwareTier
) {
  const tier = HARDWARE_TIER_SPECS[hardwareTier];
  const wf = WORKLOAD_MULTIPLIERS[workloadLevel].factor;
  const u = Math.min(1, Math.max(0, utilPct / 100));

  const dynamicTerm = (1 - tier.idleFraction) * Math.pow(u, tier.exponent) * wf;
  const perServerPowerW = Math.min(
    ratedW * 1.25,
    ratedW * (tier.idleFraction + dynamicTerm)
  );
  const itPowerKw = (servers * perServerPowerW) / 1000;
  const coolingPowerKw = itPowerKw * Math.max(0, pue - 1);
  const totalFacilityKw = itPowerKw + coolingPowerKw;
  const idleFloorKw = (servers * ratedW * tier.idleFraction) / 1000;

  // Normalized Compute Output based on hardware tier SPECpower ops/W at full load scaled by utilization
  const peakOpsPerServer = ratedW * tier.referenceOpsPerWatt;
  const estimatedComputeOps = servers * peakOpsPerServer * u;
  const estimatedComputeMops = estimatedComputeOps / 1_000_000;
  const facilityEfficiencyOpsPerWatt =
    totalFacilityKw > 0 ? estimatedComputeOps / (totalFacilityKw * 1000) : 0;

  return {
    perServerPowerW,
    itPowerKw,
    coolingPowerKw,
    totalFacilityKw,
    idleFloorKw,
    estimatedComputeMops,
    facilityEfficiencyOpsPerWatt,
  };
}

export function calculateDigitalTwin(input: DigitalTwinInput): DigitalTwinResult {
  const servers = Math.max(1, Math.min(2000, Math.round(input.serverCount || 1)));
  const ratedW = Math.max(50, Math.min(2000, Number(input.avgServerWatts || 340)));
  const utilPct = Math.max(0, Math.min(100, Number(input.cpuUtilization ?? 60)));
  const pue = Math.max(1.05, Math.min(2.5, Number(input.pue || 1.45)));

  const pt = computeTwinPoint(
    servers,
    ratedW,
    utilPct,
    pue,
    input.workloadLevel,
    input.hardwareTier
  );

  const annualFacilityMwh = (pt.totalFacilityKw * 8760) / 1000;
  const coolingSharePct =
    pt.totalFacilityKw > 0 ? (pt.coolingPowerKw / pt.totalFacilityKw) * 100 : 0;

  const loadPoints = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const loadCurve = loadPoints.map((u) => {
    const p = computeTwinPoint(
      servers,
      ratedW,
      u,
      pue,
      input.workloadLevel,
      input.hardwareTier
    );
    return {
      utilPct: u,
      itKw: Number(p.itPowerKw.toFixed(2)),
      coolingKw: Number(p.coolingPowerKw.toFixed(2)),
      totalKw: Number(p.totalFacilityKw.toFixed(2)),
      opsPerWatt: Math.round(p.facilityEfficiencyOpsPerWatt),
    };
  });

  return {
    perServerPowerW: Number(pt.perServerPowerW.toFixed(1)),
    itPowerKw: Number(pt.itPowerKw.toFixed(2)),
    coolingPowerKw: Number(pt.coolingPowerKw.toFixed(2)),
    totalFacilityKw: Number(pt.totalFacilityKw.toFixed(2)),
    annualFacilityMwh: Number(annualFacilityMwh.toFixed(1)),
    estimatedComputeMops: Number(pt.estimatedComputeMops.toFixed(2)),
    facilityEfficiencyOpsPerWatt: Math.round(pt.facilityEfficiencyOpsPerWatt),
    coolingSharePct: Number(coolingSharePct.toFixed(1)),
    idleFloorKw: Number(pt.idleFloorKw.toFixed(2)),
    loadCurve,
  };
}

export interface GreenTipItem {
  id: string;
  titleAr: string;
  titleEn: string;
  impactAr: string;
  impactEn: string;
  scienceAr: string;
  scienceEn: string;
  weeklyHoursSavedEst: number;
}

export const GREEN_CHALLENGE_CATALOG: GreenTipItem[] = [
  {
    id: 'monitor_off',
    titleAr: 'إطفاء الشاشات في معامل الحاسب بعد انتهاء الحصة',
    titleEn: 'Power Off Lab Monitors Between Sessions',
    impactAr: 'يوفر ~20–35 واط لكل شاشة طوال ساعات الفراغ.',
    impactEn: 'Saves ~20–35 W per display during unoccupied hours.',
    scienceAr: 'تستهلك الإضاءة الخلفية LED ودوائر العرض طاقة مستمرة حتى عند عدم تشغيل أي مهام على المعالج.',
    scienceEn: 'Backlight arrays draw constant power regardless of idle CPU utilization.',
    weeklyHoursSavedEst: 10,
  },
  {
    id: 'sleep_mode',
    titleAr: 'تفعيل وضع السكون التلقائي بعد 10 دقائق من الخمول',
    titleEn: 'Enable 10-Minute Automatic System Sleep (S3)',
    impactAr: 'يخفض استهلاك الجهاز الخامل من ~40–60 واط إلى < 3 واط.',
    impactEn: 'Cuts idle workstation power from ~40–60 W down to < 3 W.',
    scienceAr: 'يُبقي نظام السكون الذاكرة فقط في وضع منخفض الجهد، ويوقف القدرة الديناميكية والتسرب الساكن للأنوية.',
    scienceEn: 'Sleep state gates clock trees and power rails, eliminating leakage and idle floor draw.',
    weeklyHoursSavedEst: 15,
  },
  {
    id: 'digital_handout',
    titleAr: 'استبدال الطباعة الورقية بالتوزيع الرقمي داخل الفصل',
    titleEn: 'Replace Bulk Classroom Printing with Digital Handouts',
    impactAr: 'يوفر ذروات سحب طابعة الليزر (~400–800 واط) واستهلاك الورق.',
    impactEn: 'Avoids 400–800 W laser fuser thermal spikes and paper waste.',
    scienceAr: 'تعتمد طابعات الليزر على مسخنات حرارية عالية القدرة في كل دورة تشغيل.',
    scienceEn: 'Laser fusers require intense thermal heating elements for every print cycle.',
    weeklyHoursSavedEst: 4,
  },
  {
    id: 'ai_prompt_precision',
    titleAr: 'كتابة استعلامات دقيقة لنماذج الذكاء الاصطناعي وتجنب التكرار',
    titleEn: 'Write Concise AI Prompts to Avoid Redundant Inference',
    impactAr: 'يقلل استدعاءات المسرعات السحابية غير الضرورية في مراكز البيانات.',
    impactEn: 'Reduces unnecessary data center GPU/TPU inference tokens.',
    scienceAr: 'في مرحلة توليد الرموز (LLM Decoding)، تستهلك قراءة الأوزان من ذاكرة HBM طاقة كبيرة لكل استعلام.',
    scienceEn: 'During LLM decoding, repetitive HBM memory reads dominate inference energy per token.',
    weeklyHoursSavedEst: 3,
  },
  {
    id: 'unplug_idle',
    titleAr: 'فصل المشتركات والشواحن غير المستخدمة في نهاية اليوم الدراسي',
    titleEn: 'Switch Off Unused Lab Power Strips at Day End',
    impactAr: 'يمنع الاستهلاك الشبحي (Standby Phantom Load) طوال الليل.',
    impactEn: 'Eliminates overnight standby phantom power draw.',
    scienceAr: 'تستهلك محولات الطاقة والشواحن المتصلة طاقة تحويل وتيارًا ساكنًا حتى مع إغلاق الأجهزة.',
    scienceEn: 'Connected PSUs continue drawing quiescent magnetizing and standby currents.',
    weeklyHoursSavedEst: 12,
  },
];
