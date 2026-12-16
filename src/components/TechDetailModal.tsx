import React from 'react';
import {
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  Coins,
  Leaf,
  Plus,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { CAUSES } from '../data/causes';
import type { CauseId, Technology } from '../types/game';
import { TechIllustration } from './TechIllustration';

interface TechDetailModalProps {
  tech: Technology | null;
  isSelectedInCurrentCause: boolean;
  currentCauseId?: CauseId;
  onToggleSelect?: (techId: string) => void;
  onClose: () => void;
}

export const TechDetailModal: React.FC<TechDetailModalProps> = ({
  tech,
  isSelectedInCurrentCause,
  onToggleSelect,
  onClose,
}) => {
  if (!tech) return null;
  const cat = CATEGORY_MAP[tech.category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#F6F8FC] p-5">
          <div className="flex items-center gap-4">
            <TechIllustration techId={tech.id} category={tech.category} className="h-16 w-16 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-display text-xs font-bold text-slate-600">
                  {tech.code}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cat.badgeClass}`}>
                  {cat.name}
                </span>
                {tech.isHighRiskLegacy && (
                  <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">
                    เทคโนโลยีดั้งเดิม (ความเสี่ยงมลพิษสูง)
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900">{tech.name}</h2>
              <p className="text-xs text-slate-500">{tech.englishName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-5 overflow-y-auto p-5 text-sm">
          <p className="leading-relaxed text-slate-700">{tech.description}</p>

          {/* Resource & 3D Preview Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                เงินลงทุนเริ่มต้น
              </div>
              <div className="mt-1 font-display text-sm font-bold text-amber-600">
                {'●'.repeat(tech.investmentCost)}
                <span className="text-slate-300">{'●'.repeat(5 - tech.investmentCost)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
                ค่าบำรุงรักษา
              </div>
              <div className="mt-1 font-display text-sm font-bold text-orange-600">
                {'●'.repeat(tech.maintenanceCost)}
                <span className="text-slate-300">{'●'.repeat(5 - tech.maintenanceCost)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Zap className="h-3.5 w-3.5 text-blue-500" />
                สมดุลพลังงาน
              </div>
              <div
                className={`mt-1 text-xs font-bold ${
                  tech.energyBalance > 0
                    ? 'text-green-700'
                    : tech.energyBalance < -2
                      ? 'text-red-600'
                      : 'text-slate-700'
                }`}
              >
                {tech.energyBalance > 0
                  ? `ผลิตพลังงานสะอาด (+${tech.energyBalance})`
                  : tech.energyBalance === 0
                    ? 'ใช้พลังงานต่ำมาก'
                    : `ใช้พลังงานไฟฟ้า (${tech.energyBalance})`}
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-blue-700">
                <Box className="h-3.5 w-3.5" />
                องค์ประกอบ 3D
              </div>
              <div className="mt-1 text-xs font-bold text-slate-800">{tech.cityVisual.label}</div>
            </div>
          </div>

          {/* Solvable Problems */}
          <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4">
            <h3 className="text-xs font-bold text-blue-700">
              ความสามารถและการตอบสนองต่อปัญหา/สถานการณ์
            </h3>
            <ul className="mt-2 space-y-1.5 text-slate-700">
              {tech.solvableProblems.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Benefits vs Limitations */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-green-200 bg-green-50/70 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                ประโยชน์หลัก
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {tech.benefits.map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-red-700">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                ข้อจำกัดและสิ่งที่ต้องระวัง
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {tech.limitations.map((l, i) => (
                  <li key={i}>• {l}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3-Dimension Impacts Preview */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold text-slate-500">
              ผลกระทบ 3 ด้านที่อาจเกิดขึ้นเมื่อนำมาใช้งาน
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                { title: 'มนุษย์และสังคม', icon: Users, color: 'text-blue-700', data: tech.impacts.society },
                { title: 'เศรษฐกิจ', icon: TrendingUp, color: 'text-amber-700', data: tech.impacts.economy },
                { title: 'สิ่งแวดล้อม', icon: Leaf, color: 'text-green-700', data: tech.impacts.environment },
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <div key={d.title} className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${d.color}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {d.title}
                    </div>
                    <div className="mt-2 space-y-1 text-[11px]">
                      {d.data.positive.map((p, i) => (
                        <p key={`p-${i}`} className="text-green-700">
                          + {p}
                        </p>
                      ))}
                      {d.data.negative.map((n, i) => (
                        <p key={`n-${i}`} className="text-red-700">
                          − {n}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Related Factors */}
          <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
            <div className="text-xs font-semibold text-slate-500">
              ปัจจัยการเปลี่ยนแปลงเทคโนโลยีที่เทคโนโลยีนี้สามารถตอบสนองได้:
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CAUSES.filter((c) => tech.causeRelevance[c.id] >= 2).map((c) => (
                <span
                  key={c.id}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {c.shortTitle}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F6F8FC] px-5 py-3.5">
          <p className="text-xs text-slate-500">
            วัตถุ 3D ในฉาก: <span className="font-semibold text-blue-700">{tech.cityVisual.changeDescription}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              ปิด
            </button>
            {onToggleSelect && (
              <button
                type="button"
                onClick={() => onToggleSelect(tech.id)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isSelectedInCurrentCause
                    ? 'bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isSelectedInCurrentCause ? (
                  <>
                    <Check className="h-4 w-4" />
                    เลือกไว้แล้ว (คลิกเพื่อยกเลิก)
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    เลือกเทคโนโลยีนี้
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
