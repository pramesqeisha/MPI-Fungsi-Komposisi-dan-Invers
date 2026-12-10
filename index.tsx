import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Rocket, Map, BookOpen, FlaskConical, AlertTriangle, FileCheck, Award,
  Volume2, VolumeX, Play, HelpCircle, Info, CheckCircle2, Unlock,
  ArrowRight, Sparkles, ChevronRight, ChevronLeft, ShieldAlert,
  Cpu, Zap, Compass, Sliders, Calculator, RotateCcw, User, Send,
  Star, Trophy, Check, X, GitMerge, Crown, Shield, Radio
} from 'lucide-react';

// ============================================================================
// KONFIGURASI PALET WARNA, SUIT CREWMATE, & TOPI (HATS) KHAS AMONG US
// ============================================================================
const CREWMATE_COLORS = [
  { id: 'red', name: 'Red', main: '#E84D52', shadow: '#8E1D22', visor: '#9CE3F0', visorShadow: '#49899E' },
  { id: 'cyan', name: 'Cyan', main: '#35D6C5', shadow: '#167A70', visor: '#D6F9FF', visorShadow: '#58A3B5' },
  { id: 'green', name: 'Lime', main: '#55C98A', shadow: '#247549', visor: '#B5F2FF', visorShadow: '#4D95A8' },
  { id: 'yellow', name: 'Yellow', main: '#EAC94D', shadow: '#9E8219', visor: '#B5F2FF', visorShadow: '#4D95A8' },
  { id: 'purple', name: 'Purple', main: '#9271E8', shadow: '#4F3499', visor: '#B5F2FF', visorShadow: '#4D95A8' },
  { id: 'orange', name: 'Orange', main: '#F37D22', shadow: '#9E4608', visor: '#B5F2FF', visorShadow: '#4D95A8' },
  { id: 'pink', name: 'Pink', main: '#ED54BA', shadow: '#992271', visor: '#C2F5FF', visorShadow: '#5497A8' },
];

const CREWMATE_HATS = [
  { id: 'none', name: 'Polos' },
  { id: 'captain', name: 'Kapten' },
  { id: 'crown', name: 'Mahkota' },
  { id: 'leaf', name: 'Tunas Daun' },
  { id: 'horns', name: 'Tanduk' },
  { id: 'chef', name: 'Topi Koki' },
  { id: 'antenna', name: 'Antena' },
];

// ============================================================================
// EFEK SUARA KHAS AMONG US (WEB AUDIO API TANPA ASET EKSTERNAL)
// ============================================================================
function useAmongAudio(enabled) {
  const ctxRef = useRef(null);

  const playSound = (type) => {
    if (!enabled) return;
    try {
      if (!ctxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'click') {
        // Suara klik menu khas game
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.055);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'task_open') {
        // Suara panel task terbuka
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.12);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (type === 'task_complete') {
        // Nada 3-not ikonik Task Complete Among Us
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.09); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.18); // G5
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'emergency') {
        // Suara alarm Emergency Meeting
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(587.33, now + 0.14);
        osc.frequency.setValueAtTime(440, now + 0.28);
        osc.frequency.setValueAtTime(587.33, now + 0.42);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (type === 'victory') {
        // Fanfare Victory
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.11);
        osc.frequency.setValueAtTime(783.99, now + 0.22);
        osc.frequency.setValueAtTime(1046.5, now + 0.33);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.65);
      } else if (type === 'eject') {
        // Nada rendah saat nilai < 70
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.55);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.start(now);
        osc.stop(now + 0.58);
      }
    } catch {
      // Abaikan jika audio diblokir browser
    }
  };

  return playSound;
}

// ============================================================================
// KOMPONEN SVG CREWMATE BERGAYA AMONG US ASLI (OUTLINE TEBAL + TOPI + VISOR)
// ============================================================================
const CrewmateAvatar = ({
  colorId = 'cyan',
  hatId = 'none',
  size = 72,
  floating = false,
  spinSlow = false,
  flip = false,
  badge = '',
  badgeColor = '',
}) => {
  const c = CREWMATE_COLORS.find((item) => item.id === colorId) || CREWMATE_COLORS[1];

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${
        spinSlow ? 'animate-eject-float' : floating ? 'animate-among-float' : ''
      }`}
      style={{ width: size }}
    >
      <div style={{ transform: flip ? 'scaleX(-1)' : 'none', width: '100%' }}>
        <svg viewBox="0 0 120 145" className="w-full h-auto drop-shadow-[0_6px_0_rgba(0,0,0,0.65)]">
          {/* ================= TOPI / HATS KHAS AMONG US ================= */}
          {hatId === 'leaf' && (
            <g>
              <path d="M58 34 Q58 18 54 14" stroke="#000" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M55 18 C40 8, 30 20, 52 24 Z" fill="#55C98A" stroke="#000" strokeWidth="4" />
              <path d="M57 16 C72 6, 84 18, 60 22 Z" fill="#35D6C5" stroke="#000" strokeWidth="4" />
            </g>
          )}
          {hatId === 'crown' && (
            <g>
              <polygon
                points="36,34 34,13 48,23 60,9 72,23 86,13 84,34"
                fill="#EAC94D"
                stroke="#000"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <circle cx="60" cy="24" r="3" fill="#E84D52" />
              <circle cx="45" cy="26" r="2.5" fill="#35D6C5" />
              <circle cx="75" cy="26" r="2.5" fill="#35D6C5" />
            </g>
          )}
          {hatId === 'captain' && (
            <g>
              <path d="M32 33 L88 33 L94 20 L60 13 L26 20 Z" fill="#F2F4F1" stroke="#000" strokeWidth="4.5" strokeLinejoin="round" />
              <rect x="33" y="29" width="54" height="7" rx="2" fill="#17252C" stroke="#000" strokeWidth="3.5" />
              <path d="M52 34 L88 34 L82 40 L52 38 Z" fill="#101719" stroke="#000" strokeWidth="3" />
              <circle cx="60" cy="22" r="4" fill="#EAC94D" stroke="#000" strokeWidth="2" />
            </g>
          )}
          {hatId === 'horns' && (
            <g>
              <path d="M42 35 C30 25, 28 12, 38 10 C38 20, 44 25, 50 32 Z" fill="#E84D52" stroke="#000" strokeWidth="4" />
              <path d="M78 35 C90 25, 92 12, 82 10 C82 20, 76 25, 70 32 Z" fill="#E84D52" stroke="#000" strokeWidth="4" />
            </g>
          )}
          {hatId === 'chef' && (
            <g>
              <path
                d="M38 33 L38 23 C28 21, 28 8, 42 9 C46 2, 74 2, 78 9 C92 8, 92 21, 82 23 L82 33 Z"
                fill="#F2F4F1"
                stroke="#000"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
            </g>
          )}
          {hatId === 'antenna' && (
            <g>
              <line x1="60" y1="33" x2="60" y2="13" stroke="#000" strokeWidth="5" strokeLinecap="round" />
              <circle cx="60" cy="11" r="6" fill="#35D6C5" stroke="#000" strokeWidth="4" />
            </g>
          )}

          {/* ================= RANSEL JETPACK BELAKANG ================= */}
          <rect
            x="14"
            y="52"
            width="21"
            height="52"
            rx="10"
            fill={c.shadow}
            stroke="#000000"
            strokeWidth="5.5"
          />
          <rect x="18" y="56" width="11" height="36" rx="5" fill={c.main} />

          {/* ================= TUBUH BEAN-SHAPED AMONG US ================= */}
          <path
            d="M31 58 C31 24, 92 24, 92 58 L92 118 C92 126, 85 132, 77 132 L71 132 C65 132, 63 126, 63 118 L63 109 L56 109 L56 118 C56 126, 54 132, 48 132 L42 132 C34 132, 31 126, 31 118 Z"
            fill={c.shadow}
            stroke="#000000"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Sorotan Warna Utama Tubuh */}
          <path
            d="M34 57 C34 28, 89 28, 89 57 L89 98 C75 106, 47 106, 34 98 Z"
            fill={c.main}
          />

          {/* ================= VISOR KACA ASTRONAUT ================= */}
          <rect
            x="52"
            y="45"
            width="48"
            height="28"
            rx="14"
            fill={c.visorShadow}
            stroke="#000000"
            strokeWidth="5.5"
          />
          <rect x="56" y="48" width="40" height="18" rx="9" fill={c.visor} />
          {/* Kilau Cahaya Putih Visor */}
          <ellipse cx="81" cy="54" rx="11" ry="4" fill="#FFFFFF" opacity="0.92" />
        </svg>
      </div>

      {badge && (
        <span
          className="mt-0.5 px-2.5 py-0.5 text-[11px] font-among font-bold tracking-wide rounded-md bg-[#101719]/95 border-2 border-black text-[#F2F4F1] shadow-[2px_2px_0_#000] whitespace-nowrap"
          style={badgeColor ? { color: badgeColor } : {}}
        >
          {badge}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// KOMPONEN KOTAK RUMUS MATEMATIKA (HIGH CONTRAST)
// ============================================================================
const MathBox = ({ children, highlight = false, label = '' }) => (
  <div
    className={`my-2.5 px-4 py-3 rounded-xl font-mono text-sm sm:text-base tracking-wide border-2 ${
      highlight
        ? 'bg-[#0C1214] border-[#35D6C5] text-[#35D6C5] shadow-[4px_4px_0_#000]'
        : 'bg-[#0C1214]/90 border-[#36464B] text-[#F2F4F1]'
    }`}
  >
    {label && (
      <div className="text-[11px] font-among uppercase tracking-widest text-[#EAC94D] mb-1">
        {label}
      </div>
    )}
    <div className="overflow-x-auto leading-relaxed">{children}</div>
  </div>
);

// ============================================================================
// KOMPONEN BINGKAI TABLET TASK KHAS AMONG US (BEVEL LOGAM + BAUT + TOMBOL [X])
// ============================================================================
const AmongTaskTablet = ({ title, subtitle, accentColor = '#35D6C5', onClose, children }) => (
  <div className="rounded-3xl bg-[#36464B] p-2 sm:p-3 border-4 border-black shadow-[8px_8px_0_#000] relative">
    {/* Baut Sudut Atas */}
    <div className="flex justify-between items-center px-2 pb-2">
      <div className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full bg-[#17252C] border-2 border-black inline-block" />
        <span className="font-among text-xs sm:text-sm tracking-wider text-[#F2F4F1] uppercase drop-shadow-[1px_1px_0_#000]">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {subtitle && (
          <span
            className="hidden sm:inline-block px-2.5 py-0.5 rounded bg-[#101719] border-2 border-black font-among text-[11px]"
            style={{ color: accentColor }}
          >
            {subtitle}
          </span>
        )}
        {onClose && (
          <button
            onClick={onClose}
            title="Tutup Panel Task"
            className="w-8 h-8 rounded-lg bg-[#E84D52] hover:bg-[#ff5f65] border-2 border-black text-white font-among font-black flex items-center justify-center shadow-[2px_2px_0_#000] active:translate-y-0.5 transition"
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        )}
      </div>
    </div>

    {/* Layar Monitor Gelap di Dalam Tablet */}
    <div className="rounded-2xl bg-[#101719] border-4 border-black p-4 sm:p-7 relative overflow-hidden">
      {/* Efek Garis Scanline Halus */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, #fff, #fff 1px, transparent 1px, transparent 4px)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>

    {/* Baut Sudut Bawah */}
    <div className="flex justify-between items-center px-2 pt-2">
      <span className="w-3.5 h-3.5 rounded-full bg-[#17252C] border-2 border-black inline-block" />
      <span className="text-[10px] font-mono text-[#F2F4F1]/60 tracking-widest">
        SKELD-OS v2.4 • TERMINAL READY
      </span>
      <span className="w-3.5 h-3.5 rounded-full bg-[#17252C] border-2 border-black inline-block" />
    </div>
  </div>
);

// ============================================================================
// DATA EVALUASI FINAL MISSION (10 SOAL LENGKAP)
// ============================================================================
const MC_QUESTIONS = [
  {
    id: 1,
    question: 'Diketahui f(x) = 2x + 1 dan g(x) = x - 3. Hasil (f ∘ g)(x) adalah ....',
    options: [
      { key: 'A', text: '2x + 5' },
      { key: 'B', text: '2x - 5' },
      { key: 'C', text: '2x - 3' },
      { key: 'D', text: 'x - 5' },
      { key: 'E', text: '2x + 3' },
    ],
    answer: 'B',
    explanation: '(f ∘ g)(x) = f(g(x)) = f(x - 3) = 2(x - 3) + 1 = 2x - 6 + 1 = 2x - 5.',
  },
  {
    id: 2,
    question: 'Diketahui f(x) = x² + 1 dan g(x) = 2x. Hasil (g ∘ f)(x) adalah ....',
    options: [
      { key: 'A', text: '2x² + 1' },
      { key: 'B', text: 'x² + 2' },
      { key: 'C', text: '2x² + 2' },
      { key: 'D', text: '2x + 2' },
      { key: 'E', text: 'x² + 1' },
    ],
    answer: 'C',
    explanation: '(g ∘ f)(x) = g(f(x)) = g(x² + 1) = 2(x² + 1) = 2x² + 2.',
  },
  {
    id: 3,
    question: 'Diketahui f(x) = 3x - 6. Invers fungsi tersebut adalah ....',
    options: [
      { key: 'A', text: '(x - 6)/3' },
      { key: 'B', text: '(x + 6)/3' },
      { key: 'C', text: '3x + 6' },
      { key: 'D', text: '3x - 6' },
      { key: 'E', text: '(x + 3)/6' },
    ],
    answer: 'B',
    explanation: 'Misalkan y = 3x - 6 → tukar x dan y: x = 3y - 6 → 3y = x + 6 → y = (x + 6)/3. Jadi f⁻¹(x) = (x + 6)/3.',
  },
  {
    id: 4,
    question: 'Diketahui f(x) = (x + 2)/5. Invers fungsi tersebut adalah ....',
    options: [
      { key: 'A', text: '5x + 2' },
      { key: 'B', text: '5x - 2' },
      { key: 'C', text: '(x - 2)/5' },
      { key: 'D', text: '(x + 2)/5' },
      { key: 'E', text: '5x + 10' },
    ],
    answer: 'B',
    explanation: 'Misalkan y = (x + 2)/5 → tukar x dan y: x = (y + 2)/5 → 5x = y + 2 → y = 5x - 2. Jadi f⁻¹(x) = 5x - 2.',
  },
  {
    id: 5,
    question: 'Diketahui f(x) = x² dengan domain x ≥ 0. Invers fungsi tersebut adalah ....',
    options: [
      { key: 'A', text: '-√x' },
      { key: 'B', text: '√x' },
      { key: 'C', text: 'x²' },
      { key: 'D', text: '2√x' },
      { key: 'E', text: '1/√x' },
    ],
    answer: 'B',
    explanation: 'Karena domain f adalah x ≥ 0, maka range-nya y ≥ 0. Dari x = y² diperoleh y = √x (nilai positif). Jadi f⁻¹(x) = √x.',
  },
  {
    id: 6,
    question: 'Diketahui f(x) = x + 4 dan g(x) = 3x - 2. Nilai (f ∘ g)(2) adalah ....',
    options: [
      { key: 'A', text: '6' },
      { key: 'B', text: '8' },
      { key: 'C', text: '10' },
      { key: 'D', text: '12' },
      { key: 'E', text: '14' },
    ],
    answer: 'B',
    explanation: 'Hitung g(2) terlebih dahulu: g(2) = 3(2) - 2 = 4. Lalu substitusikan ke f: f(4) = 4 + 4 = 8.',
  },
];

const MATCHING_QUESTIONS = [
  {
    id: 7,
    title: 'SOAL 7 – Pasangkan konsep dengan pernyataan atau rumus yang tepat.',
    items: [
      { num: 1, prompt: 'Fungsi komposisi f setelah g.', answer: 'D' },
      { num: 2, prompt: 'Fungsi invers.', answer: 'B' },
      { num: 3, prompt: 'Komposisi tiga fungsi.', answer: 'C' },
      { num: 4, prompt: 'Identitas fungsi dengan inversnya.', answer: 'E' },
      { num: 5, prompt: 'Syarat fungsi memiliki invers sebagai fungsi dari domain ke kodomain.', answer: 'A' },
    ],
    choices: [
      { key: 'A', label: 'A. Bijektif' },
      { key: 'B', label: 'B. f⁻¹(x)' },
      { key: 'C', label: 'C. f(g(h(x)))' },
      { key: 'D', label: 'D. f(g(x))' },
      { key: 'E', label: 'E. f⁻¹(f(x)) = x' },
    ],
    explanation: 'Kunci: 1-D (f(g(x))), 2-B (f⁻¹(x)), 3-C (f(g(h(x)))), 4-E (f⁻¹(f(x)) = x), 5-A (Bijektif).',
  },
  {
    id: 8,
    title: 'SOAL 8 – Pasangkan permasalahan dengan konsep yang tepat.',
    items: [
      { num: 1, prompt: 'Menggabungkan dua proses pengolahan data.', answer: 'B' },
      { num: 2, prompt: 'Membalik proses suatu fungsi.', answer: 'A' },
      { num: 3, prompt: 'Menentukan hasil fungsi setelah fungsi lain dikerjakan.', answer: 'C' },
      { num: 4, prompt: 'Menentukan nilai awal dari hasil akhir suatu proses.', answer: 'D' },
      { num: 5, prompt: 'Menentukan hubungan pencerminan grafik fungsi.', answer: 'E' },
    ],
    choices: [
      { key: 'A', label: 'A. Fungsi invers' },
      { key: 'B', label: 'B. Fungsi komposisi' },
      { key: 'C', label: 'C. Substitusi fungsi' },
      { key: 'D', label: 'D. Proses invers' },
      { key: 'E', label: 'E. Refleksi terhadap garis y = x' },
    ],
    explanation: 'Kunci: 1-B (Fungsi komposisi), 2-A (Fungsi invers), 3-C (Substitusi fungsi), 4-D (Proses invers), 5-E (Refleksi terhadap garis y = x).',
  },
];

const SHORT_ANSWER_QUESTIONS = [
  {
    id: 9,
    question: 'Diketahui f(x) = 2x + 3 dan g(x) = x² - 1. Tentukan nilai (f ∘ g)(2).',
    answer: 9,
    explanation: 'Langkah 1: Hitung g(2) = 2² - 1 = 4 - 1 = 3. Langkah 2: Hitung f(g(2)) = f(3) = 2(3) + 3 = 6 + 3 = 9.',
  },
  {
    id: 10,
    question: 'Diketahui f(x) = 2x + 4 dan g(x) = 3x - 1. Jika hasil akhir (g ∘ f)(x) adalah 35, tentukan nilai input awal x.',
    answer: 4,
    explanation: '(g ∘ f)(x) = 3(2x + 4) - 1 = 6x + 12 - 1 = 6x + 11. Diketahui 6x + 11 = 35 → 6x = 24 → x = 4.',
  },
];

// ============================================================================
// TEMPLATE FUNGSI AMAN UNTUK LABORATORIUM (TANPA EVAL)
// ============================================================================
const COMP_TEMPLATES_F = [
  { id: 'f1', label: 'f(x) = 2x + 3', fn: (x) => 2 * x + 3, expr: (inner) => `2(${inner}) + 3` },
  { id: 'f2', label: 'f(x) = 3x - 1', fn: (x) => 3 * x - 1, expr: (inner) => `3(${inner}) - 1` },
  { id: 'f3', label: 'f(x) = x² + 1', fn: (x) => x * x + 1, expr: (inner) => `(${inner})² + 1` },
  { id: 'f4', label: 'f(x) = x + 4', fn: (x) => x + 4, expr: (inner) => `(${inner}) + 4` },
];

const COMP_TEMPLATES_G = [
  { id: 'g1', label: 'g(x) = x² - 1', fn: (x) => x * x - 1, expr: (inner) => `(${inner})² - 1` },
  { id: 'g2', label: 'g(x) = x - 3', fn: (x) => x - 3, expr: (inner) => `(${inner}) - 3` },
  { id: 'g3', label: 'g(x) = 2x', fn: (x) => 2 * x, expr: (inner) => `2(${inner})` },
  { id: 'g4', label: 'g(x) = x + 2', fn: (x) => x + 2, expr: (inner) => `(${inner}) + 2` },
];

const INVERSE_TEMPLATES = [
  {
    id: 'inv1',
    label: 'f(x) = 2x + 3',
    invLabel: 'f⁻¹(x) = (x - 3) / 2',
    fn: (x) => 2 * x + 3,
    invFn: (y) => (y - 3) / 2,
    steps: [
      '1. Misalkan y = 2x + 3',
      '2. Tukarkan variabel x dan y → x = 2y + 3',
      '3. Pindahkan konstanta: x - 3 = 2y',
      '4. Bagi kedua ruas dengan 2: y = (x - 3) / 2',
      '5. Diperoleh fungsi invers: f⁻¹(x) = (x - 3) / 2 (Domain: x ∈ ℝ)',
    ],
  },
  {
    id: 'inv2',
    label: 'f(x) = 3x - 5',
    invLabel: 'f⁻¹(x) = (x + 5) / 3',
    fn: (x) => 3 * x - 5,
    invFn: (y) => (y + 5) / 3,
    steps: [
      '1. Misalkan y = 3x - 5',
      '2. Tukarkan variabel x dan y → x = 3y - 5',
      '3. Pindahkan konstanta: x + 5 = 3y',
      '4. Bagi kedua ruas dengan 3: y = (x + 5) / 3',
      '5. Diperoleh fungsi invers: f⁻¹(x) = (x + 5) / 3 (Domain: x ∈ ℝ)',
    ],
  },
  {
    id: 'inv3',
    label: 'f(x) = (x + 2) / 4',
    invLabel: 'f⁻¹(x) = 4x - 2',
    fn: (x) => (x + 2) / 4,
    invFn: (y) => 4 * y - 2,
    steps: [
      '1. Misalkan y = (x + 2) / 4',
      '2. Tukarkan variabel x dan y → x = (y + 2) / 4',
      '3. Kalikan kedua ruas dengan 4: 4x = y + 2',
      '4. Kurangi kedua ruas dengan 2: y = 4x - 2',
      '5. Diperoleh fungsi invers: f⁻¹(x) = 4x - 2 (Domain: x ∈ ℝ)',
    ],
  },
  {
    id: 'inv4',
    label: 'f(x) = (2x - 1) / (x + 3), x ≠ -3',
    invLabel: 'f⁻¹(x) = (1 + 3x) / (2 - x), x ≠ 2',
    fn: (x) => (x === -3 ? NaN : (2 * x - 1) / (x + 3)),
    invFn: (y) => (y === 2 ? NaN : (1 + 3 * y) / (2 - y)),
    steps: [
      '1. Misalkan y = (2x - 1) / (x + 3)',
      '2. Tukarkan x dan y → x = (2y - 1) / (y + 3)',
      '3. Kalikan silang: x(y + 3) = 2y - 1 → xy + 3x = 2y - 1',
      '4. Kelompokkan suku bervariabel y: xy - 2y = -1 - 3x → y(x - 2) = -(1 + 3x)',
      '5. Diperoleh: f⁻¹(x) = (1 + 3x) / (2 - x), dengan syarat domain x ≠ 2',
    ],
  },
];

const MIRROR_TEMPLATES = [
  {
    id: 'm1',
    label: 'f(x) = 2x + 1',
    invLabel: 'f⁻¹(x) = (x - 1) / 2',
    domainText: 'Domain: x ∈ ℝ',
    fn: (x) => 2 * x + 1,
    invFn: (x) => (x - 1) / 2,
    minX: -3,
    maxX: 2,
    defaultA: 1,
  },
  {
    id: 'm2',
    label: 'f(x) = 0.5x - 1',
    invLabel: 'f⁻¹(x) = 2x + 2',
    domainText: 'Domain: x ∈ ℝ',
    fn: (x) => 0.5 * x - 1,
    invFn: (x) => 2 * x + 2,
    minX: -4,
    maxX: 2,
    defaultA: 2,
  },
  {
    id: 'm3',
    label: 'f(x) = x² + 1 (x ≥ 0)',
    invLabel: 'f⁻¹(x) = √(x - 1) (x ≥ 1)',
    domainText: 'Domain dibatasi: x ≥ 0 agar bijektif',
    fn: (x) => x * x + 1,
    invFn: (x) => (x >= 1 ? Math.sqrt(x - 1) : NaN),
    minX: 0,
    maxX: 2.2,
    defaultA: 1.5,
  },
];

// ============================================================================
// KOMPONEN UTAMA APLIKASI: AMONG MATH
// ============================================================================
export default function App() {
  // State Persisten di localStorage
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('am_playerName') || 'Crewmate 01');
  const [playerColor, setPlayerColor] = useState(() => localStorage.getItem('am_playerColor') || 'cyan');
  const [playerHat, setPlayerHat] = useState(() => localStorage.getItem('am_playerHat') || 'captain');
  const [completedRooms, setCompletedRooms] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('am_completedRooms')) || [];
    } catch {
      return [];
    }
  });
  const [completedTasks, setCompletedTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('am_completedTasks')) || [];
    } catch {
      return [];
    }
  });
  const [examResult, setExamResult] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('am_examResult')) || null;
    } catch {
      return null;
    }
  });
  const [reflectionData, setReflectionData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('am_reflectionData')) || null;
    } catch {
      return null;
    }
  });

  // State Navigasi & UI
  const [activePage, setActivePage] = useState('HOME');
  const [activeTaskTab, setActiveTaskTab] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [modalOpen, setModalOpen] = useState(null); // 'HOW_TO_PLAY' | 'ABOUT' | 'CUSTOMIZE' | null
  const [toastMsg, setToastMsg] = useState(null);
  const [showEmergencySplash, setShowEmergencySplash] = useState(false);

  const playSound = useAmongAudio(soundEnabled);

  // Simpan Otomatis ke localStorage
  useEffect(() => {
    localStorage.setItem('am_playerName', playerName);
  }, [playerName]);

  useEffect(() => {
    localStorage.setItem('am_playerColor', playerColor);
  }, [playerColor]);

  useEffect(() => {
    localStorage.setItem('am_playerHat', playerHat);
  }, [playerHat]);

  useEffect(() => {
    localStorage.setItem('am_completedRooms', JSON.stringify(completedRooms));
  }, [completedRooms]);

  useEffect(() => {
    localStorage.setItem('am_completedTasks', JSON.stringify(completedTasks));
  }, [completedTasks]);

  useEffect(() => {
    localStorage.setItem('am_examResult', JSON.stringify(examResult));
  }, [examResult]);

  useEffect(() => {
    localStorage.setItem('am_reflectionData', JSON.stringify(reflectionData));
  }, [reflectionData]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Hitung Progres Keseluruhan (5 Misi Utama)
  const missionChecklist = [
    { id: 'T1', label: 'Admin: Upload Data Komposisi', done: completedTasks.includes(1) },
    { id: 'T2', label: 'Electrical: Calibrate Fungsi Invers', done: completedTasks.includes(2) },
    { id: 'T3', label: 'Navigation: Chart Penerapan Harian', done: completedTasks.includes(3) },
    { id: 'LAB', label: 'MedBay/Lab: Uji Mesin & Cermin', done: completedRooms.includes('LAB') },
    { id: 'FINAL', label: 'Cafeteria: Emergency Final Mission', done: examResult !== null },
  ];

  const completedCount = missionChecklist.filter((m) => m.done).length;
  const progressPercent = Math.round((completedCount / missionChecklist.length) * 100);

  const navigateTo = (page) => {
    if (page === 'FINAL') {
      playSound('emergency');
      setShowEmergencySplash(true);
      setTimeout(() => {
        setShowEmergencySplash(false);
      }, 2100);
    } else if (page === 'TASKS' || page === 'LAB') {
      playSound('task_open');
    } else {
      playSound('click');
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteTask = (taskNum, roomId) => {
    playSound('task_complete');
    if (!completedTasks.includes(taskNum)) {
      setCompletedTasks((prev) => [...prev, taskNum]);
    }
    if (roomId && !completedRooms.includes(roomId)) {
      setCompletedRooms((prev) => [...prev, roomId]);
    }
    triggerToast(`TASK COMPLETED! Sistem Sektor 0${taskNum} kembali normal.`);
  };

  const handleResetMission = () => {
    playSound('eject');
    setCompletedRooms([]);
    setCompletedTasks([]);
    setExamResult(null);
    setReflectionData(null);
    localStorage.removeItem('am_completedRooms');
    localStorage.removeItem('am_completedTasks');
    localStorage.removeItem('am_examResult');
    localStorage.removeItem('am_reflectionData');
    setActivePage('HOME');
    triggerToast('Misi di-reset! Kamu kembali ke lobi utama pesawat.');
  };

  const currentCrewColor = CREWMATE_COLORS.find((c) => c.id === playerColor) || CREWMATE_COLORS[1];

  return (
    <div className="min-h-screen bg-[#070B0D] text-[#F2F4F1] font-sans selection:bg-[#35D6C5] selection:text-[#101719] relative overflow-x-hidden">
      {/* ====================================================================
          CUSTOM CSS BERGAYA GAME AMONG US (CARTOON-BOLD & TEXT-STROKE)
      ==================================================================== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Inter:wght@400;500;600;700;800&family=Orbitron:wght@700;800;900&display=swap');
        .font-among { font-family: 'Fredoka', 'Orbitron', sans-serif; }
        .font-orbitron { font-family: 'Orbitron', sans-serif; }
        .font-inter { font-family: 'Inter', sans-serif; }

        .among-title-stroke {
          -webkit-text-stroke: 2px #000000;
          text-shadow: 4px 4px 0px #000000;
        }
        .among-btn {
          border: 3px solid #F2F4F1;
          box-shadow: 0 5px 0 #000000, 0 0 15px rgba(0,0,0,0.6);
          transition: all 0.14s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .among-btn:hover {
          transform: translateY(-2px) scale(1.02);
          border-color: #55C98A;
          box-shadow: 0 7px 0 #000000, 0 0 20px rgba(85, 201, 138, 0.45);
        }
        .among-btn:active {
          transform: translateY(3px) scale(0.98);
          box-shadow: 0 2px 0 #000000;
        }

        @keyframes amongFloat {
          0%, 100% { transform: translateY(0px) rotate(-3deg); }
          50% { transform: translateY(-10px) rotate(3deg); }
        }
        .animate-among-float {
          animation: amongFloat 3.6s ease-in-out infinite;
        }

        @keyframes ejectSpin {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-14px) rotate(180deg); }
          100% { transform: translateY(0px) rotate(360deg); }
        }
        .animate-eject-float {
          animation: ejectSpin 11s linear infinite;
        }

        @keyframes starDrift {
          0% { transform: translateX(0px); opacity: 0.35; }
          50% { opacity: 1; }
          100% { transform: translateX(-25px); opacity: 0.35; }
        }
        .star-drift {
          animation: starDrift 4s ease-in-out infinite alternate;
        }

        @keyframes pulseSiren {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.7; }
        }
        .animate-siren {
          animation: pulseSiren 0.65s ease-in-out infinite;
        }
      `}</style>

      {/* ====================================================================
          LATAR BELAKANG RUANG ANGKASA HITAM PEKAT DENGAN BINTANG PARALLAX
      ==================================================================== */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#06090B]">
        {[
          { top: '6%', left: '8%', s: 3, d: '0s' },
          { top: '14%', left: '28%', s: 2, d: '0.6s' },
          { top: '11%', left: '72%', s: 4, d: '1.2s' },
          { top: '22%', left: '89%', s: 3, d: '0.3s' },
          { top: '31%', left: '15%', s: 4, d: '1.7s' },
          { top: '39%', left: '53%', s: 2, d: '0.9s' },
          { top: '47%', left: '81%', s: 3, d: '2.1s' },
          { top: '56%', left: '11%', s: 2, d: '1.4s' },
          { top: '63%', left: '38%', s: 4, d: '0.5s' },
          { top: '72%', left: '68%', s: 3, d: '1.8s' },
          { top: '81%', left: '22%', s: 3, d: '0.2s' },
          { top: '88%', left: '85%', s: 4, d: '1.1s' },
          { top: '19%', left: '46%', s: 2, d: '2.3s' },
          { top: '75%', left: '92%', s: 2, d: '0.7s' },
          { top: '93%', left: '49%', s: 3, d: '1.6s' },
        ].map((st, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white star-drift"
            style={{
              top: st.top,
              left: st.left,
              width: `${st.s}px`,
              height: `${st.s}px`,
              animationDelay: st.d,
            }}
          />
        ))}
      </div>

      {/* ====================================================================
          SPLASH DRAMATIS "EMERGENCY MEETING!" KHAS AMONG US
      ==================================================================== */}
      {showEmergencySplash && (
        <div
          onClick={() => setShowEmergencySplash(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm cursor-pointer px-4"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle,#E84D52_0%,transparent_65%)] animate-siren pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="px-6 py-2 rounded-full bg-[#E84D52] border-4 border-black font-among font-black text-xs sm:text-sm tracking-widest text-white shadow-[4px_4px_0_#000]">
              CAFETERIA EMERGENCY BUTTON PRESSED!
            </div>
            <CrewmateAvatar colorId="red" hatId="horns" size={120} floating />
            <h1 className="font-among font-black text-4xl sm:text-6xl text-[#E84D52] among-title-stroke tracking-wider">
              EMERGENCY MEETING!
            </h1>
            <p className="font-among text-sm sm:text-lg text-[#F2F4F1]">
              Seluruh Crewmate berkumpul! Selesaikan 10 soal evaluasi untuk menyelamatkan kapal!
            </p>
            <span className="text-xs font-mono text-[#EAC94D]">(Klik layar untuk langsung masuk ke soal)</span>
          </div>
        </div>
      )}

      {/* Toast Task Completed khas Among Us */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#17252C] border-4 border-black shadow-[6px_6px_0_#000] text-[#F2F4F1]">
          <div className="w-8 h-8 rounded-lg bg-[#55C98A] border-2 border-black flex items-center justify-center text-[#101719]">
            <Check className="w-5 h-5 stroke-[3]" />
          </div>
          <div>
            <div className="font-among text-xs text-[#55C98A]">TASK COMPLETED!</div>
            <div className="text-xs sm:text-sm font-semibold">{toastMsg}</div>
          </div>
        </div>
      )}

      {/* ====================================================================
          GAME HUD HEADER & TOP-LEFT TASK CLIPBOARD (KHAS AMONG US)
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-[#101719]/95 backdrop-blur-md border-b-4 border-black shadow-[0_4px_15px_rgba(0,0,0,0.75)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Logo Game Among Math */}
            <button
              onClick={() => navigateTo('HOME')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E84D52] border-2 border-black shadow-[3px_3px_0_#000] flex items-center justify-center group-hover:scale-105 transition">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-among font-black text-base sm:text-lg tracking-wider text-[#F2F4F1] drop-shadow-[2px_2px_0_#000]">
                  AMONG <span className="text-[#E84D52]">MATH</span>
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-[#35D6C5]">
                  THE SKELD • FUNGSI KOMPOSISI & INVERS
                </div>
              </div>
            </button>

            {/* SEGMENTED GREEN TASK BAR KHAS AMONG US */}
            <div className="flex-1 max-w-md mx-2 hidden md:block bg-[#17252C] px-3.5 py-2 rounded-xl border-2 border-black shadow-[3px_3px_0_#000]">
              <div className="flex justify-between items-center text-[11px] font-among tracking-wider mb-1">
                <span className="text-[#55C98A] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> TOTAL TASKS COMPLETED
                </span>
                <span className="text-[#F2F4F1] font-bold">
                  {completedCount}/{missionChecklist.length} ({progressPercent}%)
                </span>
              </div>
              {/* 5 Segmen Kotak Hijau Neon */}
              <div className="grid grid-cols-5 gap-1.5 h-3.5 bg-[#0A0F12] p-1 rounded-md border border-black">
                {missionChecklist.map((m) => (
                  <div
                    key={m.id}
                    title={m.label}
                    className={`h-full rounded-sm transition-all duration-500 ${
                      m.done
                        ? 'bg-[#55C98A] shadow-[0_0_8px_#55C98A]'
                        : 'bg-[#253237]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Badge Pemain & Tombol Audio */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playSound('click');
                  setModalOpen('CUSTOMIZE');
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#17252C] hover:bg-[#233640] border-2 border-black shadow-[3px_3px_0_#000] transition"
                title="Klik untuk ganti warna & topi Crewmate"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border-2 border-black shrink-0"
                  style={{ backgroundColor: currentCrewColor.main }}
                />
                <div className="text-left">
                  <div className="text-xs font-among text-[#F2F4F1] leading-none truncate max-w-[100px] sm:max-w-[135px]">
                    {playerName}
                  </div>
                  <div className="text-[10px] font-bold text-[#55C98A] leading-tight mt-0.5">
                    CREWMATE • EDIT
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2.5 rounded-xl border-2 border-black shadow-[3px_3px_0_#000] transition ${
                  soundEnabled
                    ? 'bg-[#35D6C5] text-[#101719]'
                    : 'bg-[#17252C] text-[#F2F4F1]/70 hover:text-white'
                }`}
                title={soundEnabled ? 'Matikan Efek Suara' : 'Aktifkan Efek Suara'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Segmented Task Bar Versi HP */}
          <div className="mt-2 md:hidden bg-[#17252C] px-2.5 py-1.5 rounded-lg border-2 border-black">
            <div className="flex justify-between text-[10px] font-among text-[#55C98A] mb-1">
              <span>TOTAL TASKS COMPLETED</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="grid grid-cols-5 gap-1 h-2.5 bg-[#0A0F12] p-0.5 rounded">
              {missionChecklist.map((m) => (
                <div
                  key={m.id}
                  className={`h-full rounded-xs ${m.done ? 'bg-[#55C98A]' : 'bg-[#253237]'}`}
                />
              ))}
            </div>
          </div>

          {/* Bar Navigasi Tombol Game */}
          <nav className="mt-2.5 pt-2 border-t-2 border-[#253237] flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'HOME', label: 'LOBBY / HOME', icon: Rocket },
              { id: 'MAP', label: 'SKELD MAP', icon: Map },
              { id: 'TASKS', label: 'LEARNING TASKS', icon: BookOpen },
              { id: 'LAB', label: 'LABORATORY', icon: FlaskConical },
              { id: 'FINAL', label: 'EMERGENCY QUIZ', icon: AlertTriangle, danger: true },
              { id: 'DEBRIEFING', label: 'DEBRIEFING', icon: FileCheck },
              { id: 'REPORT', label: 'MISSION REPORT', icon: Award },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-among text-xs tracking-wide whitespace-nowrap border-2 border-black shadow-[2px_2px_0_#000] transition ${
                    isActive
                      ? item.danger
                        ? 'bg-[#E84D52] text-white'
                        : 'bg-[#35D6C5] text-[#101719]'
                      : 'bg-[#17252C] text-[#F2F4F1] hover:bg-[#263842]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ====================================================================
          TOP-LEFT AMONG US TASK CLIPBOARD (SAAT BERADA DI DALAM KAPAL)
      ==================================================================== */}
      {activePage !== 'HOME' && activePage !== 'REPORT' && (
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <details className="group inline-block w-full sm:w-auto bg-[#2D3B3F]/85 backdrop-blur-md border-2 border-black rounded-xl shadow-[4px_4px_0_#000] text-xs">
            <summary className="cursor-pointer px-3.5 py-2 font-among text-[#F2F4F1] flex items-center justify-between gap-4 list-none">
              <span className="flex items-center gap-2 text-[#EAC94D]">
                <Radio className="w-4 h-4 text-[#55C98A]" />
                DAFTAR TASK KAPAL ({completedCount}/{missionChecklist.length})
              </span>
              <span className="text-[10px] font-mono text-[#35D6C5] group-open:rotate-90 transition-transform">
                ▶
              </span>
            </summary>
            <div className="px-3.5 pb-3 pt-1 border-t border-black/40 space-y-1 font-semibold">
              {missionChecklist.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-center gap-2 ${
                    t.done ? 'text-[#55C98A] line-through opacity-85' : 'text-[#F2F4F1]'
                  }`}
                >
                  <span>{t.done ? '☑' : '☐'}</span>
                  <span>{t.label}</span>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}

      {/* ====================================================================
          KONTEN UTAMA TIAP HALAMAN
      ==================================================================== */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {activePage === 'HOME' && (
          <HomePage
            playerName={playerName}
            setPlayerName={setPlayerName}
            playerColor={playerColor}
            setPlayerColor={setPlayerColor}
            playerHat={playerHat}
            setPlayerHat={setPlayerHat}
            onStart={() => navigateTo('MAP')}
            onOpenModal={(type) => {
              playSound('click');
              setModalOpen(type);
            }}
            playSound={playSound}
            progressPercent={progressPercent}
          />
        )}

        {activePage === 'MAP' && (
          <MissionMapPage
            playerName={playerName}
            playerColor={playerColor}
            playerHat={playerHat}
            completedTasks={completedTasks}
            completedRooms={completedRooms}
            examResult={examResult}
            onEnterRoom={(targetPage, taskTab) => {
              if (taskTab) setActiveTaskTab(taskTab);
              navigateTo(targetPage);
            }}
            onBack={() => navigateTo('HOME')}
          />
        )}

        {activePage === 'TASKS' && (
          <LearningTasksPage
            activeTab={activeTaskTab}
            setActiveTab={(t) => {
              playSound('task_open');
              setActiveTaskTab(t);
            }}
            completedTasks={completedTasks}
            onCompleteTask={handleCompleteTask}
            onGoToLab={() => navigateTo('LAB')}
            onBackToMap={() => navigateTo('MAP')}
          />
        )}

        {activePage === 'LAB' && (
          <LaboratoryPage
            isCompleted={completedRooms.includes('LAB')}
            onCompleteLab={() => {
              playSound('task_complete');
              if (!completedRooms.includes('LAB')) {
                setCompletedRooms((prev) => [...prev, 'LAB']);
              }
              triggerToast('Eksperimen MedBay/Laboratory selesai!');
            }}
            onGoToFinal={() => navigateTo('FINAL')}
            onBackToMap={() => navigateTo('MAP')}
            playSound={playSound}
          />
        )}

        {activePage === 'FINAL' && (
          <FinalMissionPage
            playerName={playerName}
            playerColor={playerColor}
            playerHat={playerHat}
            examResult={examResult}
            onSaveResult={(res) => {
              setExamResult(res);
              if (!completedRooms.includes('EMERGENCY')) {
                setCompletedRooms((prev) => [...prev, 'EMERGENCY']);
              }
            }}
            onGoToDebriefing={() => navigateTo('DEBRIEFING')}
            onBackToMap={() => navigateTo('MAP')}
            playSound={playSound}
          />
        )}

        {activePage === 'DEBRIEFING' && (
          <DebriefingPage
            playerName={playerName}
            playerColor={playerColor}
            playerHat={playerHat}
            reflectionData={reflectionData}
            onSaveReflection={(data) => {
              playSound('task_complete');
              setReflectionData(data);
              triggerToast('Laporan Debriefing berhasil dikirim ke Markas!');
            }}
            onGoToReport={() => navigateTo('REPORT')}
            onBack={() => navigateTo('FINAL')}
          />
        )}

        {activePage === 'REPORT' && (
          <MissionReportPage
            playerName={playerName}
            playerColor={playerColor}
            playerHat={playerHat}
            completedTasks={completedTasks}
            completedRooms={completedRooms}
            examResult={examResult}
            reflectionData={reflectionData}
            progressPercent={progressPercent}
            onReplay={handleResetMission}
            onReviewMaterial={() => navigateTo('TASKS')}
            onBackHome={() => navigateTo('HOME')}
          />
        )}
      </main>

      {/* ====================================================================
          MODAL: HOW TO PLAY, ABOUT MISSION, & CREWMATE CUSTOMIZE
      ==================================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg">
            <AmongTaskTablet
              title={
                modalOpen === 'HOW_TO_PLAY'
                  ? 'HOW TO PLAY – PANDUAN MISI'
                  : modalOpen === 'ABOUT'
                  ? 'MISSION BRIEF – IDENTITAS MPI'
                  : 'WARDROBE – KUSTOMISASI CREWMATE'
              }
              accentColor="#EAC94D"
              onClose={() => setModalOpen(null)}
            >
              {modalOpen === 'HOW_TO_PLAY' && (
                <div className="space-y-3 text-sm text-[#F2F4F1]">
                  <div className="flex items-center gap-3 pb-2 border-b border-[#36464B]">
                    <CrewmateAvatar colorId="cyan" hatId="captain" size={54} />
                    <p className="text-xs sm:text-sm text-[#35D6C5] font-semibold">
                      "Halo Crewmate! Ikuti langkah berikut agar kapal The Skeld tetap mengorbit dengan aman:"
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed">
                    <li><strong className="text-[#EAC94D] font-among">1. CUSTOMIZE SUIT:</strong> Atur nama, warna astronaut, dan topi favoritmu di lobi utama.</li>
                    <li><strong className="text-[#35D6C5] font-among">2. JELAJAHI SKELD MAP:</strong> Masuk ke 5 ruangan pesawat untuk menyelesaikan materi dan simulasi.</li>
                    <li><strong className="text-[#55C98A] font-among">3. TUNTASKAN 3 LEARNING TASKS:</strong> Pelajari fungsi komposisi, invers, dan penerapan sehari-hari.</li>
                    <li><strong className="text-[#9271E8] font-among">4. UJI DI LABORATORY:</strong> Operasikan mesin komposisi, mesin invers, dan cermin grafik y = x.</li>
                    <li><strong className="text-[#E84D52] font-among">5. EMERGENCY MEETING QUIZ:</strong> Kerjakan 10 soal evaluasi, isi Debriefing, dan klaim gelar Crewmate-mu!</li>
                  </ul>
                </div>
              )}

              {modalOpen === 'ABOUT' && (
                <div className="space-y-3 text-xs sm:text-sm text-[#F2F4F1]">
                  <div className="p-3.5 rounded-xl bg-[#17252C] border-2 border-black space-y-1">
                    <p><strong className="text-[#35D6C5]">Judul MPI:</strong> AMONG MATH – Operasi Fungsi: Komposisi dan Invers</p>
                    <p><strong className="text-[#EAC94D]">Mata Pelajaran:</strong> Matematika SMA/MA (Fase F)</p>
                    <p><strong className="text-[#55C98A]">Tema Visual:</strong> Among Us Space Mission – The Skeld Adventure</p>
                  </div>
                  <div className="font-among text-xs text-[#EAC94D] tracking-wider pt-1">
                    TUJUAN PEMBELAJARAN:
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-[#F2F4F1]/90">
                    <li>Memahami konsep dan karakteristik fungsi komposisi dan fungsi invers.</li>
                    <li>Menentukan hasil komposisi dua fungsi atau lebih.</li>
                    <li>Menentukan invers suatu fungsi dan memahami hubungan antara fungsi dan inversnya.</li>
                    <li>Menerapkan konsep fungsi komposisi dan invers fungsi untuk menyelesaikan permasalahan dalam kehidupan sehari-hari.</li>
                  </ol>
                </div>
              )}

              {modalOpen === 'CUSTOMIZE' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-center bg-[#17252C] p-4 rounded-2xl border-2 border-black">
                    <CrewmateAvatar
                      colorId={playerColor}
                      hatId={playerHat}
                      size={88}
                      floating
                      badge={playerName}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-among text-[#EAC94D] mb-1">NAMA CREWMATE</label>
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      maxLength={20}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#17252C] border-2 border-black focus:border-[#35D6C5] outline-none font-bold text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-among text-[#35D6C5] mb-1.5">PILIH WARNA SUIT</label>
                    <div className="grid grid-cols-7 gap-2">
                      {CREWMATE_COLORS.map((col) => (
                        <button
                          key={col.id}
                          onClick={() => {
                            playSound('click');
                            setPlayerColor(col.id);
                          }}
                          className={`h-9 rounded-xl border-2 border-black transition ${
                            playerColor === col.id ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: col.main }}
                          title={col.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-among text-[#55C98A] mb-1.5">PILIH TOPI / AKSESORI (HAT)</label>
                    <div className="grid grid-cols-4 gap-2">
                      {CREWMATE_HATS.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => {
                            playSound('click');
                            setPlayerHat(h.id);
                          }}
                          className={`px-2 py-2 rounded-xl border-2 border-black text-xs font-among transition ${
                            playerHat === h.id
                              ? 'bg-[#55C98A] text-[#101719]'
                              : 'bg-[#17252C] text-[#F2F4F1] hover:bg-[#243640]'
                          }`}
                        >
                          {h.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setModalOpen(null)}
                      className="among-btn px-6 py-2 rounded-xl bg-[#55C98A] text-[#101719] font-among font-bold text-xs"
                    >
                      SELESAI
                    </button>
                  </div>
                </div>
              )}
            </AmongTaskTablet>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HALAMAN 1: MAIN MENU PERSIS LAYAR UTAMA GAME AMONG US
// ============================================================================
function HomePage({
  playerName,
  setPlayerName,
  playerColor,
  setPlayerColor,
  playerHat,
  setPlayerHat,
  onStart,
  onOpenModal,
  playSound,
  progressPercent,
}) {
  return (
    <div className="relative min-h-[78vh] flex flex-col justify-center py-4">
      {/* Crewmate Mengambang di Ruang Angkasa (Background Layer) */}
      <div className="hidden lg:block absolute top-4 left-4 pointer-events-none opacity-90">
        <CrewmateAvatar colorId="red" hatId="horns" size={76} spinSlow badge="f(x)" badgeColor="#E84D52" />
      </div>
      <div className="hidden lg:block absolute top-6 right-8 pointer-events-none opacity-90">
        <CrewmateAvatar colorId="purple" hatId="antenna" size={74} floating flip badge="g(x)" badgeColor="#9271E8" />
      </div>
      <div className="hidden lg:block absolute bottom-4 left-12 pointer-events-none opacity-85">
        <CrewmateAvatar colorId="yellow" hatId="leaf" size={68} floating badge="f⁻¹(x)" badgeColor="#EAC94D" />
      </div>
      <div className="hidden lg:block absolute bottom-6 right-12 pointer-events-none opacity-85">
        <CrewmateAvatar colorId="green" hatId="chef" size={70} spinSlow badge="(f∘g)" badgeColor="#55C98A" />
      </div>

      {/* Konten Utama Tengah ala Layar Judul Among Us */}
      <div className="max-w-4xl mx-auto w-full text-center space-y-6 relative z-10">
        {/* Badge Status */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#17252C] border-2 border-black shadow-[3px_3px_0_#000] text-xs font-among text-[#35D6C5] tracking-widest">
          <Sparkles className="w-4 h-4 text-[#EAC94D]" /> THE SKELD • MATEMATIKA SMA/MA
        </div>

        {/* JUDUL BESAR AMONG MATH DENGAN KARAKTER CREWMATE DI TENGAH */}
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap">
            <h1 className="font-among font-black text-5xl sm:text-7xl tracking-wider text-[#F2F4F1] among-title-stroke">
              AMONG
            </h1>
            <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={78} floating />
            <h1 className="font-among font-black text-5xl sm:text-7xl tracking-wider text-[#E84D52] among-title-stroke">
              MATH
            </h1>
          </div>
          <div className="mt-2 px-5 py-1.5 rounded-xl bg-[#101719]/90 border-2 border-black shadow-[4px_4px_0_#000] font-among font-bold text-base sm:text-xl text-[#35D6C5] tracking-wider">
            OPERASI FUNGSI: KOMPOSISI DAN INVERS
          </div>
        </div>

        {/* Kotak Transmisi Komandan Pesawat */}
        <div className="max-w-2xl mx-auto p-4 sm:p-5 rounded-2xl bg-[#17252C]/95 border-4 border-black shadow-[6px_6px_0_#000] text-left flex flex-col sm:flex-row items-center gap-4">
          <CrewmateAvatar colorId="red" hatId="captain" size={64} />
          <div className="text-xs sm:text-sm text-[#F2F4F1] leading-relaxed">
            <div className="font-among text-[#EAC94D] text-xs tracking-wider mb-1">
              [CAPTAIN RED – INCOMING TRANSMISSION]
            </div>
            "Welcome, Crewmate! Pesawat kita sedang menjalankan misi matematika. Untuk menjaga sistem tetap berjalan, kamu harus menyelesaikan berbagai tugas tentang fungsi komposisi dan invers. Siap menjalankan misi?"
          </div>
        </div>

        {/* Panel Kustomisasi Singkat Crewmate di Lobi */}
        <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-[#101719]/95 border-4 border-black shadow-[6px_6px_0_#000] grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-3 flex flex-col items-center justify-center">
            <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={74} floating badge={playerName} />
          </div>

          <div className="sm:col-span-9 space-y-3 text-left">
            <div>
              <label className="block text-[11px] font-among text-[#35D6C5] mb-1">NAMA CREWMATE:</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
                placeholder="Ketik namamu..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#17252C] border-2 border-black focus:border-[#35D6C5] outline-none font-bold text-sm text-[#F2F4F1]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-among text-[#EAC94D] mb-1">WARNA SUIT:</label>
                <div className="flex flex-wrap gap-1.5">
                  {CREWMATE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        playSound('click');
                        setPlayerColor(c.id);
                      }}
                      title={c.name}
                      className={`w-7 h-7 rounded-lg border-2 border-black transition-transform ${
                        playerColor === c.id ? 'ring-2 ring-white scale-115' : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.main }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-among text-[#55C98A] mb-1">PILIH TOPI (HAT):</label>
                <select
                  value={playerHat}
                  onChange={(e) => {
                    playSound('click');
                    setPlayerHat(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#17252C] border-2 border-black text-xs font-among text-[#F2F4F1]"
                >
                  {CREWMATE_HATS.map((h) => (
                    <option key={h.id} value={h.id}>
                      Topi: {h.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* TOMBOL MENU UTAMA KOTAK KHAS AMONG US (BORDER PUTIH TEBAL) */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={onStart}
            className="among-btn flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#101719] hover:bg-[#55C98A] text-[#F2F4F1] hover:text-[#101719] font-among font-black text-base sm:text-xl tracking-wider"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>{progressPercent > 0 ? 'CONTINUE MISSION' : 'START MISSION'}</span>
          </button>

          <button
            onClick={() => onOpenModal('HOW_TO_PLAY')}
            className="among-btn flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#101719] hover:bg-[#35D6C5] text-[#F2F4F1] hover:text-[#101719] font-among font-bold text-sm sm:text-base tracking-wider"
          >
            <HelpCircle className="w-5 h-5" />
            <span>HOW TO PLAY</span>
          </button>

          <button
            onClick={() => onOpenModal('ABOUT')}
            className="among-btn flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#101719] hover:bg-[#EAC94D] text-[#F2F4F1] hover:text-[#101719] font-among font-bold text-sm sm:text-base tracking-wider"
          >
            <Info className="w-5 h-5" />
            <span>MISSION BRIEF</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HALAMAN 2: MISSION MAP – DENAH PESAWAT "THE SKELD" INTERAKTIF
// ============================================================================
function MissionMapPage({
  playerName,
  playerColor,
  playerHat,
  completedTasks,
  completedRooms,
  examResult,
  onEnterRoom,
  onBack,
}) {
  const rooms = [
    {
      id: 'ADMIN',
      name: 'ADMIN',
      subtitle: 'Task 1: Mengenal Fungsi & Komposisi',
      desc: 'Perbaiki terminal Admin dengan mempelajari relasi fungsi, komposisi dua fungsi (f ∘ g)(x) ≠ (g ∘ f)(x), dan komposisi tiga fungsi.',
      color: '#35D6C5',
      npcColor: 'cyan',
      npcHat: 'antenna',
      npcQuote: 'Halo! Cek mesin fungsi di Admin sebelum ke ruangan berikutnya.',
      icon: Cpu,
      targetPage: 'TASKS',
      taskTab: 1,
      isCompleted: completedTasks.includes(1),
      coords: { x: 210, y: 175 },
    },
    {
      id: 'ELECTRICAL',
      name: 'ELECTRICAL',
      subtitle: 'Task 2: Memahami Fungsi Invers',
      desc: 'Sambungkan kabel daya dengan menguasai syarat fungsi bijektif, pencerminan grafik y = x, 5 langkah invers, & invers kuadrat.',
      color: '#EAC94D',
      npcColor: 'yellow',
      npcHat: 'leaf',
      npcQuote: 'Hati-hati di Electrical! Balikkan arus fungsi dengan rumus invers.',
      icon: Zap,
      targetPage: 'TASKS',
      taskTab: 2,
      isCompleted: completedTasks.includes(2),
      coords: { x: 210, y: 315 },
    },
    {
      id: 'NAVIGATION',
      name: 'NAVIGATION',
      subtitle: 'Task 3: Penerapan Sehari-hari',
      desc: 'Atur jalur kemudi kapal melalui studi kasus mesin produksi, harga & diskon, konversi suhu F–C, dan pengolahan data.',
      color: '#55C98A',
      npcColor: 'green',
      npcHat: 'captain',
      npcQuote: 'Koordinat navigasi butuh perhitungan komposisi & konversi suhu!',
      icon: Compass,
      targetPage: 'TASKS',
      taskTab: 3,
      isCompleted: completedTasks.includes(3),
      coords: { x: 650, y: 245 },
    },
    {
      id: 'LABORATORY',
      name: 'MEDBAY / LAB',
      subtitle: 'Function Laboratory (3 Simulasi)',
      desc: 'Lakukan eksperimen langsung menggunakan Composition Machine, Inverse Machine, dan Function Mirror pada bidang Kartesius.',
      color: '#9271E8',
      npcColor: 'purple',
      npcHat: 'chef',
      npcQuote: 'Selamat datang di Lab! Coba geser slider dan lihat cermin grafik y = x.',
      icon: FlaskConical,
      targetPage: 'LAB',
      taskTab: null,
      isCompleted: completedRooms.includes('LAB'),
      coords: { x: 430, y: 315 },
    },
    {
      id: 'EMERGENCY',
      name: 'CAFETERIA (EMERGENCY)',
      subtitle: 'Final Mission – Evaluasi 10 Soal',
      desc: 'Tekan tombol darurat merah! Selesaikan 6 soal pilihan ganda, 2 soal menjodohkan, dan 2 soal isian numerik.',
      color: '#E84D52',
      npcColor: 'red',
      npcHat: 'horns',
      npcQuote: 'EMERGENCY! Semua Crewmate wajib ikut evaluasi akhir sekarang!',
      icon: AlertTriangle,
      targetPage: 'FINAL',
      taskTab: null,
      isCompleted: examResult !== null,
      coords: { x: 430, y: 145 },
    },
  ];

  const [selectedRoom, setSelectedRoom] = useState(rooms[0]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-among text-[#35D6C5] tracking-widest">THE SKELD SPACESHIP BLUEPRINT</div>
          <h2 className="font-among font-black text-2xl sm:text-3xl text-[#F2F4F1] drop-shadow-[3px_3px_0_#000]">
            MISSION MAP – DENAH KAPAL
          </h2>
        </div>
        <button
          onClick={onBack}
          className="among-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#17252C] text-xs font-among"
        >
          <ChevronLeft className="w-4 h-4" /> BACK TO LOBBY
        </button>
      </div>

      <AmongTaskTablet
        title="THE SKELD TACTICAL MAP"
        subtitle={`POSISI AKTIF: ${selectedRoom.name}`}
        accentColor={selectedRoom.color}
      >
        <div className="space-y-5">
          {/* Denah Pesawat The Skeld Visual SVG + Kartu Interaktif */}
          <div className="bg-[#080D10] rounded-2xl border-2 border-[#36464B] p-3 sm:p-5 overflow-x-auto">
            <svg viewBox="0 0 820 420" className="w-full min-w-[640px] h-auto select-none">
              {/* Siluet Badan Pesawat Luar Angkasa The Skeld */}
              <path
                d="M110 130 L270 110 L350 75 L510 75 L580 120 L740 175 L765 245 L740 315 L580 370 L320 385 L120 355 L85 245 Z"
                fill="#131E24"
                stroke="#36464B"
                strokeWidth="6"
                strokeLinejoin="round"
              />

              {/* Koridor Penghubung Antar Ruangan */}
              <g stroke="#293840" strokeWidth="22" strokeLinecap="round">
                <line x1="210" y1="175" x2="430" y2="145" />
                <line x1="210" y1="175" x2="210" y2="315" />
                <line x1="210" y1="315" x2="430" y2="315" />
                <line x1="430" y1="145" x2="430" y2="315" />
                <line x1="430" y1="145" x2="650" y2="245" />
                <line x1="430" y1="315" x2="650" y2="245" />
              </g>
              <g stroke="#182228" strokeWidth="14" strokeLinecap="round">
                <line x1="210" y1="175" x2="430" y2="145" />
                <line x1="210" y1="175" x2="210" y2="315" />
                <line x1="210" y1="315" x2="430" y2="315" />
                <line x1="430" y1="145" x2="430" y2="315" />
                <line x1="430" y1="145" x2="650" y2="245" />
                <line x1="430" y1="315" x2="650" y2="245" />
              </g>

              {/* Node Ruangan yang Bisa Diklik */}
              {rooms.map((rm) => {
                const isSel = selectedRoom.id === rm.id;
                return (
                  <g
                    key={rm.id}
                    onClick={() => setSelectedRoom(rm)}
                    className="cursor-pointer transition-transform hover:opacity-95"
                  >
                    {/* Kotak Ruangan */}
                    <rect
                      x={rm.coords.x - 82}
                      y={rm.coords.y - 44}
                      width="164"
                      height="88"
                      rx="16"
                      fill={isSel ? '#1E313B' : '#152229'}
                      stroke={isSel ? rm.color : rm.isCompleted ? '#55C98A' : '#4A5E66'}
                      strokeWidth={isSel ? '5' : '3'}
                    />

                    {/* Tanda Seru Kuning (!) Khas Task Among Us */}
                    {!rm.isCompleted && (
                      <g transform={`translate(${rm.coords.x + 68}, ${rm.coords.y - 44})`}>
                        <circle cx="0" cy="0" r="13" fill="#EAC94D" stroke="#000" strokeWidth="2.5" />
                        <text x="0" y="5" textAnchor="middle" fill="#000" fontSize="15" fontWeight="900">
                          !
                        </text>
                      </g>
                    )}
                    {rm.isCompleted && (
                      <g transform={`translate(${rm.coords.x + 68}, ${rm.coords.y - 44})`}>
                        <circle cx="0" cy="0" r="13" fill="#55C98A" stroke="#000" strokeWidth="2.5" />
                        <text x="0" y="5" textAnchor="middle" fill="#000" fontSize="14" fontWeight="900">
                          ✓
                        </text>
                      </g>
                    )}

                    {/* Nama Ruangan */}
                    <text
                      x={rm.coords.x}
                      y={rm.coords.y - 8}
                      textAnchor="middle"
                      fill={rm.color}
                      fontSize="13"
                      fontWeight="900"
                      fontFamily="Fredoka, sans-serif"
                    >
                      {rm.name}
                    </text>

                    {/* Sub-label */}
                    <text
                      x={rm.coords.x}
                      y={rm.coords.y + 12}
                      textAnchor="middle"
                      fill="#F2F4F1"
                      fontSize="10"
                      opacity="0.85"
                    >
                      {rm.isCompleted ? 'TASK SELESAI' : 'KLIK UNTUK PILIH'}
                    </text>

                    {/* Indikator Posisi Pemain */}
                    {isSel && (
                      <g transform={`translate(${rm.coords.x}, ${rm.coords.y + 32})`}>
                        <rect x="-44" y="-9" width="88" height="18" rx="9" fill={rm.color} stroke="#000" strokeWidth="2" />
                        <text x="0" y="4" textAnchor="middle" fill="#101719" fontSize="9.5" fontWeight="900">
                          YOU ARE HERE
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Panel Detail Ruangan Terpilih + NPC Penjaga */}
          <div
            className="p-5 rounded-2xl bg-[#17252C] border-4 border-black shadow-[5px_5px_0_#000] flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <CrewmateAvatar
                colorId={selectedRoom.npcColor}
                hatId={selectedRoom.npcHat}
                size={76}
                floating
                badge="GUARD"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className="font-among font-black text-xl sm:text-2xl drop-shadow-[2px_2px_0_#000]"
                    style={{ color: selectedRoom.color }}
                  >
                    {selectedRoom.name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#101719] border border-black text-[11px] font-among text-[#F2F4F1]">
                    {selectedRoom.isCompleted ? '✓ COMPLETED' : '! ACTIVE TASK'}
                  </span>
                </div>
                <div className="font-bold text-sm text-[#EAC94D]">{selectedRoom.subtitle}</div>
                <p className="text-xs sm:text-sm text-[#F2F4F1]/90 max-w-2xl leading-relaxed">
                  {selectedRoom.desc}
                </p>
                <div className="text-xs italic text-[#35D6C5]">"{selectedRoom.npcQuote}"</div>
              </div>
            </div>

            <button
              onClick={() => onEnterRoom(selectedRoom.targetPage, selectedRoom.taskTab)}
              className="among-btn shrink-0 w-full md:w-auto flex items-center justify-center gap-2 px-7 py-4 rounded-2xl font-among font-black text-sm sm:text-base text-[#101719]"
              style={{ backgroundColor: selectedRoom.color }}
            >
              <span>ENTER ROOM</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </AmongTaskTablet>
    </div>
  );
}

// ============================================================================
// HALAMAN 3: LEARNING TASKS (MATERI INTERAKTIF DALAM TABLET AMONG US)
// ============================================================================
function LearningTasksPage({
  activeTab,
  setActiveTab,
  completedTasks,
  onCompleteTask,
  onGoToLab,
  onBackToMap,
}) {
  const [miniInputX, setMiniInputX] = useState(2);
  const [quickAns1, setQuickAns1] = useState('');
  const [quickAns2, setQuickAns2] = useState('');
  const [quickAns3, setQuickAns3] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-among text-[#35D6C5] tracking-widest">SPACESHIP TASK TERMINALS</div>
          <h2 className="font-among font-black text-2xl sm:text-3xl text-[#F2F4F1] drop-shadow-[3px_3px_0_#000]">
            LEARNING TASKS – MATERI MISI
          </h2>
        </div>
        <button
          onClick={onBackToMap}
          className="among-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#17252C] text-xs font-among"
        >
          <Map className="w-4 h-4" /> SKELD MAP
        </button>
      </div>

      {/* Selector 3 Task Terminal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { num: 1, title: 'TASK 1: FUNGSI KOMPOSISI', room: 'ADMIN ROOM', color: '#35D6C5' },
          { num: 2, title: 'TASK 2: FUNGSI INVERS', room: 'ELECTRICAL ROOM', color: '#EAC94D' },
          { num: 3, title: 'TASK 3: PENERAPAN NYATA', room: 'NAVIGATION ROOM', color: '#55C98A' },
        ].map((t) => {
          const isActive = activeTab === t.num;
          const isDone = completedTasks.includes(t.num);
          return (
            <button
              key={t.num}
              onClick={() => setActiveTab(t.num)}
              className={`p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0_#000] text-left transition flex items-center justify-between ${
                isActive ? 'bg-[#17252C] -translate-y-1' : 'bg-[#101719]/90 opacity-80 hover:opacity-100'
              }`}
              style={isActive ? { borderColor: t.color } : {}}
            >
              <div>
                <div className="text-[11px] font-among tracking-wider" style={{ color: t.color }}>
                  {t.room}
                </div>
                <div className="font-among font-bold text-sm text-[#F2F4F1] mt-0.5">{t.title}</div>
              </div>
              {isDone ? (
                <CheckCircle2 className="w-6 h-6 text-[#55C98A] shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 text-[#F2F4F1]/60 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          TASK 1 – MENGENAL FUNGSI KOMPOSISI DAN INVERS
      ==================================================================== */}
      {activeTab === 1 && (
        <AmongTaskTablet
          title="ADMIN TERMINAL • TASK 01: FUNGSI & KOMPOSISI"
          subtitle="SECTOR 01"
          accentColor="#35D6C5"
          onClose={onBackToMap}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b-2 border-[#253237] pb-4">
              <CrewmateAvatar colorId="cyan" hatId="antenna" size={62} floating />
              <div>
                <span className="text-xs font-among text-[#35D6C5]">ADMIN ROOM • MATERI 01</span>
                <h3 className="font-among font-bold text-xl sm:text-2xl text-[#F2F4F1]">
                  MENGENAL FUNGSI & FUNGSI KOMPOSISI
                </h3>
              </div>
            </div>

            {/* A. Pengertian Fungsi */}
            <div className="space-y-3">
              <h4 className="font-among font-bold text-base sm:text-lg text-[#35D6C5]">
                A. Pengertian Fungsi
              </h4>
              <p className="text-sm sm:text-base text-[#F2F4F1]/95 leading-relaxed">
                <strong>Fungsi</strong> adalah suatu relasi yang memasangkan setiap anggota <strong>domain</strong> dengan <strong>tepat satu</strong> anggota <strong>kodomain</strong>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-[#17252C] border-2 border-black">
                  <span className="font-among text-[#35D6C5] block mb-1">1. DOMAIN</span>
                  Daerah asal (himpunan nilai input x).
                </div>
                <div className="p-3.5 rounded-xl bg-[#17252C] border-2 border-black">
                  <span className="font-among text-[#EAC94D] block mb-1">2. KODOMAIN</span>
                  Daerah kawan tempat pasangan output berada.
                </div>
                <div className="p-3.5 rounded-xl bg-[#17252C] border-2 border-black">
                  <span className="font-among text-[#55C98A] block mb-1">3. RANGE</span>
                  Daerah hasil (himpunan seluruh nilai output f(x)).
                </div>
              </div>

              {/* Mesin Fungsi Interaktif */}
              <div className="p-5 rounded-2xl bg-[#17252C] border-2 border-[#35D6C5] mt-3">
                <div className="text-xs font-among text-[#35D6C5] mb-3 flex flex-wrap justify-between gap-2">
                  <span>MESIN FUNGSI KAPAL: f(x) = 2x + 3</span>
                  <span className="text-[#EAC94D]">Ubah angka input x di bawah!</span>
                </div>
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                  <div className="p-3.5 rounded-xl bg-[#101719] border-2 border-black text-center w-full md:w-44">
                    <div className="text-[11px] font-among text-[#F2F4F1]/70 mb-1">INPUT (x)</div>
                    <input
                      type="number"
                      value={miniInputX}
                      onChange={(e) => setMiniInputX(Number(e.target.value))}
                      className="w-24 text-center font-mono font-bold text-lg px-2 py-1 rounded-lg bg-[#17252C] border-2 border-[#35D6C5] text-[#35D6C5]"
                    />
                  </div>
                  <ArrowRight className="w-6 h-6 text-[#35D6C5] rotate-90 md:rotate-0" />
                  <div className="p-4 rounded-xl bg-[#101719] border-2 border-[#EAC94D] text-center w-full md:w-64">
                    <div className="text-[11px] font-among text-[#EAC94D] mb-1">PROSES FUNGSI</div>
                    <div className="font-mono text-sm sm:text-base font-bold">
                      f({miniInputX}) = 2({miniInputX}) + 3
                    </div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-[#55C98A] rotate-90 md:rotate-0" />
                  <div className="p-3.5 rounded-xl bg-[#101719] border-2 border-[#55C98A] text-center w-full md:w-44">
                    <div className="text-[11px] font-among text-[#55C98A] mb-1">OUTPUT f(x)</div>
                    <div className="font-mono font-black text-2xl text-[#55C98A]">{2 * miniInputX + 3}</div>
                  </div>
                </div>
                <p className="text-xs text-[#F2F4F1]/80 mt-3 text-center">
                  Misalnya jika x = 2, maka f(2) = 2(2) + 3 = 7. Artinya nilai input 2 menghasilkan output 7.
                </p>
              </div>
            </div>

            {/* B. Pengertian Fungsi Komposisi */}
            <div className="space-y-3 pt-4 border-t-2 border-[#253237]">
              <h4 className="font-among font-bold text-base sm:text-lg text-[#35D6C5]">
                B. Pengertian Fungsi Komposisi
              </h4>
              <p className="text-sm sm:text-base text-[#F2F4F1]/90 leading-relaxed">
                <strong>Fungsi komposisi</strong> adalah penggabungan dua fungsi atau lebih sehingga menghasilkan fungsi baru. Fungsi <strong>g</strong> dikerjakan terlebih dahulu, kemudian hasilnya dimasukkan ke fungsi <strong>f</strong>.
              </p>
              <MathBox highlight label="RUMUS & SIFAT KOMPOSISI">
                (f ∘ g)(x) = f(g(x)) &nbsp;&nbsp;|&nbsp;&nbsp; Pada umumnya: (f ∘ g)(x) ≠ (g ∘ f)(x)
              </MathBox>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                  <div className="text-xs font-among text-[#35D6C5] mb-1">CONTOH SOAL 1</div>
                  <p className="text-sm mb-2">
                    Diketahui <span className="font-mono text-[#EAC94D]">f(x) = 2x + 3</span> dan <span className="font-mono text-[#EAC94D]">g(x) = x² - 1</span>. Tentukan <span className="font-mono font-bold">(f ∘ g)(x)</span>.
                  </p>
                  <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl border border-[#36464B]">
                    <div>(f ∘ g)(x) = f(g(x))</div>
                    <div>= f(x² - 1)</div>
                    <div>= 2(x² - 1) + 3</div>
                    <div>= 2x² - 2 + 3</div>
                    <div className="text-[#55C98A] font-bold">Jadi, (f ∘ g)(x) = 2x² + 1</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                  <div className="text-xs font-among text-[#EAC94D] mb-1">CONTOH SOAL 2</div>
                  <p className="text-sm mb-2">
                    Dengan fungsi sama: <span className="font-mono text-[#EAC94D]">f(x) = 2x + 3</span> dan <span className="font-mono text-[#EAC94D]">g(x) = x² - 1</span>. Tentukan <span className="font-mono font-bold">(g ∘ f)(x)</span>.
                  </p>
                  <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl border border-[#36464B]">
                    <div>(g ∘ f)(x) = g(f(x))</div>
                    <div>= (2x + 3)² - 1</div>
                    <div>= 4x² + 12x + 9 - 1</div>
                    <div className="text-[#55C98A] font-bold">Jadi, (g ∘ f)(x) = 4x² + 12x + 8</div>
                  </div>
                </div>
              </div>
            </div>

            {/* C. Komposisi Tiga Fungsi */}
            <div className="space-y-3 pt-4 border-t-2 border-[#253237]">
              <h4 className="font-among font-bold text-base sm:text-lg text-[#35D6C5]">
                C. Komposisi Tiga Fungsi
              </h4>
              <p className="text-sm text-[#F2F4F1]/90">
                Jika terdapat tiga fungsi f, g, dan h: <span className="font-mono text-[#EAC94D] font-bold">(f ∘ g ∘ h)(x) = f(g(h(x)))</span>. Pengerjaan dilakukan dari fungsi paling kanan menuju fungsi paling kiri.
              </p>
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                <div className="text-xs font-among text-[#9271E8] mb-1">CONTOH SOAL 3</div>
                <p className="text-sm mb-2">
                  Diketahui <span className="font-mono">f(x) = x²</span>, <span className="font-mono">g(x) = 2x</span>, dan <span className="font-mono">h(x) = x + 1</span>. Tentukan <span className="font-mono font-bold">(f ∘ g ∘ h)(x)</span>.
                </p>
                <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl">
                  <div>f(g(h(x))) = f(g(x + 1))</div>
                  <div>= f(2(x + 1)) = f(2x + 2)</div>
                  <div>= (2x + 2)² = 4(x + 1)²</div>
                  <div className="text-[#55C98A] font-bold">Jadi, (f ∘ g ∘ h)(x) = 4(x + 1)²</div>
                </div>
              </div>
            </div>

            {/* Mini Checkpoint */}
            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-[#35D6C5]">
              <div className="text-xs font-among text-[#EAC94D] mb-1">MINI TASK VERIFICATION</div>
              <p className="text-sm mb-2">
                Jika <span className="font-mono">f(x) = x + 5</span> dan <span className="font-mono">g(x) = 3x</span>, hitung <span className="font-mono font-bold">(f ∘ g)(2)</span>:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={quickAns1}
                  onChange={(e) => setQuickAns1(e.target.value)}
                  placeholder="Ketik angka..."
                  className="px-3 py-1.5 rounded-lg bg-[#101719] border-2 border-black text-sm font-mono w-36"
                />
                {quickAns1 !== '' && (
                  <span className={`text-xs font-bold ${Number(quickAns1) === 11 ? 'text-[#55C98A]' : 'text-[#E84D52]'}`}>
                    {Number(quickAns1) === 11 ? '✓ Benar! g(2) = 6 → f(6) = 11.' : '✗ Coba hitung g(2) = 3(2) dahulu.'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  onCompleteTask(1, 'ADMIN');
                  setActiveTab(2);
                }}
                className="among-btn flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#55C98A] text-[#101719] font-among font-black text-xs sm:text-sm"
              >
                <CheckCircle2 className="w-4 h-4" /> COMPLETE TASK 1 & LANJUT KE TASK 2
              </button>
            </div>
          </div>
        </AmongTaskTablet>
      )}

      {/* ====================================================================
          TASK 2 – MEMAHAMI FUNGSI INVERS
      ==================================================================== */}
      {activeTab === 2 && (
        <AmongTaskTablet
          title="ELECTRICAL TERMINAL • TASK 02: FUNGSI INVERS"
          subtitle="SECTOR 02"
          accentColor="#EAC94D"
          onClose={onBackToMap}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b-2 border-[#253237] pb-4">
              <CrewmateAvatar colorId="yellow" hatId="leaf" size={62} floating />
              <div>
                <span className="text-xs font-among text-[#EAC94D]">ELECTRICAL ROOM • MATERI 02</span>
                <h3 className="font-among font-bold text-xl sm:text-2xl text-[#F2F4F1]">
                  MEMAHAMI FUNGSI INVERS
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <h4 className="font-among font-bold text-base sm:text-lg text-[#EAC94D]">
                  A. Pengertian Fungsi Invers
                </h4>
                <p className="text-sm sm:text-base text-[#F2F4F1]/95 leading-relaxed">
                  <strong>Fungsi invers</strong> adalah fungsi yang membalikkan proses suatu fungsi sehingga input dan output kembali ke posisi semula. Jika <span className="font-mono">f(a) = b</span>, maka <span className="font-mono font-bold text-[#55C98A]">f⁻¹(b) = a</span>. Fungsi invers dapat ditentukan apabila fungsi bersifat satu-satu dan onto (<strong>bijektif</strong>).
                </p>

                <h4 className="font-among font-bold text-base sm:text-lg text-[#EAC94D] pt-1">
                  B. Hubungan Fungsi dengan Inversnya
                </h4>
                <MathBox highlight label="IDENTITAS FUNGSI & INVERS">
                  f⁻¹(f(x)) = x &nbsp;&nbsp;dan&nbsp;&nbsp; f(f⁻¹(x)) = x
                </MathBox>
                <p className="text-xs sm:text-sm text-[#F2F4F1]/85">
                  Secara grafik, fungsi <span className="font-mono text-[#35D6C5]">f(x)</span> dan inversnya <span className="font-mono text-[#E84D52]">f⁻¹(x)</span> saling merupakan pencerminan terhadap garis <span className="font-mono text-[#EAC94D] font-bold">y = x</span>.
                </p>
              </div>

              {/* Ilustrasi Grafik Pencerminan y = x */}
              <div className="lg:col-span-5 bg-[#17252C] p-4 rounded-2xl border-2 border-black flex flex-col items-center">
                <div className="text-[11px] font-among text-[#35D6C5] mb-2">
                  GRAFIK CERMIN TERHADAP GARIS y = x
                </div>
                <svg viewBox="0 0 240 240" className="w-full max-w-[230px] h-auto bg-[#0B1012] rounded-xl border border-black">
                  <line x1="20" y1="120" x2="220" y2="120" stroke="#36464B" strokeWidth="1.5" />
                  <line x1="120" y1="20" x2="120" y2="220" stroke="#36464B" strokeWidth="1.5" />
                  <line x1="30" y1="210" x2="210" y2="30" stroke="#EAC94D" strokeWidth="2" strokeDasharray="5,4" />
                  <text x="175" y="45" fill="#EAC94D" fontSize="10" fontWeight="bold">y = x</text>
                  <line x1="65" y1="210" x2="165" y2="10" stroke="#35D6C5" strokeWidth="2.5" />
                  <text x="135" y="25" fill="#35D6C5" fontSize="10" fontWeight="bold">f(x)</text>
                  <line x1="30" y1="175" x2="220" y2="80" stroke="#E84D52" strokeWidth="2.5" />
                  <text x="180" y="105" fill="#E84D52" fontSize="10" fontWeight="bold">f⁻¹(x)</text>
                  <line x1="140" y1="60" x2="180" y2="100" stroke="#55C98A" strokeWidth="1.2" strokeDasharray="2,2" />
                  <circle cx="140" cy="60" r="4.5" fill="#35D6C5" />
                  <circle cx="180" cy="100" r="4.5" fill="#E84D52" />
                </svg>
              </div>
            </div>

            {/* C. Langkah Menentukan Fungsi Invers */}
            <div className="space-y-3 pt-4 border-t-2 border-[#253237]">
              <h4 className="font-among font-bold text-base sm:text-lg text-[#EAC94D]">
                C. Langkah Menentukan Fungsi Invers
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                {[
                  '1. Misalkan y = f(x).',
                  '2. Tukarkan posisi x dan y.',
                  '3. Selesaikan persamaan untuk mendapatkan y.',
                  '4. Ganti y dengan f⁻¹(x).',
                  '5. Perhatikan domain dan range fungsi.',
                ].map((step, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#17252C] border-2 border-black font-semibold">
                    {step}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                  <div className="text-xs font-among text-[#35D6C5] mb-1">CONTOH SOAL 4</div>
                  <p className="text-sm mb-2">
                    Diketahui <span className="font-mono text-[#EAC94D]">f(x) = 3x - 5</span>. Tentukan inversnya.
                  </p>
                  <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl">
                    <div>y = 3x - 5 → Tukar x dan y: x = 3y - 5</div>
                    <div>x + 5 = 3y → y = (x + 5)/3</div>
                    <div className="text-[#55C98A] font-bold">Jadi, f⁻¹(x) = (x + 5)/3</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                  <div className="text-xs font-among text-[#EAC94D] mb-1">CONTOH SOAL 5</div>
                  <p className="text-sm mb-2">
                    Diketahui <span className="font-mono text-[#EAC94D]">f(x) = (2x - 1)/(x + 3)</span>, <span className="font-mono">x ≠ -3</span>. Tentukan inversnya.
                  </p>
                  <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl">
                    <div>x = (2y - 1)/(y + 3) → x(y + 3) = 2y - 1</div>
                    <div>xy - 2y = -1 - 3x → y(x - 2) = -(1 + 3x)</div>
                    <div className="text-[#55C98A] font-bold">Jadi, f⁻¹(x) = (1 + 3x)/(2 - x), dengan x ≠ 2</div>
                  </div>
                </div>
              </div>
            </div>

            {/* D. Invers Fungsi Kuadrat */}
            <div className="space-y-3 pt-4 border-t-2 border-[#253237]">
              <h4 className="font-among font-bold text-base sm:text-lg text-[#EAC94D]">
                D. Invers Fungsi Kuadrat
              </h4>
              <p className="text-sm text-[#F2F4F1]/90">
                Fungsi kuadrat tidak selalu mempunyai invers berupa fungsi pada seluruh domain bilangan real. Agar mempunyai invers, <strong>domainnya perlu dibatasi</strong> sehingga fungsi menjadi satu-satu.
              </p>
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                <div className="text-xs font-among text-[#9271E8] mb-1">CONTOH SOAL 6</div>
                <p className="text-sm mb-2">
                  Diketahui <span className="font-mono">f(x) = (x - 2)² + 1</span>, dengan domain <span className="font-mono text-[#EAC94D]">x ≥ 2</span>. Tentukan inversnya.
                </p>
                <div className="font-mono text-xs sm:text-sm space-y-1 bg-[#101719] p-3 rounded-xl">
                  <div>y = (x - 2)² + 1 → y - 1 = (x - 2)²</div>
                  <div>√(y - 1) = x - 2 → x = 2 + √(y - 1)</div>
                  <div className="text-[#55C98A] font-bold">Tukar x dan y: f⁻¹(x) = 2 + √(x - 1), dengan domain invers x ≥ 1</div>
                </div>
              </div>
            </div>

            {/* Mini Checkpoint */}
            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-[#EAC94D]">
              <div className="text-xs font-among text-[#EAC94D] mb-1">MINI TASK VERIFICATION</div>
              <p className="text-sm mb-2">
                Jika <span className="font-mono">f(x) = 4x - 8</span>, hitung nilai <span className="font-mono font-bold">f⁻¹(12)</span>:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={quickAns2}
                  onChange={(e) => setQuickAns2(e.target.value)}
                  placeholder="Ketik angka..."
                  className="px-3 py-1.5 rounded-lg bg-[#101719] border-2 border-black text-sm font-mono w-36"
                />
                {quickAns2 !== '' && (
                  <span className={`text-xs font-bold ${Number(quickAns2) === 5 ? 'text-[#55C98A]' : 'text-[#E84D52]'}`}>
                    {Number(quickAns2) === 5 ? '✓ Tepat! f⁻¹(12) = (12 + 8)/4 = 5.' : '✗ Selesaikan 4x - 8 = 12.'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                onClick={() => setActiveTab(1)}
                className="among-btn px-4 py-2.5 rounded-xl bg-[#17252C] text-xs font-among"
              >
                ← TASK 1
              </button>
              <button
                onClick={() => {
                  onCompleteTask(2, 'ELECTRICAL');
                  setActiveTab(3);
                }}
                className="among-btn flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#EAC94D] text-[#101719] font-among font-black text-xs sm:text-sm"
              >
                <CheckCircle2 className="w-4 h-4" /> COMPLETE TASK 2 & LANJUT KE TASK 3
              </button>
            </div>
          </div>
        </AmongTaskTablet>
      )}

      {/* ====================================================================
          TASK 3 – PENERAPAN DALAM KEHIDUPAN SEHARI-HARI
      ==================================================================== */}
      {activeTab === 3 && (
        <AmongTaskTablet
          title="NAVIGATION TERMINAL • TASK 03: PENERAPAN HARIAN"
          subtitle="SECTOR 03"
          accentColor="#55C98A"
          onClose={onBackToMap}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b-2 border-[#253237] pb-4">
              <CrewmateAvatar colorId="green" hatId="captain" size={62} floating />
              <div>
                <span className="text-xs font-among text-[#55C98A]">NAVIGATION ROOM • MATERI 03</span>
                <h3 className="font-among font-bold text-xl sm:text-2xl text-[#F2F4F1]">
                  PENERAPAN DALAM KEHIDUPAN SEHARI-HARI
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* A. Mesin Produksi */}
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-among text-[#35D6C5]">A. MESIN PRODUKSI</span>
                  <Cpu className="w-5 h-5 text-[#35D6C5]" />
                </div>
                <p className="text-xs sm:text-sm">
                  <strong>Diketahui:</strong> Mesin I: <span className="font-mono text-[#EAC94D]">f(x) = 2x + 5</span>. Mesin II: <span className="font-mono text-[#EAC94D]">g(x) = 3x - 2</span>.
                </p>
                <p className="text-xs sm:text-sm">
                  <strong>Pertanyaan:</strong> Tentukan hasil akhir jika bahan baku awal x = 4 unit.
                </p>
                <div className="font-mono text-xs bg-[#101719] p-3 rounded-xl space-y-1">
                  <div>(g ∘ f)(x) = 3(2x + 5) - 2 = 6x + 13</div>
                  <div>(g ∘ f)(4) = 6(4) + 13 = 37</div>
                </div>
                <div className="text-xs text-[#55C98A] font-bold">Kesimpulan: Hasil akhirnya 37 unit.</div>
              </div>

              {/* B. Harga Barang dan Diskon */}
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-among text-[#EAC94D]">B. HARGA BARANG & DISKON</span>
                  <Calculator className="w-5 h-5 text-[#EAC94D]" />
                </div>
                <p className="text-xs sm:text-sm">
                  <strong>Diketahui:</strong> Harga sebelum diskon <span className="font-mono text-[#EAC94D]">f(x) = x + 10.000</span>, diskon 10% <span className="font-mono text-[#EAC94D]">g(x) = 0,9x</span>.
                </p>
                <p className="text-xs sm:text-sm">
                  <strong>Pertanyaan:</strong> Tentukan harga akhir jika harga awal Rp50.000.
                </p>
                <div className="font-mono text-xs bg-[#101719] p-3 rounded-xl space-y-1">
                  <div>(g ∘ f)(x) = 0,9(x + 10.000)</div>
                  <div>Untuk x = 50.000 → 0,9(60.000) = Rp54.000</div>
                </div>
                <div className="text-xs text-[#55C98A] font-bold">Kesimpulan: Harga akhir adalah Rp54.000.</div>
              </div>

              {/* C. Konversi Suhu */}
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-among text-[#E84D52]">C. KONVERSI SUHU</span>
                  <Sliders className="w-5 h-5 text-[#E84D52]" />
                </div>
                <p className="text-xs sm:text-sm">
                  <strong>Diketahui:</strong> Hubungan Celsius ke Fahrenheit: <span className="font-mono text-[#EAC94D]">F(C) = (9/5)C + 32</span>.
                </p>
                <p className="text-xs sm:text-sm">
                  <strong>Pertanyaan:</strong> Tentukan fungsi invers untuk mengubah Fahrenheit ke Celsius.
                </p>
                <div className="font-mono text-xs bg-[#101719] p-3 rounded-xl space-y-1">
                  <div>F - 32 = (9/5)C → C = (5/9)(F - 32)</div>
                  <div>Jadi, F⁻¹(x) = (5/9)(x - 32)</div>
                </div>
                <div className="text-xs text-[#55C98A] font-bold">Kesimpulan: F⁻¹(x) = (5/9)(x - 32).</div>
              </div>

              {/* D. Sistem Pengolahan Data */}
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-among text-[#9271E8]">D. SISTEM PENGOLAHAN DATA</span>
                  <GitMerge className="w-5 h-5 text-[#9271E8]" />
                </div>
                <p className="text-xs sm:text-sm">
                  <strong>Diketahui:</strong> Tahap I: <span className="font-mono text-[#EAC94D]">f(x) = x + 4</span>. Tahap II: <span className="font-mono text-[#EAC94D]">g(x) = 2x</span>.
                </p>
                <p className="text-xs sm:text-sm">
                  <strong>Pertanyaan:</strong> Jika data awal adalah 6, tentukan hasil akhir.
                </p>
                <div className="font-mono text-xs bg-[#101719] p-3 rounded-xl space-y-1">
                  <div>(g ∘ f)(x) = 2(x + 4) = 2x + 8</div>
                  <div>Untuk x = 6 → 2(6) + 8 = 20</div>
                </div>
                <div className="text-xs text-[#55C98A] font-bold">Kesimpulan: Hasil akhir adalah 20.</div>
              </div>
            </div>

            {/* Mini Checkpoint */}
            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-[#55C98A]">
              <div className="text-xs font-among text-[#55C98A] mb-1">MINI TASK VERIFICATION</div>
              <p className="text-sm mb-2">
                Gunakan <span className="font-mono">F⁻¹(x) = (5/9)(x - 32)</span> untuk mengubah <span className="font-mono font-bold">68°F</span> ke Celsius:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={quickAns3}
                  onChange={(e) => setQuickAns3(e.target.value)}
                  placeholder="Suhu °C..."
                  className="px-3 py-1.5 rounded-lg bg-[#101719] border-2 border-black text-sm font-mono w-36"
                />
                {quickAns3 !== '' && (
                  <span className={`text-xs font-bold ${Number(quickAns3) === 20 ? 'text-[#55C98A]' : 'text-[#E84D52]'}`}>
                    {Number(quickAns3) === 20 ? '✓ Benar! (5/9)(68 - 32) = 20°C.' : '✗ Hitung (5/9)(36).'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                onClick={() => setActiveTab(2)}
                className="among-btn px-4 py-2.5 rounded-xl bg-[#17252C] text-xs font-among"
              >
                ← TASK 2
              </button>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => onCompleteTask(3, 'NAVIGATION')}
                  className="among-btn flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#55C98A] text-[#101719] font-among font-black text-xs sm:text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> COMPLETE TASK 3
                </button>
                <button
                  onClick={onGoToLab}
                  className="among-btn flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#9271E8] text-[#101719] font-among font-black text-xs sm:text-sm"
                >
                  <FlaskConical className="w-4 h-4" /> KE LABORATORY →
                </button>
              </div>
            </div>
          </div>
        </AmongTaskTablet>
      )}
    </div>
  );
}

// ============================================================================
// HALAMAN 4: FUNCTION LABORATORY (3 SIMULASI INTERAKTIF DALAM TABLET)
// ============================================================================
function LaboratoryPage({ isCompleted, onCompleteLab, onGoToFinal, onBackToMap, playSound }) {
  const [labTab, setLabTab] = useState('COMP');

  // 1. Composition Machine
  const [selF, setSelF] = useState(COMP_TEMPLATES_F[0].id);
  const [selG, setSelG] = useState(COMP_TEMPLATES_G[0].id);
  const [compX, setCompX] = useState(2);
  const [compareMode, setCompareMode] = useState(true);

  const fObj = COMP_TEMPLATES_F.find((i) => i.id === selF) || COMP_TEMPLATES_F[0];
  const gObj = COMP_TEMPLATES_G.find((i) => i.id === selG) || COMP_TEMPLATES_G[0];
  const gxVal = gObj.fn(compX);
  const fogVal = fObj.fn(gxVal);
  const fxVal = fObj.fn(compX);
  const gofVal = gObj.fn(fxVal);

  // 2. Inverse Machine
  const [selInv, setSelInv] = useState(INVERSE_TEMPLATES[0].id);
  const [invTestX, setInvTestX] = useState(4);
  const invObj = INVERSE_TEMPLATES.find((i) => i.id === selInv) || INVERSE_TEMPLATES[0];
  const invFx = invObj.fn(invTestX);
  const invBack = Number.isNaN(invFx) ? NaN : invObj.invFn(invFx);

  // 3. Function Mirror
  const [selMirror, setSelMirror] = useState(MIRROR_TEMPLATES[0].id);
  const mirrorObj = MIRROR_TEMPLATES.find((i) => i.id === selMirror) || MIRROR_TEMPLATES[0];
  const [mirrorA, setMirrorA] = useState(mirrorObj.defaultA);
  const [showReflectionPulse, setShowReflectionPulse] = useState(true);

  const handleSelectMirror = (id) => {
    playSound('click');
    setSelMirror(id);
    const found = MIRROR_TEMPLATES.find((m) => m.id === id);
    if (found) setMirrorA(found.defaultA);
  };

  const toSvgX = (x) => 150 + x * 25;
  const toSvgY = (y) => 150 - y * 25;

  const generateCurvePoints = (fn, start, end, step = 0.15) => {
    const pts = [];
    for (let x = start; x <= end + 0.001; x += step) {
      const y = fn(x);
      if (!Number.isNaN(y) && y >= -5.5 && y <= 5.5) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const mirrorB = mirrorObj.fn(mirrorA);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CrewmateAvatar colorId="purple" hatId="chef" size={60} floating />
          <div>
            <div className="text-xs font-among text-[#9271E8] tracking-widest">MEDBAY & RESEARCH LAB</div>
            <h2 className="font-among font-black text-2xl sm:text-3xl text-[#F2F4F1] drop-shadow-[3px_3px_0_#000]">
              FUNCTION LABORATORY
            </h2>
          </div>
        </div>
        <button
          onClick={onBackToMap}
          className="among-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#17252C] text-xs font-among"
        >
          <Map className="w-4 h-4" /> SKELD MAP
        </button>
      </div>

      {/* Selector 3 Mesin Simulasi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { id: 'COMP', title: '1. COMPOSITION MACHINE', desc: 'Aliran g(x) → f(g(x))', color: '#35D6C5' },
          { id: 'INV', title: '2. INVERSE MACHINE', desc: 'Aljabar & Uji f⁻¹(f(x)) = x', color: '#EAC94D' },
          { id: 'MIRROR', title: '3. FUNCTION MIRROR', desc: 'Grafik Cermin Garis y = x', color: '#E84D52' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              playSound('task_open');
              setLabTab(tab.id);
            }}
            className={`p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0_#000] text-left transition ${
              labTab === tab.id ? 'bg-[#17252C] -translate-y-1' : 'bg-[#101719]/90 opacity-80 hover:opacity-100'
            }`}
            style={labTab === tab.id ? { borderColor: tab.color } : {}}
          >
            <div className="font-among font-bold text-sm" style={{ color: tab.color }}>
              {tab.title}
            </div>
            <div className="text-xs text-[#F2F4F1]/80 mt-0.5">{tab.desc}</div>
          </button>
        ))}
      </div>

      <AmongTaskTablet
        title={
          labTab === 'COMP'
            ? 'SIMULATION 01 • COMPOSITION MACHINE'
            : labTab === 'INV'
            ? 'SIMULATION 02 • INVERSE MACHINE'
            : 'SIMULATION 03 • FUNCTION MIRROR'
        }
        subtitle="INTERACTIVE LAB"
        accentColor={labTab === 'COMP' ? '#35D6C5' : labTab === 'INV' ? '#EAC94D' : '#E84D52'}
        onClose={onBackToMap}
      >
        {/* SIMULASI 1: COMPOSITION MACHINE */}
        {labTab === 'COMP' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#253237] pb-3">
              <p className="text-xs sm:text-sm text-[#F2F4F1]/90">
                Pilih template fungsi f(x) dan g(x), lalu geser nilai input x untuk mengamati pemrosesan beruntun.
              </p>
              <label className="flex items-center gap-2 text-xs font-among cursor-pointer bg-[#17252C] px-3.5 py-2 rounded-xl border-2 border-black">
                <input
                  type="checkbox"
                  checked={compareMode}
                  onChange={(e) => setCompareMode(e.target.checked)}
                  className="accent-[#35D6C5]"
                />
                <span>BANDINGKAN (f ∘ g)(x) VS (g ∘ f)(x)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                <label className="block text-xs font-among text-[#35D6C5] mb-2">FUNGSI LUAR f(x)</label>
                <select
                  value={selF}
                  onChange={(e) => setSelF(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#101719] border-2 border-black text-sm font-mono text-[#F2F4F1]"
                >
                  {COMP_TEMPLATES_F.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                <label className="block text-xs font-among text-[#EAC94D] mb-2">FUNGSI DALAM g(x)</label>
                <select
                  value={selG}
                  onChange={(e) => setSelG(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#101719] border-2 border-black text-sm font-mono text-[#F2F4F1]"
                >
                  {COMP_TEMPLATES_G.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
                <div className="flex justify-between text-xs font-among text-[#55C98A] mb-2">
                  <span>NILAI INPUT x</span>
                  <span className="font-mono text-base font-bold">x = {compX}</span>
                </div>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="1"
                  value={compX}
                  onChange={(e) => setCompX(Number(e.target.value))}
                  className="w-full accent-[#55C98A] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#F2F4F1]/60 font-mono mt-1">
                  <span>-5</span><span>0</span><span>5</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#17252C] border-2 border-[#35D6C5]">
              <div className="text-xs font-among text-[#35D6C5] mb-3">
                JALUR MESIN UTAMA: (f ∘ g)({compX}) = f(g({compX}))
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-7 gap-3 items-center text-center">
                <div className="p-3 rounded-xl bg-[#101719] border-2 border-black">
                  <div className="text-[10px] font-among text-[#F2F4F1]/70">INPUT</div>
                  <div className="font-mono font-black text-xl mt-1">x = {compX}</div>
                </div>
                <div className="flex justify-center">
                  <ArrowRight className="w-5 h-5 text-[#EAC94D] rotate-90 lg:rotate-0" />
                </div>
                <div className="lg:col-span-2 p-3.5 rounded-xl bg-[#101719] border-2 border-[#EAC94D]">
                  <div className="text-[10px] font-among text-[#EAC94D]">MESIN 1: {gObj.label}</div>
                  <div className="font-mono text-xs sm:text-sm mt-1">
                    g({compX}) = {gObj.expr(compX)} = <strong className="text-[#EAC94D] text-base">{gxVal}</strong>
                  </div>
                </div>
                <div className="flex justify-center">
                  <ArrowRight className="w-5 h-5 text-[#35D6C5] rotate-90 lg:rotate-0" />
                </div>
                <div className="lg:col-span-2 p-3.5 rounded-xl bg-[#101719] border-2 border-[#55C98A]">
                  <div className="text-[10px] font-among text-[#55C98A]">MESIN 2: {fObj.label}</div>
                  <div className="font-mono text-xs sm:text-sm mt-1">
                    f({gxVal}) = {fObj.expr(gxVal)} = <strong className="text-[#55C98A] text-lg">{fogVal}</strong>
                  </div>
                </div>
              </div>
            </div>

            {compareMode && (
              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-[#9271E8]">
                <div className="text-xs font-among text-[#9271E8] mb-2">
                  PERBANDINGAN URUTAN TERBALIK: (g ∘ f)({compX}) = g(f({compX}))
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center font-mono text-xs sm:text-sm">
                  <div className="p-3 rounded-xl bg-[#101719] border border-black">
                    1. f({compX}) = {fObj.expr(compX)} = <strong className="text-[#35D6C5]">{fxVal}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#101719] border border-black">
                    2. g({fxVal}) = {gObj.expr(fxVal)} = <strong className="text-[#9271E8]">{gofVal}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#101719] border border-[#EAC94D]">
                    Hasil: (f ∘ g)({compX}) = <strong>{fogVal}</strong> {fogVal === gofVal ? '=' : '≠'} (g ∘ f)({compX}) = <strong>{gofVal}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SIMULASI 2: INVERSE MACHINE */}
        {labTab === 'INV' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-among text-[#EAC94D] mb-2">PILIH FUNGSI ASAL f(x):</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INVERSE_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        playSound('click');
                        setSelInv(t.id);
                      }}
                      className={`p-3 rounded-xl border-2 border-black text-left font-mono text-xs sm:text-sm transition ${
                        selInv === t.id
                          ? 'bg-[#EAC94D] text-[#101719] font-bold'
                          : 'bg-[#17252C] text-[#F2F4F1] hover:bg-[#23353E]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="text-xs font-among text-[#35D6C5]">PROSES ALJABAR INVERS:</div>
                {invObj.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className={`font-mono text-xs sm:text-sm p-2.5 rounded-xl ${
                      idx === invObj.steps.length - 1
                        ? 'bg-[#55C98A]/20 border-2 border-[#55C98A] text-[#55C98A] font-bold'
                        : 'bg-[#101719] text-[#F2F4F1]/90'
                    }`}
                  >
                    {st}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#17252C] border-2 border-[#35D6C5] flex flex-col justify-between space-y-4">
              <div>
                <div className="text-xs font-among text-[#35D6C5] mb-2">UJI IDENTITAS f⁻¹(f(x)) = x</div>
                <p className="text-xs text-[#F2F4F1]/85 mb-3">
                  Masukkan angka x untuk menguji apakah mesin invers mengembalikan nilai ke input awal.
                </p>
                <label className="block text-xs font-among text-[#EAC94D] mb-1">INPUT UJI (x):</label>
                <input
                  type="number"
                  value={invTestX}
                  onChange={(e) => setInvTestX(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#101719] border-2 border-black font-mono font-bold text-base"
                />
              </div>

              {Number.isNaN(invFx) ? (
                <div className="p-3 rounded-xl bg-[#E84D52]/20 border-2 border-[#E84D52] text-xs text-[#E84D52]">
                  Nilai x = {invTestX} di luar domain (penyebut = 0). Pilih x lain!
                </div>
              ) : (
                <div className="space-y-2.5 font-mono text-xs sm:text-sm">
                  <div className="p-3 rounded-xl bg-[#101719] border border-black">
                    <span className="text-[#35D6C5] block text-[11px] font-among">1. OUTPUT f({invTestX})</span>
                    f({invTestX}) = <strong>{Number(invFx.toFixed(4))}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#101719] border border-black">
                    <span className="text-[#EAC94D] block text-[11px] font-among">2. BALIKKAN DENGAN f⁻¹</span>
                    f⁻¹({Number(invFx.toFixed(4))}) = <strong className="text-[#55C98A] text-base">{Number(invBack.toFixed(4))}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#55C98A]/20 border-2 border-[#55C98A] text-[#55C98A] font-sans text-xs font-bold">
                    ✓ Terbukti! f⁻¹(f({invTestX})) = {invTestX}.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SIMULASI 3: FUNCTION MIRROR */}
        {labTab === 'MIRROR' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-among text-[#35D6C5]">PILIH FUNGSI BERINVERS:</span>
                <button
                  onClick={() => setShowReflectionPulse(!showReflectionPulse)}
                  className="px-2.5 py-1 rounded-lg bg-[#17252C] border border-[#EAC94D] text-[#EAC94D] text-[10px] font-among"
                >
                  {showReflectionPulse ? 'HIDE RAY' : 'SHOW RAY'}
                </button>
              </div>

              <div className="space-y-2">
                {MIRROR_TEMPLATES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMirror(m.id)}
                    className={`w-full p-3 rounded-xl border-2 border-black text-left transition ${
                      selMirror === m.id ? 'bg-[#17252C] ring-2 ring-[#35D6C5]' : 'bg-[#17252C]/60 opacity-80'
                    }`}
                  >
                    <div className="font-mono text-xs sm:text-sm font-bold text-[#35D6C5]">{m.label}</div>
                    <div className="font-mono text-xs text-[#E84D52]">{m.invLabel}</div>
                    <div className="text-[11px] text-[#F2F4F1]/65">{m.domainText}</div>
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-2">
                <div className="flex justify-between text-xs font-among text-[#EAC94D]">
                  <span>GESER TITIK UJI (a)</span>
                  <span className="font-mono">a = {mirrorA.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={mirrorObj.minX}
                  max={mirrorObj.maxX}
                  step="0.1"
                  value={mirrorA}
                  onChange={(e) => setMirrorA(Number(e.target.value))}
                  className="w-full accent-[#EAC94D] cursor-pointer"
                />
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                  <div className="p-2.5 rounded-xl bg-[#101719] border border-[#35D6C5]">
                    <span className="text-[#35D6C5] block text-[10px] font-among">TITIK f(x)</span>
                    ({mirrorA.toFixed(1)}, {mirrorB.toFixed(2)})
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#101719] border border-[#E84D52]">
                    <span className="text-[#E84D52] block text-[10px] font-among">TITIK f⁻¹(x)</span>
                    ({mirrorB.toFixed(2)}, {mirrorA.toFixed(1)})
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#17252C] p-4 rounded-2xl border-2 border-black">
              <svg viewBox="0 0 300 300" className="w-full max-w-[330px] h-auto rounded-xl bg-[#0A0E10] border-2 border-black">
                {[-4, -3, -2, -1, 1, 2, 3, 4].map((val) => (
                  <g key={val}>
                    <line x1={toSvgX(val)} y1="15" x2={toSvgX(val)} y2="285" stroke="#1E2D33" strokeWidth="1" />
                    <line x1="15" y1={toSvgY(val)} x2="285" y2={toSvgY(val)} stroke="#1E2D33" strokeWidth="1" />
                  </g>
                ))}
                <line x1="15" y1="150" x2="285" y2="150" stroke="#4D6168" strokeWidth="1.5" />
                <line x1="150" y1="15" x2="150" y2="285" stroke="#4D6168" strokeWidth="1.5" />
                <line x1="25" y1="275" x2="275" y2="25" stroke="#EAC94D" strokeWidth="2" strokeDasharray="6,4" />
                <text x="235" y="38" fill="#EAC94D" fontSize="10" fontWeight="bold" fontFamily="monospace">y = x</text>
                <polyline
                  fill="none"
                  stroke="#35D6C5"
                  strokeWidth="3"
                  points={generateCurvePoints(mirrorObj.fn, mirrorObj.minX, mirrorObj.maxX, 0.1)}
                />
                <polyline
                  fill="none"
                  stroke="#E84D52"
                  strokeWidth="3"
                  points={generateCurvePoints(mirrorObj.invFn, -5, 5, 0.1)}
                />
                {showReflectionPulse && (
                  <line
                    x1={toSvgX(mirrorA)}
                    y1={toSvgY(mirrorB)}
                    x2={toSvgX(mirrorB)}
                    y2={toSvgY(mirrorA)}
                    stroke="#55C98A"
                    strokeWidth="1.8"
                    strokeDasharray="3,3"
                  />
                )}
                <circle cx={toSvgX(mirrorA)} cy={toSvgY(mirrorB)} r="6" fill="#35D6C5" stroke="#000" strokeWidth="2" />
                <circle cx={toSvgX(mirrorB)} cy={toSvgY(mirrorA)} r="6" fill="#E84D52" stroke="#000" strokeWidth="2" />
              </svg>

              <div className="flex flex-wrap justify-center gap-4 mt-3 text-xs font-mono">
                <span className="text-[#35D6C5]">━ f(x)</span>
                <span className="text-[#E84D52]">━ f⁻¹(x)</span>
                <span className="text-[#EAC94D]">┄ Garis y = x</span>
              </div>
            </div>
          </div>
        )}
      </AmongTaskTablet>

      {/* Bar Aksi Bawah Lab */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#17252C] border-4 border-black shadow-[5px_5px_0_#000] flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs sm:text-sm text-[#F2F4F1]/90">
          Sudah selesai bereksperimen di Laboratory? Tandai selesai dan lanjut menuju Emergency Quiz!
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onCompleteLab}
            className="among-btn flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#55C98A] text-[#101719] font-among font-bold text-xs"
          >
            <CheckCircle2 className="w-4 h-4" /> {isCompleted ? 'LAB COMPLETED' : 'COMPLETE LAB TASK'}
          </button>
          <button
            onClick={onGoToFinal}
            className="among-btn flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E84D52] text-white font-among font-bold text-xs"
          >
            <AlertTriangle className="w-4 h-4" /> EMERGENCY MEETING QUIZ →
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HALAMAN 5: FINAL MISSION (10 SOAL + VICTORY / EJECTED RESULT SCREEN)
// ============================================================================
function FinalMissionPage({
  playerName,
  playerColor,
  playerHat,
  examResult,
  onSaveResult,
  onGoToDebriefing,
  onBackToMap,
  playSound,
}) {
  const [mcAnswers, setMcAnswers] = useState(() => examResult?.mcAnswers || {});
  const [matchAnswers, setMatchAnswers] = useState(
    () =>
      examResult?.matchAnswers || {
        7: { 1: '', 2: '', 3: '', 4: '', 5: '' },
        8: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      }
  );
  const [shortAnswers, setShortAnswers] = useState(() => examResult?.shortAnswers || { 9: '', 10: '' });
  const [submitted, setSubmitted] = useState(() => Boolean(examResult));
  const [validationError, setValidationError] = useState('');

  const handleSubmitExam = () => {
    const allMcFilled = MC_QUESTIONS.every((q) => Boolean(mcAnswers[q.id]));
    const allMatchFilled = MATCHING_QUESTIONS.every((mq) =>
      mq.items.every((it) => Boolean(matchAnswers[mq.id]?.[it.num]))
    );
    const allShortFilled =
      shortAnswers[9] !== '' &&
      shortAnswers[9] !== null &&
      shortAnswers[10] !== '' &&
      shortAnswers[10] !== null;

    if (!allMcFilled || !allMatchFilled || !allShortFilled) {
      playSound('emergency');
      setValidationError('PERHATIAN CREWMATE! Lengkapi seluruh 10 nomor soal sebelum menekan SUBMIT MISSION.');
      return;
    }

    setValidationError('');

    let totalScore = 0;
    let correctQuestions = 0;

    MC_QUESTIONS.forEach((q) => {
      if (mcAnswers[q.id] === q.answer) {
        totalScore += 10;
        correctQuestions += 1;
      }
    });

    MATCHING_QUESTIONS.forEach((mq) => {
      let pairCorrect = 0;
      mq.items.forEach((it) => {
        if (matchAnswers[mq.id]?.[it.num] === it.answer) {
          pairCorrect += 1;
        }
      });
      totalScore += pairCorrect * 2;
      if (pairCorrect === 5) correctQuestions += 1;
    });

    SHORT_ANSWER_QUESTIONS.forEach((sq) => {
      const userNum = Number(shortAnswers[sq.id]);
      if (!Number.isNaN(userNum) && userNum === sq.answer) {
        totalScore += 10;
        correctQuestions += 1;
      }
    });

    if (totalScore >= 70) {
      playSound('victory');
    } else {
      playSound('eject');
    }

    onSaveResult({
      score: totalScore,
      correctQuestions,
      totalQuestions: 10,
      mcAnswers,
      matchAnswers,
      shortAnswers,
      submittedAt: new Date().toLocaleString('id-ID'),
    });
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetake = () => {
    playSound('click');
    setSubmitted(false);
    setValidationError('');
  };

  const isVictory = (examResult?.score ?? 0) >= 70;

  return (
    <div className="space-y-6">
      {/* Header Emergency Meeting */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#17252C] border-4 border-[#E84D52] shadow-[6px_6px_0_#000] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#E84D52] border-2 border-black flex items-center justify-center text-white shadow-[3px_3px_0_#000]">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs font-among text-[#E84D52] tracking-widest">CAFETERIA EMERGENCY MEETING</div>
            <h2 className="font-among font-black text-2xl sm:text-3xl text-[#F2F4F1] drop-shadow-[2px_2px_0_#000]">
              FINAL MISSION – 10 SOAL EVALUASI
            </h2>
          </div>
        </div>
        <button
          onClick={onBackToMap}
          className="among-btn flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101719] text-xs font-among"
        >
          <Map className="w-4 h-4" /> SKELD MAP
        </button>
      </div>

      {/* ====================================================================
          LAYAR HASIL DRAMATIS: VICTORY VS EJECTED (AMONG US STYLE)
      ==================================================================== */}
      {submitted && examResult && (
        <div
          className={`rounded-3xl p-6 sm:p-8 border-4 border-black shadow-[8px_8px_0_#000] relative overflow-hidden ${
            isVictory
              ? 'bg-[radial-gradient(ellipse_at_top,#1B4B5A_0%,#0B1012_80%)]'
              : 'bg-[radial-gradient(ellipse_at_top,#4A1619_0%,#080A0C_80%)]'
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <h3
              className={`font-among font-black text-4xl sm:text-6xl tracking-widest among-title-stroke ${
                isVictory ? 'text-[#35D6C5]' : 'text-[#E84D52]'
              }`}
            >
              {isVictory ? 'VICTORY' : 'EJECTED'}
            </h3>

            {/* Barisan Crewmate jika Victory, atau Crewmate Melayang di Angkasa jika < 70 */}
            {isVictory ? (
              <div className="flex items-end justify-center gap-3 sm:gap-5 py-2">
                <CrewmateAvatar colorId="cyan" hatId="antenna" size={58} />
                <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={86} floating badge={playerName} />
                <CrewmateAvatar colorId="green" hatId="leaf" size={58} flip />
              </div>
            ) : (
              <div className="py-2 flex flex-col items-center">
                <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={82} spinSlow />
                <p className="font-mono text-xs sm:text-sm text-[#F2F4F1] mt-3">
                  {playerName} was Not The Impostor... (Skor: {examResult.score}/100 — Ayo berlatih lagi!)
                </p>
              </div>
            )}

            {/* Kartu Skor */}
            <div className="flex flex-wrap items-center justify-center gap-6 bg-[#101719]/90 px-6 py-4 rounded-2xl border-2 border-black">
              <div>
                <div className="text-[11px] font-among text-[#F2F4F1]/70">SKOR AKHIR</div>
                <div
                  className="font-among font-black text-4xl"
                  style={{ color: isVictory ? '#55C98A' : '#E84D52' }}
                >
                  {examResult.score} / 100
                </div>
              </div>
              <div className="h-10 w-0.5 bg-[#36464B]" />
              <div className="text-left text-xs sm:text-sm">
                <div className="font-among text-[#EAC94D]">
                  {examResult.score >= 90
                    ? 'RANK: MASTER CREWMATE'
                    : examResult.score >= 80
                    ? 'RANK: EXPERT CREWMATE'
                    : examResult.score >= 70
                    ? 'RANK: SKILLED CREWMATE'
                    : 'RANK: KEEP TRAINING, CREWMATE!'}
                </div>
                <div className="text-[#F2F4F1]/85">
                  Soal Tuntas Sempurna: <strong>{examResult.correctQuestions} dari 10</strong>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={handleRetake}
                className="among-btn flex items-center gap-2 px-5 py-3 rounded-xl bg-[#17252C] text-[#EAC94D] font-among text-xs"
              >
                <RotateCcw className="w-4 h-4" /> ULANGI EVALUASI
              </button>
              <button
                onClick={onGoToDebriefing}
                className="among-btn flex items-center gap-2 px-6 py-3 rounded-xl bg-[#55C98A] text-[#101719] font-among font-black text-xs sm:text-sm"
              >
                <span>KE DEBRIEFING ROOM</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          BAGIAN I: 6 SOAL PILIHAN GANDA (A-E)
      ==================================================================== */}
      <div className="space-y-4">
        <h3 className="font-among font-bold text-base sm:text-lg text-[#35D6C5]">
          BAGIAN I: PILIHAN GANDA (SOAL 1–6 • @10 POIN)
        </h3>

        {MC_QUESTIONS.map((q) => {
          const userPick = mcAnswers[q.id];
          const isCorrect = userPick === q.answer;
          return (
            <div key={q.id} className="p-5 rounded-2xl bg-[#17252C] border-4 border-black shadow-[4px_4px_0_#000] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold text-sm sm:text-base text-[#F2F4F1]">
                  <span className="font-among text-[#35D6C5] mr-2">SOAL {q.id}.</span>
                  {q.question}
                </div>
                {submitted && (
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-lg font-among text-[11px] border-2 border-black ${
                      isCorrect ? 'bg-[#55C98A] text-[#101719]' : 'bg-[#E84D52] text-white'
                    }`}
                  >
                    {isCorrect ? 'BENAR (+10)' : `KUNCI: ${q.answer}`}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {q.options.map((opt) => {
                  const selected = userPick === opt.key;
                  let bgClass = 'bg-[#101719] text-[#F2F4F1] hover:bg-[#1f2e36]';
                  if (submitted) {
                    if (opt.key === q.answer) {
                      bgClass = 'bg-[#55C98A] text-[#101719] font-bold';
                    } else if (selected && opt.key !== q.answer) {
                      bgClass = 'bg-[#E84D52] text-white font-bold';
                    }
                  } else if (selected) {
                    bgClass = 'bg-[#35D6C5] text-[#101719] font-bold';
                  }

                  return (
                    <button
                      key={opt.key}
                      disabled={submitted}
                      onClick={() => {
                        playSound('click');
                        setMcAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                      }}
                      className={`p-3 rounded-xl border-2 border-black text-left font-mono text-xs sm:text-sm transition flex items-center gap-2 ${bgClass}`}
                    >
                      <span className="font-among font-black">{opt.key}.</span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="p-3 rounded-xl bg-[#101719] border-l-4 border-[#35D6C5] text-xs sm:text-sm text-[#F2F4F1]/90">
                  <strong className="text-[#35D6C5]">Pembahasan:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ====================================================================
          BAGIAN II: 2 SOAL MENJODOHKAN (5 PERNYATAAN & PILIHAN A-E)
      ==================================================================== */}
      <div className="space-y-4 pt-2">
        <h3 className="font-among font-bold text-base sm:text-lg text-[#EAC94D]">
          BAGIAN II: MENJODOHKAN KABEL KONSEP (SOAL 7–8 • @10 POIN)
        </h3>

        {MATCHING_QUESTIONS.map((mq) => {
          const userPairs = matchAnswers[mq.id] || {};
          const correctPairCount = mq.items.filter((it) => userPairs[it.num] === it.answer).length;
          return (
            <div key={mq.id} className="p-5 rounded-2xl bg-[#17252C] border-4 border-black shadow-[4px_4px_0_#000] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm sm:text-base text-[#EAC94D]">{mq.title}</div>
                {submitted && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#35D6C5] text-[#101719] border-2 border-black font-among text-[11px]">
                    BENAR {correctPairCount}/5 (+{correctPairCount * 2} POIN)
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-[#101719] border-2 border-black text-xs font-mono">
                {mq.choices.map((ch) => (
                  <span key={ch.key} className="px-2.5 py-1 rounded-lg bg-[#17252C] text-[#35D6C5] border border-[#36464B]">
                    {ch.label}
                  </span>
                ))}
              </div>

              <div className="space-y-2.5">
                {mq.items.map((it) => {
                  const chosen = userPairs[it.num] || '';
                  const isRight = chosen === it.answer;
                  return (
                    <div
                      key={it.num}
                      className="p-3 rounded-xl bg-[#101719] border-2 border-black flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-xs sm:text-sm text-[#F2F4F1]">
                        <span className="font-among text-[#EAC94D] mr-2">{it.num}.</span>
                        {it.prompt}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          disabled={submitted}
                          value={chosen}
                          onChange={(e) => {
                            playSound('click');
                            setMatchAnswers((prev) => ({
                              ...prev,
                              [mq.id]: { ...prev[mq.id], [it.num]: e.target.value },
                            }));
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#17252C] border-2 border-black text-xs sm:text-sm font-mono text-[#F2F4F1]"
                        >
                          <option value="">-- Pilih Pasangan --</option>
                          {mq.choices.map((ch) => (
                            <option key={ch.key} value={ch.key}>
                              {ch.label}
                            </option>
                          ))}
                        </select>

                        {submitted && (
                          <span className={`font-among text-xs ${isRight ? 'text-[#55C98A]' : 'text-[#E84D52]'}`}>
                            {isRight ? '✓' : `✗ (${it.answer})`}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {submitted && (
                <div className="p-3 rounded-xl bg-[#101719] border-l-4 border-[#EAC94D] text-xs sm:text-sm text-[#F2F4F1]/90">
                  <strong className="text-[#EAC94D]">Pembahasan:</strong> {mq.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ====================================================================
          BAGIAN III: 2 SOAL ISIAN SINGKAT NUMERIK (SOAL 9 & SOAL 10)
      ==================================================================== */}
      <div className="space-y-4 pt-2">
        <h3 className="font-among font-bold text-base sm:text-lg text-[#55C98A]">
          BAGIAN III: KEYPAD NUMERIK (SOAL 9–10 • @10 POIN)
        </h3>

        {SHORT_ANSWER_QUESTIONS.map((sq) => {
          const rawVal = shortAnswers[sq.id];
          const isCorrect = rawVal !== '' && Number(rawVal) === sq.answer;
          return (
            <div key={sq.id} className="p-5 rounded-2xl bg-[#17252C] border-4 border-black shadow-[4px_4px_0_#000] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold text-sm sm:text-base text-[#F2F4F1]">
                  <span className="font-among text-[#55C98A] mr-2">SOAL {sq.id}.</span>
                  {sq.question}
                </div>
                {submitted && (
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-lg font-among text-[11px] border-2 border-black ${
                      isCorrect ? 'bg-[#55C98A] text-[#101719]' : 'bg-[#E84D52] text-white'
                    }`}
                  >
                    {isCorrect ? 'BENAR (+10)' : `KUNCI: ${sq.answer}`}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-among text-[#35D6C5]">INPUT ANGKA:</label>
                <input
                  type="number"
                  disabled={submitted}
                  value={rawVal}
                  onChange={(e) => setShortAnswers((prev) => ({ ...prev, [sq.id]: e.target.value }))}
                  placeholder="Ketik angka..."
                  className="px-4 py-2 rounded-xl bg-[#101719] border-2 border-black focus:border-[#55C98A] outline-none font-mono font-bold text-base text-[#55C98A] w-48"
                />
              </div>

              {submitted && (
                <div className="p-3 rounded-xl bg-[#101719] border-l-4 border-[#55C98A] text-xs sm:text-sm text-[#F2F4F1]/90">
                  <strong className="text-[#55C98A]">Pembahasan:</strong> {sq.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tombol Submit */}
      {!submitted && (
        <div className="space-y-3 pt-2">
          {validationError && (
            <div className="p-4 rounded-2xl bg-[#E84D52] border-4 border-black text-sm font-bold text-white flex items-center gap-2 shadow-[4px_4px_0_#000]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={handleSubmitExam}
              className="among-btn flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#E84D52] hover:bg-[#55C98A] text-white hover:text-[#101719] font-among font-black text-base sm:text-lg tracking-wider"
            >
              <Send className="w-5 h-5" /> SUBMIT MISSION
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HALAMAN 6: DEBRIEFING ROOM – REFLEKSI PEMBELAJARAN
// ============================================================================
function DebriefingPage({
  playerName,
  playerColor,
  playerHat,
  reflectionData,
  onSaveReflection,
  onGoToReport,
  onBack,
}) {
  const [selfLevel, setSelfLevel] = useState(
    reflectionData?.selfLevel || 'Saya sudah memahami sebagian besar materi.'
  );
  const [answers, setAnswers] = useState(
    reflectionData?.answers || { q1: '', q2: '', q3: '', q4: '', q5: '' }
  );
  const [isSent, setIsSent] = useState(Boolean(reflectionData));

  const questions = [
    { key: 'q1', text: '1. Apa hal baru yang saya pahami tentang fungsi komposisi dan invers?' },
    { key: 'q2', text: '2. Bagian mana yang paling mudah saya pahami?' },
    { key: 'q3', text: '3. Bagian mana yang masih membuat saya bingung?' },
    { key: 'q4', text: '4. Bagaimana konsep komposisi dan invers dapat digunakan dalam kehidupan sehari-hari?' },
    { key: 'q5', text: '5. Apa yang akan saya lakukan untuk meningkatkan pemahaman saya?' },
  ];

  const levels = [
    'Saya sudah sangat memahami materi.',
    'Saya sudah memahami sebagian besar materi.',
    'Saya masih perlu berlatih.',
    'Saya membutuhkan bantuan lebih lanjut.',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveReflection({
      selfLevel,
      answers,
      submittedAt: new Date().toLocaleString('id-ID'),
    });
    setIsSent(true);
  };

  return (
    <div className="space-y-6">
      <AmongTaskTablet
        title="DEBRIEFING ROOM • CREWMATE LOGBOOK"
        subtitle="REFLECTION"
        accentColor="#35D6C5"
        onClose={onBack}
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#253237] pb-4">
            <div className="flex items-center gap-4">
              <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={70} floating />
              <div>
                <div className="text-xs font-among text-[#35D6C5] tracking-widest">DEBRIEFING LOG</div>
                <h2 className="font-among font-black text-xl sm:text-3xl text-[#F2F4F1]">
                  MISSION COMPLETED – HOW WAS YOUR JOURNEY?
                </h2>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black space-y-3">
              <div className="text-xs font-among text-[#EAC94D]">PENILAIAN DIRI ({playerName})</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {levels.map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setSelfLevel(lvl)}
                    className={`p-3 rounded-xl border-2 border-black text-left text-xs sm:text-sm transition ${
                      selfLevel === lvl
                        ? 'bg-[#35D6C5] text-[#101719] font-bold'
                        : 'bg-[#101719] text-[#F2F4F1]/90 hover:bg-[#1f2e36]'
                    }`}
                  >
                    {selfLevel === lvl ? '☑ ' : '☐ '}
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3.5">
              {questions.map((q) => (
                <div key={q.key} className="space-y-1.5">
                  <label className="block text-xs sm:text-sm font-semibold text-[#F2F4F1]">{q.text}</label>
                  <textarea
                    rows={2}
                    value={answers[q.key]}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.key]: e.target.value }))}
                    placeholder="Tuliskan refleksi singkatmu di sini..."
                    className="w-full p-3 rounded-xl bg-[#17252C] border-2 border-black focus:border-[#35D6C5] outline-none text-xs sm:text-sm text-[#F2F4F1]"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="among-btn flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#55C98A] text-[#101719] font-among font-black text-xs sm:text-sm"
              >
                <Send className="w-4 h-4" /> SUBMIT REPORT
              </button>

              {isSent && (
                <button
                  type="button"
                  onClick={onGoToReport}
                  className="among-btn flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#35D6C5] text-[#101719] font-among font-black text-xs sm:text-sm"
                >
                  <Award className="w-4 h-4" /> BUKA MISSION REPORT →
                </button>
              )}
            </div>
          </form>

          {isSent && (
            <div className="p-5 rounded-2xl bg-[#55C98A]/20 border-2 border-[#55C98A] flex items-center gap-4">
              <Star className="w-8 h-8 text-[#EAC94D] shrink-0" />
              <p className="text-xs sm:text-sm text-[#F2F4F1] leading-relaxed">
                <strong>"Excellent, Crewmate! Kamu telah menyelesaikan misi pembelajaran. Teruslah berlatih dan jangan takut mencoba. Setiap kesalahan adalah kesempatan untuk menemukan cara yang lebih baik!"</strong>
              </p>
            </div>
          )}
        </div>
      </AmongTaskTablet>
    </div>
  );
}

// ============================================================================
// HALAMAN 7: MISSION REPORT (SERTIFIKAT & REKAP AKHIR CREWMATE)
// ============================================================================
function MissionReportPage({
  playerName,
  playerColor,
  playerHat,
  completedTasks,
  completedRooms,
  examResult,
  reflectionData,
  progressPercent,
  onReplay,
  onReviewMaterial,
  onBackHome,
}) {
  const score = examResult?.score ?? 0;

  let badgeTitle = 'KEEP TRAINING, CREWMATE!';
  let badgeColor = '#E84D52';
  let badgeMessage =
    'Perjalananmu baru dimulai! Terus berlatih pada setiap task dan laboratorium untuk menguasai fungsi komposisi dan invers.';

  if (examResult) {
    if (score >= 90) {
      badgeTitle = 'MASTER CREWMATE';
      badgeColor = '#55C98A';
      badgeMessage =
        'Prestasi luar biasa! Kamu telah menguasai operasi fungsi komposisi dan fungsi invers dengan ketelitian tingkat tinggi.';
    } else if (score >= 80) {
      badgeTitle = 'EXPERT CREWMATE';
      badgeColor = '#35D6C5';
      badgeMessage =
        'Kerja yang sangat bagus! Kamu memahami konsep komposisi dan invers dengan sangat baik.';
    } else if (score >= 70) {
      badgeTitle = 'SKILLED CREWMATE';
      badgeColor = '#EAC94D';
      badgeMessage =
        'Selamat, misi berhasil! Tingkatkan terus latihanmu agar semakin mahir menyelesaikan variasi soal.';
    }
  } else {
    badgeTitle = 'MISSION IN PROGRESS';
    badgeColor = '#35D6C5';
    badgeMessage = 'Selesaikan Emergency Quiz di Final Mission untuk mendapatkan nilai evaluasi resmi dan gelar Crewmate!';
  }

  return (
    <div className="space-y-6">
      <AmongTaskTablet
        title="OFFICIAL SKELD SPACESHIP RECORD • MISSION REPORT"
        subtitle="CREWMATE CERTIFICATE"
        accentColor={badgeColor}
      >
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 border-b-2 border-[#253237] pb-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="p-4 rounded-3xl bg-[#17252C] border-4 border-black shadow-[4px_4px_0_#000]">
                <CrewmateAvatar colorId={playerColor} hatId={playerHat} size={96} floating />
              </div>
              <div>
                <div className="text-xs font-among text-[#35D6C5] tracking-widest">SPACESHIP CREWMATE ID</div>
                <h2 className="font-among font-black text-3xl sm:text-4xl text-[#F2F4F1] mt-1">
                  MISSION REPORT
                </h2>
                <div className="text-base sm:text-lg font-bold text-[#EAC94D] mt-1">
                  Crewmate: {playerName}
                </div>
                <div
                  className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full border-2 border-black font-among font-black text-xs sm:text-sm text-[#101719] shadow-[3px_3px_0_#000]"
                  style={{ backgroundColor: badgeColor }}
                >
                  <Trophy className="w-4 h-4" /> {badgeTitle}
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#17252C] border-4 border-black shadow-[5px_5px_0_#000] text-center min-w-[210px]">
              <div className="text-xs font-among text-[#F2F4F1]/70">NILAI EVALUASI</div>
              <div className="font-among font-black text-5xl my-2" style={{ color: badgeColor }}>
                {examResult ? score : '--'}
              </div>
              <div className="text-xs text-[#F2F4F1]/75">
                {examResult ? 'Skor Maksimal: 100' : 'Belum Evaluasi'}
              </div>
            </div>
          </div>

          <div
            className="p-4 rounded-2xl bg-[#17252C] border-l-4 text-sm text-[#F2F4F1]"
            style={{ borderColor: badgeColor }}
          >
            {badgeMessage}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
              <div className="text-[11px] font-among text-[#35D6C5]">PROGRES MISI</div>
              <div className="font-among font-black text-2xl mt-1">{progressPercent}%</div>
              <div className="text-xs text-[#F2F4F1]/70 mt-1">Sistem Kapal Terpulihkan</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
              <div className="text-[11px] font-among text-[#EAC94D]">LEARNING TASKS</div>
              <div className="font-among font-black text-2xl mt-1">{completedTasks.length} / 3</div>
              <div className="text-xs text-[#F2F4F1]/70 mt-1">Komposisi, Invers & Penerapan</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
              <div className="text-[11px] font-among text-[#9271E8]">LABORATORY</div>
              <div className="font-among font-black text-xl mt-1">
                {completedRooms.includes('LAB') ? 'COMPLETED' : 'PENDING'}
              </div>
              <div className="text-xs text-[#F2F4F1]/70 mt-1">Simulasi Mesin & Cermin</div>
            </div>

            <div className="p-4 rounded-2xl bg-[#17252C] border-2 border-black">
              <div className="text-[11px] font-among text-[#55C98A]">STATUS REFLEKSI</div>
              <div className="font-among font-black text-xl mt-1">
                {reflectionData ? 'SUBMITTED' : 'NOT YET'}
              </div>
              <div className="text-xs text-[#F2F4F1]/70 mt-1 truncate">
                {reflectionData ? reflectionData.selfLevel : 'Isi di Debriefing Room'}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t-2 border-[#253237] flex flex-wrap items-center justify-center sm:justify-between gap-3">
            <button
              onClick={onReplay}
              className="among-btn flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E84D52] text-white font-among font-bold text-xs"
            >
              <RotateCcw className="w-4 h-4" /> REPLAY MISSION (RESET)
            </button>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={onReviewMaterial}
                className="among-btn flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#17252C] text-[#EAC94D] font-among font-bold text-xs"
              >
                <BookOpen className="w-4 h-4" /> REVIEW MATERIAL
              </button>

              <button
                onClick={onBackHome}
                className="among-btn flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#35D6C5] text-[#101719] font-among font-black text-xs"
              >
                <Rocket className="w-4 h-4" /> BACK TO MAIN MENU
              </button>
            </div>
          </div>
        </div>
      </AmongTaskTablet>
    </div>
  );
}