import React from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { TechCategoryId } from '../types/game';

interface TechIllustrationProps {
  techId: string;
  category: TechCategoryId;
  className?: string;
}

/**
 * ภาพประกอบเวกเตอร์ (SVG) สำหรับเทคโนโลยีทั้ง 35 รายการ
 * จัดเก็บภายในโปรเจกต์ ทำงานแบบออฟไลน์ 100%
 */
export const TechIllustration: React.FC<TechIllustrationProps> = ({
  techId,
  category,
  className = 'w-16 h-16',
}) => {
  const accent = CATEGORY_MAP[category]?.color ?? '#38bdf8';

  const renderGlyph = () => {
    switch (techId) {
      case 'ev-car':
        return (
          <>
            <path d="M14 42h36l-3-10c-1-3-3-5-6-5H23c-3 0-5 2-6 5l-3 10z" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.2" />
            <circle cx="22" cy="44" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="42" cy="44" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <path d="M33 12l-5 9h5l-2 8 7-10h-5l0-7z" fill="#fde047" />
          </>
        );
      case 'autonomous-car':
        return (
          <>
            <rect x="14" y="29" width="36" height="14" rx="6" fill={accent} opacity="0.25" stroke={accent} strokeWidth="2.2" />
            <circle cx="22" cy="44" r="4" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="42" cy="44" r="4" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <rect x="28" y="23" width="8" height="6" rx="2" fill={accent} />
            <path d="M20 19a16 16 0 0 1 24 0" fill="none" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
            <path d="M25 14a10 10 0 0 1 14 0" fill="none" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'electric-rail':
        return (
          <>
            <rect x="10" y="21" width="44" height="16" rx="6" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.2" />
            <rect x="16" y="25" width="9" height="6" rx="1.5" fill="#e0f2fe" />
            <rect x="28" y="25" width="9" height="6" rx="1.5" fill="#e0f2fe" />
            <rect x="40" y="25" width="9" height="6" rx="1.5" fill="#e0f2fe" />
            <path d="M8 43h48M18 43v9M46 43v9" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'smart-transit':
        return (
          <>
            <rect x="12" y="22" width="28" height="20" rx="4" fill={accent} opacity="0.25" stroke={accent} strokeWidth="2.2" />
            <rect x="16" y="26" width="20" height="7" rx="1.5" fill="#bae6fd" />
            <circle cx="19" cy="44" r="3.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="33" cy="44" r="3.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <rect x="45" y="18" width="9" height="14" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <path d="M49.5 32v14" stroke="#94a3b8" strokeWidth="2.5" />
          </>
        );
      case 'delivery-drone':
        return (
          <>
            <path d="M14 22h12M38 22h12M20 22v6M44 22v6" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="18" y="28" width="28" height="7" rx="3.5" fill={accent} />
            <rect x="24" y="37" width="16" height="12" rx="2" fill="#f59e0b" opacity="0.85" stroke="#fef3c7" strokeWidth="1.5" />
            <path d="M27 35v2M37 35v2" stroke="#cbd5e1" strokeWidth="2" />
          </>
        );
      case 'industrial-robot':
        return (
          <>
            <rect x="14" y="45" width="22" height="7" rx="2" fill="#64748b" />
            <path d="M25 45V31l14-12 9 7" fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="25" cy="31" r="4" fill="#fef3c7" stroke={accent} strokeWidth="2" />
            <circle cx="39" cy="19" r="3.5" fill="#fef3c7" stroke={accent} strokeWidth="2" />
            <path d="M46 28l4 4M50 24l4 4" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'factory-ai':
        return (
          <>
            <rect x="16" y="18" width="32" height="28" rx="6" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.2" />
            <circle cx="32" cy="32" r="7" fill="none" stroke="#fde047" strokeWidth="2.2" />
            <circle cx="32" cy="32" r="2.5" fill="#fde047" />
            <path d="M24 12v6M32 12v6M40 12v6M24 46v6M32 46v6M40 46v6M10 26h6M10 38h6M48 26h6M48 38h6" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'automated-machinery':
        return (
          <>
            <rect x="10" y="38" width="44" height="10" rx="5" fill="#334155" stroke={accent} strokeWidth="2" />
            <circle cx="18" cy="43" r="2.5" fill={accent} />
            <circle cx="32" cy="43" r="2.5" fill={accent} />
            <circle cx="46" cy="43" r="2.5" fill={accent} />
            <rect x="16" y="24" width="12" height="12" rx="2" fill={accent} opacity="0.8" />
            <rect x="34" y="24" width="12" height="12" rx="2" fill="#fbbf24" opacity="0.6" />
          </>
        );
      case 'printer-3d':
        return (
          <>
            <rect x="14" y="14" width="36" height="36" rx="4" fill="none" stroke="#94a3b8" strokeWidth="2.2" />
            <path d="M16 24h32M32 14v12" stroke={accent} strokeWidth="2.2" />
            <polygon points="32,29 42,35 42,45 32,50 22,45 22,35" fill={accent} opacity="0.35" stroke={accent} strokeWidth="2" />
          </>
        );
      case 'smart-factory':
        return (
          <>
            <path d="M10 48V28l12 6v-6l12 6v-6l20 8v12H10z" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.2" />
            <path d="M44 26V14h6v14" fill="#64748b" />
            <circle cx="47" cy="10" r="3" fill="#34d399" />
            <rect x="16" y="38" width="6" height="5" fill="#fde047" />
            <rect x="26" y="38" width="6" height="5" fill="#fde047" />
            <rect x="36" y="38" width="6" height="5" fill="#fde047" />
          </>
        );
      case 'solar-energy':
        return (
          <>
            <circle cx="46" cy="16" r="6" fill="#fde047" />
            <polygon points="10,44 20,26 48,26 38,44" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="2" />
            <path d="M15 35h28M29 26l-10 18M38 26l-10 18M28 44v7M22 51h12" stroke="#93c5fd" strokeWidth="1.8" />
          </>
        );
      case 'wind-energy':
        return (
          <>
            <path d="M32 28v24M24 52h16" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="27" r="3.5" fill={accent} />
            <path d="M32 24L29 10l5 14M34 29l14 6-14-3M30 29L16 35l14-8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
          </>
        );
      case 'energy-storage':
        return (
          <>
            <rect x="16" y="18" width="32" height="32" rx="5" fill="#1e293b" stroke={accent} strokeWidth="2.4" />
            <rect x="25" y="13" width="14" height="5" rx="2" fill={accent} />
            <rect x="21" y="25" width="22" height="5" rx="1.5" fill="#4ade80" />
            <rect x="21" y="33" width="22" height="5" rx="1.5" fill="#4ade80" />
            <rect x="21" y="41" width="22" height="5" rx="1.5" fill="#22c55e" />
          </>
        );
      case 'smart-grid':
        return (
          <>
            <circle cx="32" cy="32" r="7" fill={accent} opacity="0.3" stroke={accent} strokeWidth="2.2" />
            <circle cx="15" cy="17" r="4" fill="#38bdf8" />
            <circle cx="49" cy="17" r="4" fill="#4ade80" />
            <circle cx="15" cy="47" r="4" fill="#fbbf24" />
            <circle cx="49" cy="47" r="4" fill="#a855f7" />
            <path d="M18 20l9 8M46 20l-9 8M18 44l9-8M46 44l-9-8" stroke="#fde047" strokeWidth="2" strokeDasharray="3 2" />
          </>
        );
      case 'biomass-energy':
        return (
          <>
            <path d="M18 46c0-14 6-24 14-28 8 4 14 14 14 28H18z" fill="#4d7c0f" opacity="0.4" stroke="#a3e635" strokeWidth="2.2" />
            <path d="M32 22c-6 5-7 13 0 18 7-5 6-13 0-18z" fill="#a3e635" />
            <path d="M32 32v14" stroke="#ecfccb" strokeWidth="2" />
          </>
        );
      case 'smart-farming':
        return (
          <>
            <path d="M10 46c8-4 15-4 22 0 7-4 14-4 22 0" fill="none" stroke="#4ade80" strokeWidth="2.5" />
            <path d="M22 44V30m0 0c-6-1-9-6-7-11 6-1 10 3 7 11zm0 0c6-1 9-6 7-11-6-1-10 3-7 11z" fill="#22c55e" stroke="#86efac" strokeWidth="1.5" />
            <path d="M44 22a8 8 0 0 1 8 8M44 16a14 14 0 0 1 14 14" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'agri-drone':
        return (
          <>
            <path d="M14 20h12M38 20h12M20 20v6M44 20v6" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="20" y="26" width="24" height="7" rx="3.5" fill="#22c55e" />
            <path d="M22 37l-3 7M32 37v8M42 37l3 7" stroke="#38bdf8" strokeWidth="2" strokeDasharray="2 3" strokeLinecap="round" />
            <path d="M12 50h40" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'auto-irrigation':
        return (
          <>
            <path d="M12 48h40M32 48V30" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            <path d="M32 30c-6-8-14-8-18 0M32 30c6-8 14-8 18 0" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="3 2" />
            <circle cx="32" cy="18" r="4" fill="#38bdf8" />
          </>
        );
      case 'moisture-sensor':
        return (
          <>
            <path d="M32 13c7 9 11 15 11 21a11 11 0 1 1-22 0c0-6 4-12 11-21z" fill="#0ea5e9" opacity="0.35" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M27 36l4 4 7-8" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'smart-greenhouse':
        return (
          <>
            <path d="M12 48V32a20 20 0 0 1 40 0v16H12z" fill="#10b981" opacity="0.22" stroke="#34d399" strokeWidth="2.2" />
            <path d="M32 12v36M12 34h40" stroke="#6ee7b7" strokeWidth="1.5" opacity="0.6" />
            <circle cx="24" cy="42" r="3.5" fill="#4ade80" />
            <circle cx="40" cy="42" r="3.5" fill="#4ade80" />
          </>
        );
      case 'ai-diagnosis':
        return (
          <>
            <rect x="14" y="14" width="36" height="36" rx="8" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.2" />
            <path d="M19 32h7l3-9 5 17 4-8h7" fill="none" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'surgical-robot':
        return (
          <>
            <path d="M16 46h32" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            <path d="M22 46l8-20 12 8" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M32 16v8M28 20h8" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'telemedicine':
        return (
          <>
            <rect x="14" y="16" width="36" height="26" rx="4" fill="#1e293b" stroke={accent} strokeWidth="2.2" />
            <path d="M26 48h12M32 42v6" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M32 23v12M26 29h12" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'health-wearable':
        return (
          <>
            <rect x="24" y="10" width="16" height="44" rx="4" fill="#334155" />
            <rect x="19" y="19" width="26" height="26" rx="7" fill="#0f172a" stroke={accent} strokeWidth="2.4" />
            <path d="M25 32h4l2-5 3 9 2-4h3" fill="none" stroke="#fb7185" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'ehr-system':
        return (
          <>
            <rect x="16" y="12" width="32" height="40" rx="4" fill={accent} opacity="0.2" stroke={accent} strokeWidth="2.2" />
            <path d="M24 22h16M24 30h16M24 38h10" stroke="#fecdd3" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="42" cy="40" r="5" fill="#10b981" />
          </>
        );
      case 'network-5g':
        return (
          <>
            <path d="M32 28v24M24 52l8-16 8 16" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="25" r="3.5" fill={accent} />
            <path d="M23 20a12 12 0 0 1 18 0M17 15a20 20 0 0 1 30 0" fill="none" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'iot-network':
        return (
          <>
            <circle cx="32" cy="32" r="6" fill={accent} />
            <circle cx="15" cy="32" r="4" fill="#38bdf8" />
            <circle cx="49" cy="32" r="4" fill="#38bdf8" />
            <circle cx="32" cy="15" r="4" fill="#4ade80" />
            <circle cx="32" cy="49" r="4" fill="#fbbf24" />
            <path d="M19 32h7M38 32h7M32 19v7M32 38v7" stroke="#c4b5fd" strokeWidth="2" />
          </>
        );
      case 'cloud-computing':
        return (
          <>
            <path d="M18 42h28a9 9 0 0 0 1-18 13 13 0 0 0-25-3 9 9 0 0 0-4 21z" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.2" />
            <rect x="22" y="34" width="20" height="5" rx="1.5" fill="#e0e7ff" />
            <rect x="22" y="42" width="20" height="5" rx="1.5" fill="#c7d2fe" />
          </>
        );
      case 'general-ai':
        return (
          <>
            <polygon points="32,12 49,22 49,42 32,52 15,42 15,22" fill={accent} opacity="0.25" stroke={accent} strokeWidth="2.2" />
            <circle cx="32" cy="32" r="6" fill="#c4b5fd" />
            <path d="M32 18v8M32 38v8M20 25l7 4M37 35l7 4M44 25l-7 4M27 35l-7 4" stroke="#e9d5ff" strokeWidth="1.8" />
          </>
        );
      case 'online-learning':
        return (
          <>
            <polygon points="32,16 52,25 32,34 12,25" fill="#ec4899" opacity="0.35" stroke="#f472b6" strokeWidth="2.2" />
            <path d="M20 29v12c0 4 24 4 24 0V29M50 26v13" fill="none" stroke="#f9a8d4" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'smart-recycling':
        return (
          <>
            <path d="M24 22l8-10 8 10M44 36l6 10H38M20 36l-6 10h12" fill="none" stroke="#2dd4bf" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="34" r="7" fill="#14b8a6" opacity="0.3" stroke="#5eead4" strokeWidth="2" />
          </>
        );
      case 'wastewater-treatment':
        return (
          <>
            <path d="M10 38c6-5 12-5 18 0s12 5 18 0 8-3 8-3" fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M10 47c6-5 12-5 18 0s12 5 18 0 8-3 8-3" fill="none" stroke="#2dd4bf" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="32" cy="22" r="8" fill="#14b8a6" opacity="0.3" stroke="#5eead4" strokeWidth="2" />
            <path d="M28 22l3 3 5-6" fill="none" stroke="#ccfbf1" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'air-quality-monitor':
        return (
          <>
            <path d="M14 26h26a5 5 0 1 0-5-5M14 35h34a5 5 0 1 1-5 5M14 44h18" fill="none" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'carbon-capture':
        return (
          <>
            <rect x="16" y="20" width="12" height="30" rx="3" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2" />
            <rect x="36" y="20" width="12" height="30" rx="3" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2" />
            <path d="M22 14c4-4 16-4 20 0M28 34h8" fill="none" stroke="#99f6e4" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );
      case 'online-finance-booking':
        return (
          <>
            <rect x="12" y="18" width="40" height="28" rx="5" fill="#0ea5e9" opacity="0.24" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M12 27h40" stroke="#7dd3fc" strokeWidth="2.4" />
            <circle cx="24" cy="37" r="4" fill="#fde047" />
            <path d="M34 37h12M38 33l4 4-4 4" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'biodegradable-packaging':
        return (
          <>
            <path d="M20 22h24l3 26H17l3-26z" fill="#10b981" opacity="0.28" stroke="#34d399" strokeWidth="2.2" />
            <path d="M26 22v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#6ee7b7" strokeWidth="2.2" />
            <path d="M32 30c-5 2-6 8 0 11 6-3 5-9 0-11z" fill="#4ade80" />
          </>
        );
      case 'combustion-car':
        return (
          <>
            <path d="M12 42h36l-3-10c-1-3-3-5-6-5H21c-3 0-5 2-6 5l-3 10z" fill="#ef4444" opacity="0.28" stroke="#f87171" strokeWidth="2.2" />
            <circle cx="20" cy="44" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="40" cy="44" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="52" cy="24" r="5" fill="#94a3b8" opacity="0.7" />
            <circle cx="48" cy="32" r="3.5" fill="#64748b" opacity="0.8" />
          </>
        );
      case 'coal-power-plant':
        return (
          <>
            <rect x="12" y="34" width="40" height="16" rx="2" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
            <rect x="18" y="20" width="8" height="14" fill="#475569" />
            <rect x="34" y="18" width="8" height="16" fill="#475569" />
            <circle cx="24" cy="13" r="4.5" fill="#94a3b8" opacity="0.75" />
            <circle cx="40" cy="11" r="5.5" fill="#64748b" opacity="0.85" />
          </>
        );
      case 'single-use-plastic-factory':
        return (
          <>
            <rect x="16" y="22" width="32" height="28" rx="4" fill="#991b1b" opacity="0.32" stroke="#f87171" strokeWidth="2.2" />
            <path d="M24 22v-6h16v6" stroke="#fca5a5" strokeWidth="2" />
            <path d="M26 34l12 10M38 34L26 44" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
          </>
        );
      case 'auto-waste-mgmt':
      default:
        return (
          <>
            <rect x="20" y="20" width="24" height="30" rx="4" fill="#059669" opacity="0.3" stroke="#34d399" strokeWidth="2.2" />
            <path d="M16 20h32M26 15h12" stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M27 28v14M32 28v14M37 28v14" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#F8FAFC" stroke={accent} strokeOpacity="0.35" strokeWidth="1.8" />
      {renderGlyph()}
    </svg>
  );
};
