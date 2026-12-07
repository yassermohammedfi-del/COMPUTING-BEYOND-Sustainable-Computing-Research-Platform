import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../contexts/AppContext.tsx';
import { ACCELERATOR_COMPARISON, IMAGES, t } from '../data/researchData.ts';
import { SystolicVsSimtDiagram } from '../components/TechnicalDiagrams.tsx';
import { VisualFrame } from '../components/VisualFrame.tsx';
import { SourceReferenceBar } from '../components/SourceReferenceBar.tsx';

const ACCELERATOR_CHART_DATA = [
  { name: 'CPU (EPYC 9654)', bf16Tflops: 10, tdpWatts: 360, tflopsPerWatt: 0.03 },
  { name: 'Google TPU v5p', bf16Tflops: 459, tdpWatts: 450, tflopsPerWatt: 1.02 },
  { name: 'NVIDIA H100 SXM5', bf16Tflops: 989, tdpWatts: 700, tflopsPerWatt: 1.41 },
];

export const AcceleratorsPage: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();
  const author = siteConfig.members.find((m) => m.chapterId === 'accelerators');

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
          <span className="font-mono font-semibold text-[#C18B61]">
            {lang === 'ar' ? 'المحور البحثي 05' : 'Research Chapter 05'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'ar'
              ? `إعداد: ${author?.nameAr ?? 'زياد'}`
              : `Author: ${author?.nameEn ?? 'Ziad'}`}
          </span>
        </div>
        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {siteConfig.chapters.accelerators.title[lang]}
        </h1>
        <p className="max-w-3xl text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar'
            ? 'دراسة تقنية تقارن بين المعالجات العامة (CPU) ومعالجات الرسوميات (NVIDIA H100 SXM5) ووحدات معالجة الموترات (Google TPU v5p) في كفاءة تنفيذ عمليات الذكاء الاصطناعي والقيود الحرارية والبرمجية.'
            : 'Technical evaluation contrasting general-purpose CPUs with NVIDIA H100 SXM5 and Google TPU v5p on AI matrix throughput, energy per FLOP, memory walls, and deployment constraints.'}
        </p>
      </header>

      {/* Distinct Editorial Layout 5: Hardware Plate + Architectural Thesis */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'التخصص المعماري (Domain-Specific Architecture)' : 'Architectural Specialization Thesis'}
          </p>
          <h2 className="text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'لماذا تتفوق وحدات GPU و TPU على المعالج التقليدي في أعباء الذكاء الاصطناعي؟'
              : 'Why Specialized GPU & TPU Silicon Outperforms General CPUs in AI Workloads'}
          </h2>
          <p className="text-sm leading-8 text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'يخصص المعالج التقليدي (CPU) مساحة كبيرة من السيليكون لوحدات التنبؤ بالتفرع والذاكرة المخبئية الكبيرة لخدمة التعليمات المتسلسلة. على النقيض، توجه وحدات GPU (بمعمارية SIMT وأنوية Tensor) ووحدات TPU (بالمصفوفات السيستولية) معظم الترانزستورات إلى عمليات الضرب والجمع المتوازية (MAC)، مما يرفع الأداء النظري لكل واط بأكثر من ثلاثين ضعفًا في حسابات BF16.'
              : 'General CPUs devote significant die area to branch prediction and deep cache hierarchies for sequential latency. By contrast, GPUs and TPUs dedicate silicon to parallel matrix multiply-accumulate units, boosting theoretical BF16 FLOPS per watt by over an order of magnitude.'}
          </p>
        </div>

        <div className="lg:col-span-5">
          <VisualFrame
            src={resolveImage('gpuModule', IMAGES.gpuModule)}
            figureNumber={lang === 'ar' ? 'لوحة 5.1' : 'Plate 5.1'}
            alt={
              lang === 'ar'
                ? 'وحدة مسرع GPU لمركز البيانات بمشتت نحاسي وموصلات ذهبية'
                : 'Data-center AI GPU tensor accelerator module with precision copper heatsink'
            }
            caption={
              lang === 'ar'
                ? 'وحدة مسرع ذكاء اصطناعي لمركز البيانات: يتطلب تبديد 450–700 واط من حيز شريحة واحدة تصميمات تبريد نحاسية أو سائلة عالية الكفاءة.'
                : 'Data center AI accelerator module: dissipating 450–700 W within a single socket demands high-density copper or liquid thermal plates.'
            }
            aspectClass="aspect-[4/3]"
          />
        </div>
      </section>

      {/* Architectural Diagrams */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
          {lang === 'ar' ? 'المقارنة البنيوية: SIMT (GPU) مقابل المصفوفة السيستولية (TPU)' : 'Structural Contrast: SIMT (GPU) vs. Systolic Array (TPU)'}
        </h2>
        <SystolicVsSimtDiagram lang={lang} />
        <SourceReferenceBar
          sources={[
            { label: 'Google Cloud TPU v5p Docs', url: 'https://cloud.google.com/tpu/docs/v5p' },
            { label: 'NVIDIA H100 Whitepaper', url: 'https://resources.nvidia.com/en-us-tensor-core' },
          ]}
        />
      </section>

      {/* Table 5.1: Comparative Report Table */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'الجدول 5.1' : 'Table 5.1'}
          </p>
          <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'تقرير المواصفات المقارن: CPU مقابل NVIDIA H100 SXM5 مقابل Google TPU v5p'
              : 'Comparative Technical Specifications: CPU vs. NVIDIA H100 SXM5 vs. Google TPU v5p'}
          </h2>
        </div>

        <div className="overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
          <table className="w-full min-w-[700px] text-start text-sm">
            <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-xs text-[#565F66] dark:text-[#A4AAB0]">
              <tr>
                <th className="px-5 py-3 text-start font-semibold">{lang === 'ar' ? 'المعيار' : 'Specification'}</th>
                <th className="px-5 py-3 text-start font-semibold">CPU Reference</th>
                <th className="px-5 py-3 text-start font-semibold">NVIDIA H100 SXM5</th>
                <th className="px-5 py-3 text-start font-semibold">Google TPU v5p</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
              {ACCELERATOR_COMPARISON.map((row, i) => (
                <tr key={i} className="hover:bg-[#F5F3EE] dark:hover:bg-[#232932]">
                  <td className="px-5 py-3.5 font-medium text-[#252B30] dark:text-[#EAE6DD]">
                    {t(row.metric, lang)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#565F66] dark:text-[#A4AAB0]">
                    {row.cpuRef}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#40566B] dark:text-[#C18B61]">
                    {row.gpuH100}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#252B30] dark:text-[#EAE6DD]">
                    {row.tpuV5p}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SourceReferenceBar
          sources={[
            { label: 'NVIDIA H100 SXM5', url: 'https://resources.nvidia.com/en-us-tensor-core' },
            { label: 'Google Cloud TPU v5p', url: 'https://cloud.google.com/tpu/docs/v5p' },
            { label: 'AMD EPYC 9004 Series', url: 'https://www.amd.com/en/products/processors/server/epyc/9004-series.html' },
          ]}
        />
      </section>

      {/* Figures 5.1 & 5.2 */}
      <section className="grid gap-8 lg:grid-cols-2">
        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div>
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'شكل 5.1' : 'Fig. 5.1'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'القدرة الذروية BF16 (TFLOPS) مقابل استهلاك الطاقة (W)'
                : 'Peak Dense BF16 Compute (TFLOPS) vs. TDP (Watts)'}
            </h3>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ACCELERATOR_CHART_DATA} margin={{ top: 10, right: 16, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="name" stroke="#565F66" fontSize={11} />
                <YAxis stroke="#565F66" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#FAF9F6', borderColor: '#D8D3C8', color: '#252B30', fontSize: '12px' }} />
                <Bar dataKey="bf16Tflops" name="Peak Dense BF16 (TFLOPS)" fill="#40566B" radius={[2, 2, 0, 0]} />
                <Bar dataKey="tdpWatts" name="TDP (Watts)" fill="#C18B61" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'مقارنة الأداء الذروي الكثيف (BF16) مقابل سقف الطاقة التصميمي (TDP).'
              : 'Comparison of peak dense BF16 throughput against Thermal Design Power (TDP).'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              { label: 'NVIDIA H100', url: 'https://resources.nvidia.com/en-us-tensor-core' },
              { label: 'Google TPU v5p', url: 'https://cloud.google.com/tpu/docs/v5p' },
              { label: 'AMD EPYC 9004', url: 'https://www.amd.com/en/products/processors/server/epyc/9004-series.html' },
            ]}
          />
        </figure>

        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div>
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'شكل 5.2' : 'Fig. 5.2'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'الكفاءة النظرية الذروية لكل واط (BF16 TFLOPS / Watt)'
                : 'Theoretical Peak Efficiency (BF16 TFLOPS / Watt)'}
            </h3>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ACCELERATOR_CHART_DATA} margin={{ top: 10, right: 16, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="name" stroke="#565F66" fontSize={11} />
                <YAxis stroke="#78918A" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#FAF9F6', borderColor: '#D8D3C8', color: '#252B30', fontSize: '12px' }} />
                <Bar dataKey="tflopsPerWatt" name="BF16 TFLOPS / Watt" fill="#78918A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'تمثل القيم السقف النظري للمواصفات المعلنة (989÷700 ≈ 1.41 و459÷450 ≈ 1.02)؛ وتعتمد الكفاءة الفعلية على عرض نطاق الذاكرة وتجانس المصفوفات.'
              : 'Ratios reflect datasheet peak arithmetic divided by TDP (989/700 ≈ 1.41; 459/450 ≈ 1.02); real-world efficiency depends on memory-bandwidth utilization.'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              { label: 'NVIDIA H100 Specs', url: 'https://resources.nvidia.com/en-us-tensor-core' },
              { label: 'Google TPU v5p Docs', url: 'https://cloud.google.com/tpu/docs/v5p' },
            ]}
          />
        </figure>
      </section>

      {/* Comparative Evaluation & Limitations Report */}
      <section className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-8 space-y-6">
        <div className="space-y-1 border-b border-[#E5E0D6] dark:border-[#252B33] pb-4">
          <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'التقرير الختامي للمحور الخامس' : 'Section 5 Comparative Evaluation Report'}
          </p>
          <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'خلاصة التقييم والقيود التقنية للمسرعات المتخصصة'
              : 'Summary Evaluation & Technical Limitations of GPU / TPU Accelerators'}
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3 text-xs leading-7 text-[#565F66] dark:text-[#B8BEC4]">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'أولًا: جدار الذاكرة (Memory Wall)' : '1. The HBM Memory Wall'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'في مراحل الاستدلال للنماذج اللغوية (LLM Decoding)، غالبًا ما تتوقف الوحدات في انتظار قراءة الأوزان من ذاكرة HBM، ما يجعل استهلاك نقل البيانات أعلى من تكلفة العملية الحسابية نفسها.'
                : 'During LLM autoregressive decoding, compute units stall waiting on HBM reads, making memory data movement dominate energy per token.'}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'ثانيًا: كثافة الطاقة والتبريد' : '2. Rack Power Density & Cooling'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'رفع استهلاك الشريحة الواحدة إلى 450–700 واط ينقل العبء إلى مستوى الخزانة ومركز البيانات، مما يفرض الانتقال إلى التبريد السائل المباشر ويزيد تكلفة البنية التحتية.'
                : '450–700 W per chip drives rack densities beyond air-cooling thresholds, necessitating liquid cooling infrastructure.'}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'ثالثًا: التوازن بين المرونة والتخصص' : '3. Generality vs. Specialization'}
            </h3>
            <p>
              {lang === 'ar'
                ? 'تتميز GPU بمرونة برمجية واسعة عبر CUDA للمحاكاة والرسوميات، بينما تحقق TPU كفاءة عالية عبر الشبكة ثلاثية الأبعاد (3D Torus) في أعباء المصفوفات المتجانسة بشرط توافق المترجم (XLA).'
                : 'GPUs retain broader software portability (CUDA), while TPUs excel in large homogeneous matrix pods via 3D Torus ICI when compiled efficiently through XLA.'}
            </p>
          </div>
        </div>

        <SourceReferenceBar
          sources={[
            { label: 'NVIDIA H100 Whitepaper', url: 'https://resources.nvidia.com/en-us-tensor-core' },
            { label: 'Google Cloud TPU v5p Docs', url: 'https://cloud.google.com/tpu/docs/v5p' },
            { label: 'IEA Energy and AI (2025)', url: 'https://www.iea.org/reports/energy-and-ai' },
          ]}
        />
      </section>
    </div>
  );
};
