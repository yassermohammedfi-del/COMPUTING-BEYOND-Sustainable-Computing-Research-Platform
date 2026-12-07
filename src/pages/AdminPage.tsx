import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CloudUpload,
  Database,
  Download,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  ChapterId,
  CustomSectionItem,
  isValidClientImageSrc,
  useApp,
} from '../contexts/AppContext.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { IMAGES } from '../data/researchData.ts';

type StudioTab = 'sections' | 'media' | 'school' | 'team' | 'sync';

interface ImageSlotMeta {
  key: keyof typeof IMAGES;
  labelAr: string;
  labelEn: string;
  plateCode: string;
}

const IMAGE_SLOTS: ImageSlotMeta[] = [
  { key: 'heroWafer', labelAr: 'صورة الغلاف (رقاقة السيليكون)', labelEn: 'Cover Silicon Wafer', plateCode: 'Plate 0.1' },
  { key: 'vacuumTubes', labelAr: 'حقبة الصمامات المفرغة (ENIAC)', labelEn: 'Vacuum Tubes Era', plateCode: 'Plate 1.1' },
  { key: 'discreteTransistor', labelAr: 'عصر الترانزستور المنفصل (TRADIC)', labelEn: 'Discrete Transistor Era', plateCode: 'Plate 1.2' },
  { key: 'transistorIc', labelAr: 'الدوائر المتكاملة (ICs)', labelEn: 'Integrated Circuits', plateCode: 'Plate 1.3' },
  { key: 'microprocessorDie', labelAr: 'عصر المعالجات الدقيقة (4004–Pentium)', labelEn: 'Microprocessor Era', plateCode: 'Plate 1.4' },
  { key: 'modernProcessor', labelAr: 'المعالجات الحديثة (FinFET/EUV)', labelEn: 'Modern EUV Processor', plateCode: 'Plate 1.5' },
  { key: 'thermalDie', labelAr: 'التصوير الحراري للمعالج', labelEn: 'Thermal Die Hotspot', plateCode: 'Plate 2.1' },
  { key: 'datacenter', labelAr: 'ممر خوادم مركز البيانات', labelEn: 'Data Center Aisle', plateCode: 'Plate 3.1' },
  { key: 'serverChassis', labelAr: 'هيكل الخادم المؤسسي', labelEn: 'Enterprise Server Chassis', plateCode: 'Plate 4.1' },
  { key: 'gpuModule', labelAr: 'وحدة مسرع الذكاء الاصطناعي GPU', labelEn: 'AI GPU Accelerator Module', plateCode: 'Plate 5.1' },
  { key: 'greenSchoolLab', labelAr: 'معمل الحاسب المدرسي (Green Compute)', labelEn: 'School Computer Lab', plateCode: 'Plate G.1' },
  { key: 'digitalTwinRack', labelAr: 'ممر التبريد لمركز البيانات (Digital Twin)', labelEn: 'Cold-Aisle Rack Bay (Digital Twin)', plateCode: 'Plate G.2' },
  { key: 'wattmeterLab', labelAr: 'محطة قياس الطاقة بالـ Wattmeter', labelEn: 'Workstation Wattmeter Lab', plateCode: 'Plate G.3' },
];

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 220_000 && quality > 0.45) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 260_000) {
          reject(new Error('Compressed image is still too large. Please pick a smaller image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPage: React.FC = () => {
  const {
    lang,
    toggleLang,
    navigateTo,
    siteConfig,
    updateSiteConfig,
    importSiteConfigJson,
    resetSiteConfig,
    publishSiteConfigToDb,
    resolveImage,
  } = useApp();
  const { user, signInWithGoogle, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<StudioTab>('sections');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [isAdminVerified, setIsAdminVerified] = useState<boolean | null>(null);
  const [importText, setImportText] = useState('');
  const [dbStats, setDbStats] = useState<{
    surveys: number | null;
    audits: number | null;
    challenges: number | null;
    twins: number | null;
  }>({ surveys: null, audits: null, challenges: null, twins: null });

  // New Custom Section Draft State
  const [newSecTitleAr, setNewSecTitleAr] = useState('');
  const [newSecTitleEn, setNewSecTitleEn] = useState('');
  const [newSecSubtitleAr, setNewSecSubtitleAr] = useState('');
  const [newSecBodyAr, setNewSecBodyAr] = useState('');
  const [newSecPlacement, setNewSecPlacement] = useState<'home' | 'green'>('home');
  const [newSecImageUrl, setNewSecImageUrl] = useState('');
  const [newSecCaptionAr, setNewSecCaptionAr] = useState('');
  const [newSecRefLabel, setNewSecRefLabel] = useState('');
  const [newSecRefUrl, setNewSecRefUrl] = useState('');

  // Image URL input drafts per plate key
  const [imageUrlDrafts, setImageUrlDrafts] = useState<Record<string, string>>({});

  const flash = (text: string, type: 'ok' | 'err' = 'ok') => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    Promise.all([
      fetch('/api/survey/summary').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/green/summary').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([surveyData, greenData]) => {
        setDbStats({
          surveys: typeof surveyData?.totalResponses === 'number' ? surveyData.totalResponses : null,
          audits: typeof greenData?.metrics?.auditCount === 'number' ? greenData.metrics.auditCount : null,
          challenges:
            typeof greenData?.metrics?.challengeEntryCount === 'number'
              ? greenData.metrics.challengeEntryCount
              : null,
          twins: Array.isArray(greenData?.twinSnapshots) ? greenData.twinSnapshots.length : null,
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setIsAdminVerified(null);
      return;
    }
    let active = true;
    user
      .getIdToken()
      .then((token) =>
        fetch('/api/cms/role', { headers: { Authorization: `Bearer ${token}` } })
      )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) setIsAdminVerified(Boolean(data?.isAdmin));
      })
      .catch(() => {
        if (active) setIsAdminVerified(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handlePublishCloudSql = async () => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    setPublishing(true);
    try {
      const token = await activeUser.getIdToken();
      const res = await publishSiteConfigToDb(token, siteConfig);
      if (res.ok) {
        flash(
          lang === 'ar'
            ? 'تم نشر كافة التعديلات وحفظها في Cloud SQL بنجاح.'
            : 'All changes published to Cloud SQL.'
        );
      } else {
        flash(res.error || 'Publish failed', 'err');
      }
    } finally {
      setPublishing(false);
    }
  };

  const handleMoveChapter = (cid: ChapterId, dir: -1 | 1) => {
    updateSiteConfig((prev) => {
      const order = [...prev.chapterOrder];
      const idx = order.indexOf(cid);
      const targetIdx = idx + dir;
      if (idx < 0 || targetIdx < 0 || targetIdx >= order.length) return prev;
      [order[idx], order[targetIdx]] = [order[targetIdx], order[idx]];
      return { ...prev, chapterOrder: order };
    });
  };

  const handleSoftDeleteChapter = (cid: ChapterId) => {
    updateSiteConfig((prev) => ({
      ...prev,
      deletedChapters: prev.deletedChapters.includes(cid)
        ? prev.deletedChapters
        : [...prev.deletedChapters, cid],
    }));
    flash(lang === 'ar' ? 'تم حذف المحور من الظهور العام (يمكنك استرجاعه في أي وقت).' : 'Chapter removed from public view (recoverable).');
  };

  const handleRestoreChapter = (cid: ChapterId) => {
    updateSiteConfig((prev) => ({
      ...prev,
      deletedChapters: prev.deletedChapters.filter((id) => id !== cid),
    }));
    flash(lang === 'ar' ? 'تمت استعادة المحور إلى الموقع.' : 'Chapter restored.');
  };

  const handleAddCustomSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSecTitleAr.trim().length < 2 || newSecBodyAr.trim().length < 5) {
      flash(
        lang === 'ar'
          ? 'يرجى إدخال عنوان ومحتوى القسم الجديد أولاً.'
          : 'Please enter a title and body for the new section.',
        'err'
      );
      return;
    }
    if (newSecImageUrl.trim() && !isValidClientImageSrc(newSecImageUrl)) {
      flash(
        lang === 'ar'
          ? 'رابط الصورة غير آمن؛ استخدم رابط https:// أو ارفع صورة من الجهاز.'
          : 'Unsafe image URL; use https:// or upload a local file.',
        'err'
      );
      return;
    }

    const newItem: CustomSectionItem = {
      id: `sec_${Date.now()}`,
      title: { ar: newSecTitleAr.trim(), en: newSecTitleEn.trim() || newSecTitleAr.trim() },
      subtitle: { ar: newSecSubtitleAr.trim(), en: newSecSubtitleAr.trim() },
      body: { ar: newSecBodyAr.trim(), en: newSecBodyAr.trim() },
      imageUrl: newSecImageUrl.trim() || undefined,
      imageCaption: newSecCaptionAr.trim()
        ? { ar: newSecCaptionAr.trim(), en: newSecCaptionAr.trim() }
        : undefined,
      referenceLabel: newSecRefLabel.trim() || undefined,
      referenceUrl: newSecRefUrl.trim() || undefined,
      visible: true,
      placement: newSecPlacement,
    };

    updateSiteConfig((prev) => ({
      ...prev,
      customSections: [...(prev.customSections || []), newItem],
    }));

    setNewSecTitleAr('');
    setNewSecTitleEn('');
    setNewSecSubtitleAr('');
    setNewSecBodyAr('');
    setNewSecImageUrl('');
    setNewSecCaptionAr('');
    setNewSecRefLabel('');
    setNewSecRefUrl('');
    flash(lang === 'ar' ? 'تمت إضافة القسم المخصص بنجاح.' : 'Custom section added.');
  };

  const handleMoveCustomSection = (id: string, dir: -1 | 1) => {
    updateSiteConfig((prev) => {
      const list = [...(prev.customSections || [])];
      const idx = list.findIndex((s) => s.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...prev, customSections: list };
    });
  };

  const handleUploadPlateImage = async (key: string, file?: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      updateSiteConfig((prev) => ({
        ...prev,
        imageOverrides: { ...prev.imageOverrides, [key]: dataUrl },
      }));
      flash(lang === 'ar' ? 'تم تحديث الصورة وضغطها بنجاح.' : 'Image uploaded and compressed.');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Image upload error', 'err');
    }
  };

  const handleUploadCustomSectionImage = async (file?: File | null, targetId?: string) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      if (targetId) {
        updateSiteConfig((prev) => ({
          ...prev,
          customSections: prev.customSections.map((s) =>
            s.id === targetId ? { ...s, imageUrl: dataUrl } : s
          ),
        }));
        flash(lang === 'ar' ? 'تم تحديث صورة القسم.' : 'Section image updated.');
      } else {
        setNewSecImageUrl(dataUrl);
        flash(lang === 'ar' ? 'تم تجهيز الصورة للقسم الجديد.' : 'Image attached to draft.');
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Image upload error', 'err');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(siteConfig, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'computing-beyond-studio-config.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    flash(lang === 'ar' ? 'تم تنزيل ملف الإعدادات JSON.' : 'JSON exported.');
  };

  const handleImportJson = () => {
    const res = importSiteConfigJson(importText);
    if (res.ok) {
      setImportText('');
      flash(lang === 'ar' ? 'تم استيراد التعديلات بنجاح.' : 'Config imported.');
    } else {
      flash(res.error || 'Invalid JSON', 'err');
    }
  };

  const navTabs: Array<{
    id: StudioTab;
    ar: string;
    en: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'sections', ar: 'إدارة الأقسام (حذف/إضافة)', en: 'Sections Manager', icon: Layers },
    { id: 'media', ar: 'الصور والوسائط', en: 'Media & Images', icon: ImageIcon },
    { id: 'school', ar: 'المدرسة والمبادرة', en: 'School & Green Texts', icon: Sliders },
    { id: 'team', ar: 'الفريق والمحاور', en: 'Team & Chapters', icon: Users },
    { id: 'sync', ar: 'النشر Cloud SQL والنسخ', en: 'Cloud SQL & Backup', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#0B1016] text-[#E6EDF3]">
      {/* Standalone Distinct Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#212A36] bg-[#111821]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-[#2F4F48] bg-[#142923] text-[#4EC994]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-[#7EE2B8]">
                <span>BACKSTAGE CONTROL STUDIO</span>
                <span>·</span>
                <span>{siteConfig.projectCode}</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-white">
                {lang === 'ar' ? 'لوحة التحكم المنفصلة — خلف الكواليس' : 'Standalone Site Control Studio'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#283342] bg-[#17202B] px-3 py-1.5 text-xs font-medium text-[#C5D1DE] hover:border-[#4EC994] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#4EC994]" />
              <span className="font-mono">{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('report')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#283342] bg-[#17202B] px-3 py-1.5 text-xs font-medium text-[#C5D1DE] hover:border-[#E2B978] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-[#E2B978]" />
              <span>{lang === 'ar' ? 'معاينة PDF' : 'PDF Report'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#283342] bg-[#17202B] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#4EC994] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#4EC994]" />
              <span>{lang === 'ar' ? 'الخروج للموقع العام' : 'Exit to Public Site'}</span>
            </button>

            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublishCloudSql()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[#23865F] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1D704F] disabled:opacity-60 cursor-pointer"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>
                {publishing
                  ? lang === 'ar'
                    ? 'جاري النشر...'
                    : 'Publishing...'
                  : lang === 'ar'
                    ? 'نشر إلى Cloud SQL'
                    : 'Publish to Cloud SQL'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Admin Auth & Status Strip */}
        <div className="flex flex-col gap-3 rounded border border-[#212A36] bg-[#131B24] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-xs">
            <div className="font-semibold text-white">
              {user
                ? `${lang === 'ar' ? 'مسجل الدخول:' : 'Signed in:'} ${user.email || user.displayName}`
                : lang === 'ar'
                  ? 'وضع التحرير المحلي — سجّل الدخول بحساب Google المعتمد للنشر إلى Cloud SQL'
                  : 'Local Edit Mode — Sign in with authorized Google admin to publish to Cloud SQL'}
            </div>
            <div className="text-[#8B98A8]">
              {user && isAdminVerified === true && (
                <span className="text-[#4EC994]">
                  {lang === 'ar'
                    ? '✓ حساب مشرف معتمد — يمكنك مزامنة التغييرات لجميع المستخدمين.'
                    : '✓ Verified Admin — Authorized to publish to Cloud SQL.'}
                </span>
              )}
              {user && isAdminVerified === false && (
                <span className="text-[#E2B978]">
                  {lang === 'ar'
                    ? '⚠ هذا البريد للمعاينة المحلية فقط (غير مدرج في ADMIN_EMAILS للنشر العام).'
                    : '⚠ Local preview only (email not in ADMIN_EMAILS).'}
                </span>
              )}
              {!user && (
                <span>
                  {lang === 'ar'
                    ? 'جميع تعديلاتك تُحفظ لحظيًا على جهازك للمعاينة قبل النشر السحابي.'
                    : 'Edits save immediately in browser storage for preview before cloud publish.'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#2B3748] bg-[#17202B] px-3 py-1.5 text-xs font-medium text-[#C5D1DE] hover:border-[#C18B61] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#2F4F48] bg-[#142923] px-3.5 py-1.5 text-xs font-semibold text-[#7EE2B8] hover:bg-[#1A352E] cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'دخول المشرف عبر Google' : 'Admin Google Sign-In'}</span>
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded border px-4 py-3 text-xs font-semibold ${
              notice.type === 'ok'
                ? 'border-[#2F4F48] bg-[#142923] text-[#7EE2B8]'
                : 'border-[#7C3A3A] bg-[#281518] text-[#F5A8A8]'
            }`}
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Studio Layout: Sidebar Nav + Main Workspace */}
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto rounded border border-[#212A36] bg-[#131B24] p-2">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded px-3 py-2.5 text-start text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#23865F] text-white'
                        : 'text-[#9FB0C3] hover:bg-[#1B2531] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab[lang]}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="lg:col-span-9 space-y-6">
            {/* TAB 1: SECTIONS MANAGER (Toggle, Reorder, Delete, Restore, Add Custom) */}
            {activeTab === 'sections' && (
              <div className="space-y-6">
                {/* Core Sections Visibility */}
                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar'
                      ? 'التحكم في إظهار الأقسام الرئيسية بالصفحة الرئيسية والشريط العلوي'
                      : 'Homepage & Navigation Block Toggles'}
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        { key: 'showGreenCompute', ar: 'مبادرة Green Compute والتوأم الرقمي', en: 'Green Compute & Digital Twin' },
                        { key: 'showTeamSection', ar: 'قسم فريق نَواة البحثي وتوزيع المهام', en: 'Research Team Section' },
                        { key: 'showLabSection', ar: 'المختبر التفاعلي في الرئيسية', en: 'Homepage Interactive Lab' },
                        { key: 'showBaselineTable', ar: 'جدول المؤشرات المرجعية (الجدول 0.1)', en: 'Empirical Baseline Table' },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="flex min-h-[44px] items-center justify-between gap-3 rounded border border-[#24303F] bg-[#0E141C] px-4 py-2.5 text-xs cursor-pointer"
                      >
                        <span className="font-medium text-[#E6EDF3]">{item[lang]}</span>
                        <input
                          type="checkbox"
                          checked={siteConfig[item.key]}
                          onChange={(e) =>
                            updateSiteConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
                          }
                          className="h-4 w-4 accent-[#23865F]"
                        />
                      </label>
                    ))}
                  </div>
                </section>

                {/* Five Chapters Order / Visibility / Soft Delete */}
                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      {lang === 'ar'
                        ? 'ترتيب وحذف واسترجاع المحاور العلمية الخمسة'
                        : 'Core Research Chapters (Order, Visibility & Delete/Restore)'}
                    </h2>
                    <p className="mt-1 text-xs text-[#8B98A8]">
                      {lang === 'ar'
                        ? 'حذف محور يخفيه من شريط التنقل وفهرس الرئيسية بالكامل دون فقدان بياناته، ويمكنك استرجاعه بنقرة واحدة.'
                        : 'Deleting a chapter removes it from navigation and index while preserving data for instant restore.'}
                    </p>
                  </div>

                  <div className="divide-y divide-[#212A36] rounded border border-[#24303F] bg-[#0E141C]">
                    {siteConfig.chapterOrder.map((cid, idx) => {
                      const ch = siteConfig.chapters[cid];
                      const isDeleted = siteConfig.deletedChapters.includes(cid);
                      return (
                        <div
                          key={cid}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono text-[#E2B978]">0{idx + 1}</span>
                              <span className={`font-bold ${isDeleted ? 'line-through text-[#7A8694]' : 'text-white'}`}>
                                {ch.title[lang]}
                              </span>
                              {isDeleted && (
                                <span className="rounded bg-[#3D1D1D] px-2 py-0.5 text-[10px] text-[#F5A8A8]">
                                  {lang === 'ar' ? 'محذوف' : 'Deleted'}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#8B98A8]">{ch.subtitle[lang]}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveChapter(cid, -1)}
                              aria-label="Move up"
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#283342] bg-[#17202B] text-[#C5D1DE] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === siteConfig.chapterOrder.length - 1}
                              onClick={() => handleMoveChapter(cid, 1)}
                              aria-label="Move down"
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#283342] bg-[#17202B] text-[#C5D1DE] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            {isDeleted ? (
                              <button
                                type="button"
                                onClick={() => handleRestoreChapter(cid)}
                                className="inline-flex h-8 items-center gap-1 rounded border border-[#2F4F48] bg-[#142923] px-3 text-xs font-semibold text-[#7EE2B8] cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>{lang === 'ar' ? 'استرجاع' : 'Restore'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSoftDeleteChapter(cid)}
                                className="inline-flex h-8 items-center gap-1 rounded border border-[#5B2B2B] bg-[#281518] px-3 text-xs font-semibold text-[#F5A8A8] hover:bg-[#3A1D21] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{lang === 'ar' ? 'حذف القسم' : 'Delete'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Add New Custom Section */}
                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar' ? 'إضافة قسم جديد بالكامل (مع صورة ومرجع)' : 'Add New Custom Section (with Image & Reference)'}
                  </h2>

                  <form onSubmit={handleAddCustomSection} className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'عنوان القسم (عربي)*' : 'Section Title (AR)*'}
                      </label>
                      <input
                        type="text"
                        required
                        value={newSecTitleAr}
                        onChange={(e) => setNewSecTitleAr(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'عنوان القسم (إنجليزي)' : 'Section Title (EN)'}
                      </label>
                      <input
                        type="text"
                        value={newSecTitleEn}
                        onChange={(e) => setNewSecTitleEn(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'عنوان فرعي / تصنيف' : 'Subtitle / Tag'}
                      </label>
                      <input
                        type="text"
                        value={newSecSubtitleAr}
                        onChange={(e) => setNewSecSubtitleAr(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'مكان الظهور' : 'Target Page Placement'}
                      </label>
                      <select
                        value={newSecPlacement}
                        onChange={(e) => setNewSecPlacement(e.target.value as 'home' | 'green')}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      >
                        <option value="home">{lang === 'ar' ? 'الصفحة الرئيسية' : 'Homepage'}</option>
                        <option value="green">{lang === 'ar' ? 'قسم Green Compute' : 'Green Compute Page'}</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'النص العلمي / المحتوى*' : 'Body Content*'}
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={newSecBodyAr}
                        onChange={(e) => setNewSecBodyAr(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'صورة للقسم (رابط https أو رفع من الجهاز)' : 'Image (https:// URL or File Upload)'}
                      </label>
                      <div className="mt-1 flex gap-2">
                        <input
                          type="text"
                          value={newSecImageUrl}
                          onChange={(e) => setNewSecImageUrl(e.target.value)}
                          placeholder="https://... or upload ->"
                          className="flex-1 rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                        />
                        <label className="inline-flex items-center gap-1 rounded border border-[#2F4F48] bg-[#142923] px-3 py-2 text-xs font-semibold text-[#7EE2B8] cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{lang === 'ar' ? 'رفع' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => void handleUploadCustomSectionImage(e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'شرح الصورة' : 'Image Caption'}
                      </label>
                      <input
                        type="text"
                        value={newSecCaptionAr}
                        onChange={(e) => setNewSecCaptionAr(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'اسم المرجع' : 'Reference Label'}
                      </label>
                      <input
                        type="text"
                        value={newSecRefLabel}
                        onChange={(e) => setNewSecRefLabel(e.target.value)}
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'رابط المرجع (https://)' : 'Reference URL'}
                      </label>
                      <input
                        type="url"
                        value={newSecRefUrl}
                        onChange={(e) => setNewSecRefUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[#23865F] px-5 py-2 text-xs font-bold text-white hover:bg-[#1D704F] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{lang === 'ar' ? 'إضافة القسم الآن' : 'Add Custom Section'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Existing Custom Sections List */}
                  {siteConfig.customSections.length > 0 && (
                    <div className="space-y-3 border-t border-[#212A36] pt-4">
                      <h3 className="text-xs font-bold text-[#7EE2B8]">
                        {lang === 'ar'
                          ? `الأقسام المخصصة المضافة (${siteConfig.customSections.length})`
                          : `Custom Sections (${siteConfig.customSections.length})`}
                      </h3>
                      {siteConfig.customSections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className="space-y-3 rounded border border-[#24303F] bg-[#0E141C] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#E2B978]">
                              #{idx + 1} · {sec.placement === 'home' ? 'Homepage' : 'Green Compute'}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={sec.visible}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    updateSiteConfig((prev) => ({
                                      ...prev,
                                      customSections: prev.customSections.map((s) =>
                                        s.id === sec.id ? { ...s, visible: checked } : s
                                      ),
                                    }));
                                  }}
                                  className="accent-[#23865F]"
                                />
                                <span>{lang === 'ar' ? 'ظاهر' : 'Visible'}</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleMoveCustomSection(sec.id, -1)}
                                className="rounded border border-[#283342] p-1 text-[#C5D1DE] cursor-pointer"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveCustomSection(sec.id, 1)}
                                className="rounded border border-[#283342] p-1 text-[#C5D1DE] cursor-pointer"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSiteConfig((prev) => ({
                                    ...prev,
                                    customSections: prev.customSections.filter((s) => s.id !== sec.id),
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded border border-[#5B2B2B] bg-[#281518] px-2.5 py-1 text-[11px] font-semibold text-[#F5A8A8] cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>{lang === 'ar' ? 'حذف نهائي' : 'Delete'}</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              value={sec.title.ar}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateSiteConfig((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id ? { ...s, title: { ...s.title, ar: val } } : s
                                  ),
                                }));
                              }}
                              className="rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                            />
                            <label className="inline-flex items-center justify-center gap-1.5 rounded border border-[#2F4F48] bg-[#142923] px-3 py-1.5 text-xs font-semibold text-[#7EE2B8] cursor-pointer">
                              <Upload className="h-3.5 w-3.5" />
                              <span>{lang === 'ar' ? 'تغيير / رفع صورة القسم' : 'Upload Section Image'}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                  void handleUploadCustomSectionImage(e.target.files?.[0], sec.id)
                                }
                              />
                            </label>
                            <textarea
                              rows={2}
                              value={sec.body.ar}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateSiteConfig((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((s) =>
                                    s.id === sec.id ? { ...s, body: { ...s.body, ar: val } } : s
                                  ),
                                }));
                              }}
                              className="sm:col-span-2 rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 2: MEDIA & IMAGES MANAGER */}
            {activeTab === 'media' && (
              <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar'
                      ? 'إدارة صور الموقع واللوحات العلمية (استبدال أو رفع صور جديدة)'
                      : 'Site Plates & Media Manager (Replace or Upload Images)'}
                  </h2>
                  <p className="mt-1 text-xs text-[#8B98A8]">
                    {lang === 'ar'
                      ? 'يمكنك رفع صورة مباشرة من جهازك (يتم ضغطها تلقائيًا) أو إدخال رابط https آمن لأي لوحة علمية، ثم حفظها على السحابة عبر زر «نشر إلى Cloud SQL».'
                      : 'Upload a compressed JPEG/PNG/WebP image directly or paste an https:// URL for any visual plate.'}
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {IMAGE_SLOTS.map((slot) => {
                    const fallback = IMAGES[slot.key];
                    const currentSrc = resolveImage(slot.key, fallback);
                    const isOverridden = Boolean(siteConfig.imageOverrides?.[slot.key]);
                    const draft = imageUrlDrafts[slot.key] ?? '';

                    return (
                      <div
                        key={slot.key}
                        className="flex flex-col justify-between gap-3 rounded border border-[#24303F] bg-[#0E141C] p-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-[#E2B978]">{slot.plateCode}</span>
                            {isOverridden && (
                              <span className="rounded bg-[#142923] px-2 py-0.5 text-[10px] font-semibold text-[#7EE2B8]">
                                {lang === 'ar' ? 'صورة مخصصة' : 'Customized'}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-white">
                            {lang === 'ar' ? slot.labelAr : slot.labelEn}
                          </h3>
                          <div className="aspect-[16/9] overflow-hidden rounded border border-[#24303F] bg-[#0B1016]">
                            <img
                              src={currentSrc}
                              alt={slot.labelEn}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex gap-2">
                            <input
                              type="url"
                              value={draft}
                              onChange={(e) =>
                                setImageUrlDrafts((prev) => ({ ...prev, [slot.key]: e.target.value }))
                              }
                              placeholder="https://..."
                              className="flex-1 rounded border border-[#283342] bg-[#131B24] px-2.5 py-1.5 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!isValidClientImageSrc(draft)) {
                                  flash(
                                    lang === 'ar'
                                      ? 'أدخل رابط https:// صالحًا للصورة.'
                                      : 'Enter a valid https:// image URL.',
                                    'err'
                                  );
                                  return;
                                }
                                updateSiteConfig((prev) => ({
                                  ...prev,
                                  imageOverrides: {
                                    ...prev.imageOverrides,
                                    [slot.key]: draft.trim(),
                                  },
                                }));
                                setImageUrlDrafts((prev) => ({ ...prev, [slot.key]: '' }));
                                flash(lang === 'ar' ? 'تم تطبيق رابط الصورة.' : 'Image URL applied.');
                              }}
                              className="rounded border border-[#283342] bg-[#1B2531] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#4EC994] cursor-pointer"
                            >
                              {lang === 'ar' ? 'تطبيق' : 'Apply'}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded border border-[#2F4F48] bg-[#142923] px-3 py-1.5 text-xs font-semibold text-[#7EE2B8] cursor-pointer">
                              <Upload className="h-3.5 w-3.5" />
                              <span>{lang === 'ar' ? 'رفع صورة من الجهاز' : 'Upload File'}</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                  void handleUploadPlateImage(slot.key, e.target.files?.[0])
                                }
                              />
                            </label>

                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateSiteConfig((prev) => {
                                    const nextOverrides = { ...prev.imageOverrides };
                                    delete nextOverrides[slot.key];
                                    return { ...prev, imageOverrides: nextOverrides };
                                  });
                                  flash(lang === 'ar' ? 'تمت استعادة الصورة الأصلية.' : 'Original plate restored.');
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#283342] bg-[#17202B] px-3 py-1.5 text-xs text-[#C5D1DE] hover:border-[#E2B978] cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>{lang === 'ar' ? 'الأصلية' : 'Reset'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* TAB 3: SCHOOL, COVER & GREEN COMPUTE TEXTS */}
            {activeTab === 'school' && (
              <section className="grid gap-5 rounded border border-[#212A36] bg-[#131B24] p-5 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#7EE2B8]">
                    {lang === 'ar' ? 'اسم المدرسة (يظهر في المبادرة والتقرير PDF)' : 'School Name (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.schoolNameAr}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, schoolNameAr: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#7EE2B8]">
                    {lang === 'ar' ? 'اسم المدرسة (إنجليزي)' : 'School Name (English)'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.schoolNameEn}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, schoolNameEn: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9FB0C3]">
                    {lang === 'ar' ? 'اسم المشروع (عربي)' : 'Project Title (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.projectTitleAr}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, projectTitleAr: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9FB0C3]">
                    {lang === 'ar' ? 'تاريخ الدخول المرجعي للمصادر' : 'Reference Access Date'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.referenceAccessDate}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, referenceAccessDate: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#9FB0C3]">
                    {lang === 'ar' ? 'السطر المؤسسي والصف الدراسي' : 'Institutional Grade Line'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.institutionLineAr}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, institutionLineAr: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#9FB0C3]">
                    {lang === 'ar' ? 'عنوان البحث الرئيسي' : 'Main Research Title'}
                  </label>
                  <input
                    type="text"
                    value={siteConfig.heroTitleAr}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, heroTitleAr: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#9FB0C3]">
                    {lang === 'ar' ? 'نبذة الغلاف' : 'Hero Summary'}
                  </label>
                  <textarea
                    rows={3}
                    value={siteConfig.heroSummaryAr}
                    onChange={(e) =>
                      updateSiteConfig((prev) => ({ ...prev, heroSummaryAr: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="md:col-span-2 border-t border-[#212A36] pt-4">
                  <h3 className="mb-3 text-sm font-bold text-[#7EE2B8]">
                    {lang === 'ar' ? 'نصوص مبادرة الحوسبة الخضراء (Green Compute & PDF)' : 'Green Compute & Report Narrative'}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'عنوان المبادرة' : 'Initiative Title'}
                      </label>
                      <input
                        type="text"
                        value={siteConfig.greenInitiativeTitleAr}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({
                            ...prev,
                            greenInitiativeTitleAr: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'أهداف المبادرة' : 'Initiative Objectives'}
                      </label>
                      <textarea
                        rows={3}
                        value={siteConfig.greenObjectivesAr}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({ ...prev, greenObjectivesAr: e.target.value }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'منهجية الحسابات والمعادلات' : 'Equations Methodology'}
                      </label>
                      <textarea
                        rows={3}
                        value={siteConfig.greenMethodologyAr}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({
                            ...prev,
                            greenMethodologyAr: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#9FB0C3]">
                        {lang === 'ar' ? 'التوصيات التنفيذية للإدارة المدرسية' : 'School Administration Recommendations'}
                      </label>
                      <textarea
                        rows={4}
                        value={siteConfig.greenRecommendationsAr}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({
                            ...prev,
                            greenRecommendationsAr: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      flash(lang === 'ar' ? 'تم حفظ النصوص محليًا؛ اضغط «نشر إلى Cloud SQL» للمزامنة الدائمة.' : 'Saved locally; click Publish to persist to Cloud SQL.')
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[#23865F] px-5 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'حفظ محلي' : 'Save Locally'}</span>
                  </button>
                </div>
              </section>
            )}

            {/* TAB 4: TEAM & CHAPTERS COPY */}
            {activeTab === 'team' && (
              <div className="space-y-6">
                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#7EE2B8]">
                        {lang === 'ar' ? 'اسم الفريق العلمي (عربي)' : 'Team Name (AR)'}
                      </label>
                      <input
                        type="text"
                        value={siteConfig.teamNameAr}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({ ...prev, teamNameAr: e.target.value }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#7EE2B8]">
                        {lang === 'ar' ? 'اسم الفريق العلمي (إنجليزي)' : 'Team Name (EN)'}
                      </label>
                      <input
                        type="text"
                        value={siteConfig.teamNameEn}
                        onChange={(e) =>
                          updateSiteConfig((prev) => ({ ...prev, teamNameEn: e.target.value }))
                        }
                        className="mt-1 w-full rounded border border-[#283342] bg-[#0E141C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  {siteConfig.members.map((member, index) => (
                    <div
                      key={member.id}
                      className="grid gap-3 rounded border border-[#24303F] bg-[#0E141C] p-4 md:grid-cols-12"
                    >
                      <div className="space-y-2 md:col-span-4">
                        <span className="font-mono text-xs font-bold text-[#E2B978]">
                          {member.numberLabel} · {member.catalogCode}
                        </span>
                        <input
                          type="text"
                          value={member.nameAr}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateSiteConfig((prev) => ({
                              ...prev,
                              members: prev.members.map((m, i) =>
                                i === index ? { ...m, nameAr: val } : m
                              ),
                            }));
                          }}
                          className="w-full rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs font-bold text-white"
                        />
                        <select
                          value={member.chapterId}
                          onChange={(e) => {
                            const cid = e.target.value as ChapterId;
                            updateSiteConfig((prev) => ({
                              ...prev,
                              members: prev.members.map((m, i) =>
                                i === index ? { ...m, chapterId: cid } : m
                              ),
                            }));
                          }}
                          className="w-full rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                        >
                          <option value="evolution">01. تطور المعالجات</option>
                          <option value="energy">02. الحدود الفيزيائية</option>
                          <option value="demand">03. الطلب الرقمي</option>
                          <option value="servers">04. مقارنة الخوادم</option>
                          <option value="accelerators">05. GPU و TPU</option>
                        </select>
                      </div>

                      <div className="space-y-2 md:col-span-8">
                        <input
                          type="text"
                          value={member.roleTitle.ar}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateSiteConfig((prev) => ({
                              ...prev,
                              members: prev.members.map((m, i) =>
                                i === index
                                  ? { ...m, roleTitle: { ...m.roleTitle, ar: val } }
                                  : m
                              ),
                            }));
                          }}
                          className="w-full rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                        />
                        <textarea
                          rows={2}
                          value={member.workSummary.ar}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateSiteConfig((prev) => ({
                              ...prev,
                              members: prev.members.map((m, i) =>
                                i === index
                                  ? { ...m, workSummary: { ...m.workSummary, ar: val } }
                                  : m
                              ),
                            }));
                          }}
                          className="w-full rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                    </div>
                  ))}
                </section>

                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar' ? 'تعديل عناوين ووصف المحاور العلمية' : 'Edit Research Chapter Titles & Summaries'}
                  </h2>
                  {siteConfig.chapterOrder.map((cid) => {
                    const ch = siteConfig.chapters[cid];
                    return (
                      <div key={cid} className="space-y-2 rounded border border-[#24303F] bg-[#0E141C] p-4">
                        <div className="font-mono text-xs text-[#E2B978]">{cid}</div>
                        <div className="grid gap-3 md:grid-cols-2">
                          <input
                            type="text"
                            value={ch.title.ar}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateSiteConfig((prev) => ({
                                ...prev,
                                chapters: {
                                  ...prev.chapters,
                                  [cid]: { ...prev.chapters[cid], title: { ...prev.chapters[cid].title, ar: val } },
                                },
                              }));
                            }}
                            className="rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={ch.subtitle.ar}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateSiteConfig((prev) => ({
                                ...prev,
                                chapters: {
                                  ...prev.chapters,
                                  [cid]: { ...prev.chapters[cid], subtitle: { ...prev.chapters[cid].subtitle, ar: val } },
                                },
                              }));
                            }}
                            className="rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={ch.deliverables.ar}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateSiteConfig((prev) => ({
                              ...prev,
                              chapters: {
                                ...prev.chapters,
                                [cid]: { ...prev.chapters[cid], deliverables: { ...prev.chapters[cid].deliverables, ar: val } },
                              },
                            }));
                          }}
                          className="w-full rounded border border-[#283342] bg-[#131B24] px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                    );
                  })}
                </section>
              </div>
            )}

            {/* TAB 5: CLOUD SQL SYNC & BACKUP */}
            {activeTab === 'sync' && (
              <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar' ? 'إحصاءات قاعدة البيانات الحية (Cloud SQL)' : 'Live Cloud SQL Metrics'}
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: lang === 'ar' ? 'استجابات الاستبيان الميداني' : 'Survey Responses', val: dbStats.surveys },
                      { label: lang === 'ar' ? 'قياسات معامل المدرسة (Green Audits)' : 'School Lab Audits', val: dbStats.audits },
                      { label: lang === 'ar' ? 'سيناريوهات التوأم الرقمي المحفوظة' : 'Digital Twin Snapshots', val: dbStats.twins },
                      { label: lang === 'ar' ? 'مشاركات التحدي المدرسي الأخضر' : 'Green Challenge Entries', val: dbStats.challenges },
                    ].map((row, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between border-b border-[#212A36] pb-2"
                      >
                        <span className="text-[#9FB0C3]">{row.label}</span>
                        <span className="font-mono text-sm font-bold text-[#4EC994] tabular-nums">
                          {row.val !== null ? row.val : '—'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 space-y-2 text-xs text-[#8B98A8]">
                    <div>
                      {lang === 'ar' ? 'الرابط السري الحصري للوصول:' : 'Exclusive Hidden Route:'}{' '}
                      <span className="font-mono text-[#7EE2B8]">#nawaa-control</span>
                    </div>
                  </div>
                </section>

                <section className="rounded border border-[#212A36] bg-[#131B24] p-5 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    {lang === 'ar' ? 'تصدير واستيراد JSON واستعادة الافتراضي' : 'JSON Backup & Reset'}
                  </h2>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded bg-[#23865F] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'تصدير JSON' : 'Export JSON'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetSiteConfig();
                        flash(lang === 'ar' ? 'تمت استعادة الإعدادات الافتراضية.' : 'Reset to defaults.');
                      }}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded border border-[#7C3A3A] bg-[#281518] px-4 py-2 text-xs font-bold text-[#F5A8A8] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'استعادة الافتراضي' : 'Reset Defaults'}</span>
                    </button>
                  </div>

                  <div className="space-y-2 border-t border-[#212A36] pt-3">
                    <textarea
                      rows={4}
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="{ ... }"
                      className="w-full rounded border border-[#283342] bg-[#0E141C] p-2.5 font-mono text-[11px] text-white"
                    />
                    <button
                      type="button"
                      onClick={handleImportJson}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded border border-[#283342] bg-[#17202B] px-4 py-2 text-xs font-semibold text-white hover:border-[#4EC994] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'استيراد وتطبيق JSON' : 'Import & Apply JSON'}</span>
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
