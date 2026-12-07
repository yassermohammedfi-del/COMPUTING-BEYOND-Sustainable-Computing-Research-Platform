import React from 'react';
import { Language } from '../contexts/AppContext.tsx';

export const TransistorDiagram: React.FC<{ lang: Language }> = ({ lang }) => (
  <figure className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5">
    <svg
      viewBox="0 0 460 240"
      className="h-auto w-full"
      role="img"
      aria-label={lang === 'ar' ? 'مخطط ترانزستور MOSFET' : 'MOSFET Transistor Schematic'}
    >
      <rect
        x="20"
        y="130"
        width="420"
        height="80"
        rx="2"
        className="fill-[#ECE9E2] dark:fill-[#252B30] stroke-[#B8B2A6] dark:stroke-[#3D4650]"
        strokeWidth="1.2"
      />
      <rect
        x="65"
        y="130"
        width="90"
        height="36"
        rx="2"
        className="fill-[#40566B]/15 stroke-[#40566B] dark:stroke-[#78918A]"
        strokeWidth="1.5"
      />
      <rect
        x="305"
        y="130"
        width="90"
        height="36"
        rx="2"
        className="fill-[#40566B]/15 stroke-[#40566B] dark:stroke-[#78918A]"
        strokeWidth="1.5"
      />
      <rect
        x="160"
        y="114"
        width="140"
        height="16"
        rx="1"
        className="fill-[#C18B61]/25 stroke-[#C18B61]"
        strokeWidth="1.2"
      />
      <rect
        x="172"
        y="80"
        width="116"
        height="34"
        rx="2"
        className="fill-[#40566B] stroke-[#252B30] dark:stroke-[#78918A]"
        strokeWidth="1.2"
      />
      <line x1="110" y1="130" x2="110" y2="54" className="stroke-[#252B30] dark:stroke-[#EAE6DD]" strokeWidth="1.8" />
      <line x1="350" y1="130" x2="350" y2="54" className="stroke-[#252B30] dark:stroke-[#EAE6DD]" strokeWidth="1.8" />
      <line x1="230" y1="80" x2="230" y2="36" className="stroke-[#C18B61]" strokeWidth="2.2" />
      <text x="110" y="44" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[11px] font-mono">
        Source (S)
      </text>
      <text x="230" y="26" textAnchor="middle" className="fill-[#C18B61] text-[11px] font-mono font-semibold">
        Gate (G)
      </text>
      <text x="350" y="44" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[11px] font-mono">
        Drain (D)
      </text>
      <text x="230" y="101" textAnchor="middle" className="fill-white text-[10px] font-mono">
        Metal / Poly Gate
      </text>
      <text x="230" y="125" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[9.5px] font-mono">
        Gate Oxide (~1–2 nm)
      </text>
      <text x="110" y="152" textAnchor="middle" className="fill-[#40566B] dark:fill-[#EAE6DD] text-[11px] font-mono">
        n+
      </text>
      <text x="350" y="152" textAnchor="middle" className="fill-[#40566B] dark:fill-[#EAE6DD] text-[11px] font-mono">
        n+
      </text>
      <text x="230" y="185" textAnchor="middle" className="fill-[#565F66] dark:fill-[#A4AAB0] text-[11px] font-mono">
        p-Type Silicon Substrate
      </text>
    </svg>
    <figcaption className="mt-3 text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
      <span className="font-mono font-semibold text-[#40566B] dark:text-[#C18B61] me-1.5">
        {lang === 'ar' ? 'مخطط تقني 1.1' : 'Schematic 1.1'}
      </span>
      {lang === 'ar'
        ? 'بنية ترانزستور المجال (MOSFET): تتحكم البوابة عبر طبقة أكسيد نانومترية في مرور التيار دون حاجة لفتيل تسخين كما في الصمامات.'
        : 'MOSFET cross-section: Gate voltage modulates channel conduction across a nanometer oxide dielectric without heated filaments.'}
    </figcaption>
  </figure>
);

export const MicroprocessorDiagram: React.FC<{ lang: Language }> = ({ lang }) => (
  <figure className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5">
    <svg
      viewBox="0 0 460 240"
      className="h-auto w-full"
      role="img"
      aria-label={lang === 'ar' ? 'معمارية المعالج الدقيق' : 'Microprocessor Architecture Schematic'}
    >
      <rect
        x="24"
        y="20"
        width="412"
        height="200"
        rx="2"
        className="fill-[#ECE9E2] dark:fill-[#252B30] stroke-[#B8B2A6] dark:stroke-[#3D4650]"
        strokeWidth="1.2"
      />
      <rect
        x="46"
        y="40"
        width="170"
        height="72"
        rx="2"
        className="fill-[#40566B]/15 stroke-[#40566B]"
        strokeWidth="1.4"
      />
      <rect
        x="244"
        y="40"
        width="170"
        height="72"
        rx="2"
        className="fill-[#FAF9F6] dark:fill-[#1C2128] stroke-[#78918A]"
        strokeWidth="1.4"
      />
      <rect
        x="46"
        y="132"
        width="110"
        height="68"
        rx="2"
        className="fill-[#FAF9F6] dark:fill-[#1C2128] stroke-[#78918A]"
        strokeWidth="1.4"
      />
      <rect
        x="174"
        y="132"
        width="240"
        height="68"
        rx="2"
        className="fill-[#C18B61]/15 stroke-[#C18B61]"
        strokeWidth="1.4"
      />

      <text x="131" y="72" textAnchor="middle" className="fill-[#40566B] dark:fill-[#EAE6DD] text-[11px] font-mono font-semibold">
        ALU & Execution Units
      </text>
      <text x="131" y="92" textAnchor="middle" className="fill-[#565F66] dark:fill-[#A4AAB0] text-[10px] font-mono">
        Arithmetic / Logic
      </text>

      <text x="329" y="72" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[11px] font-mono font-semibold">
        Control Unit
      </text>
      <text x="329" y="92" textAnchor="middle" className="fill-[#565F66] dark:fill-[#A4AAB0] text-[10px] font-mono">
        Fetch · Decode · Clock
      </text>

      <text x="101" y="164" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[11px] font-mono font-semibold">
        Registers
      </text>
      <text x="101" y="182" textAnchor="middle" className="fill-[#565F66] dark:fill-[#A4AAB0] text-[10px] font-mono">
        Zero-Wait State
      </text>

      <text x="294" y="164" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[11px] font-mono font-semibold">
        L1 / L2 On-Die Cache & Bus
      </text>
      <text x="294" y="182" textAnchor="middle" className="fill-[#565F66] dark:fill-[#A4AAB0] text-[10px] font-mono">
        Data & Instruction Bandwidth
      </text>
    </svg>
    <figcaption className="mt-3 text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
      <span className="font-mono font-semibold text-[#40566B] dark:text-[#C18B61] me-1.5">
        {lang === 'ar' ? 'مخطط تقني 1.2' : 'Schematic 1.2'}
      </span>
      {lang === 'ar'
        ? 'تكامل وحدة الحساب والمنطق ووحدة التحكم والذاكرة المخبئية داخل شريحة سيليكون واحدة لتقليص مسافات نقل الإشارات.'
        : 'Monolithic CPU integration combining ALU, control unit, registers, and on-die cache to minimize interconnect delay.'}
    </figcaption>
  </figure>
);

export const SystolicVsSimtDiagram: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="grid gap-6 md:grid-cols-2">
    <figure className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5">
      <div className="mb-3 text-sm font-semibold text-[#252B30] dark:text-[#EAE6DD]">
        {lang === 'ar' ? 'معمارية GPU (حوسبة متوازية SIMT)' : 'GPU Architecture (SIMT Parallel Cores)'}
      </div>
      <svg viewBox="0 0 340 160" className="h-auto w-full" role="img" aria-label="GPU SIMT Architecture">
        <rect
          x="8"
          y="8"
          width="324"
          height="144"
          rx="2"
          className="fill-[#ECE9E2] dark:fill-[#252B30] stroke-[#B8B2A6] dark:stroke-[#3D4650]"
        />
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={22 + col * 48}
              y={22 + row * 24}
              width="38"
              height="16"
              rx="1"
              className="fill-[#40566B]/20 stroke-[#40566B] dark:stroke-[#78918A]"
              strokeWidth="1"
            />
          ))
        )}
        <rect
          x="22"
          y="122"
          width="296"
          height="18"
          rx="1"
          className="fill-[#FAF9F6] dark:fill-[#1C2128] stroke-[#78918A]"
        />
        <text x="170" y="135" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[10px] font-mono">
          Shared L2 Cache & HBM3 Memory
        </text>
      </svg>
      <figcaption className="mt-3 text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
        {lang === 'ar'
          ? 'آلاف الخيوط المتوازية وأنوية Tensor توفر مرونة عالية للتدريب والاستدلال والمحاكاة العلمية.'
          : 'Thousands of SIMT cores and Tensor units maximize flexibility across training, inference, and HPC.'}
      </figcaption>
    </figure>

    <figure className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5">
      <div className="mb-3 text-sm font-semibold text-[#252B30] dark:text-[#EAE6DD]">
        {lang === 'ar' ? 'معمارية TPU (المصفوفة السيستولية MXU)' : 'TPU Architecture (Systolic Matrix Array)'}
      </div>
      <svg viewBox="0 0 340 160" className="h-auto w-full" role="img" aria-label="TPU Systolic Array Architecture">
        <rect
          x="8"
          y="8"
          width="324"
          height="144"
          rx="2"
          className="fill-[#ECE9E2] dark:fill-[#252B30] stroke-[#B8B2A6] dark:stroke-[#3D4650]"
        />
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <g key={`sys-${row}-${col}`}>
              <rect
                x={82 + col * 46}
                y={22 + row * 24}
                width="28"
                height="16"
                rx="1"
                className="fill-[#C18B61]/25 stroke-[#C18B61]"
                strokeWidth="1.2"
              />
              {col < 3 && (
                <line
                  x1={110 + col * 46}
                  y1={30 + row * 24}
                  x2={128 + col * 46}
                  y2={30 + row * 24}
                  className="stroke-[#40566B] dark:stroke-[#78918A]"
                  strokeWidth="1.2"
                />
              )}
            </g>
          ))
        )}
        <text x="42" y="66" textAnchor="middle" className="fill-[#40566B] dark:fill-[#EAE6DD] text-[10px] font-mono">
          Data Flow →
        </text>
        <rect
          x="22"
          y="122"
          width="296"
          height="18"
          rx="1"
          className="fill-[#FAF9F6] dark:fill-[#1C2128] stroke-[#78918A]"
        />
        <text x="170" y="135" textAnchor="middle" className="fill-[#252B30] dark:fill-[#EAE6DD] text-[10px] font-mono">
          Neighbor-to-Neighbor MAC Pipeline
        </text>
      </svg>
      <figcaption className="mt-3 text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
        {lang === 'ar'
          ? 'تنتقل القيم مباشرة بين وحدات الضرب والجمع لتقليل القراءات المتكررة من الذاكرة وخفض الطاقة لكل عملية.'
          : 'Data moves directly between neighboring MAC units, avoiding repeated SRAM reads and cutting energy per FLOP.'}
      </figcaption>
    </figure>
  </div>
);
