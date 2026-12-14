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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-slate-900 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-950/60 p-5">
          <div className="flex items-center gap-4">
            <TechIllustration techId={tech.id} category={tech.category} className="h-16 w-16 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-800 px-2 py-0.5 font-display text-xs font-bold text-slate-300">
                  {tech.code}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badgeClass}`}>
                  {cat.name}
                </span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-white">{tech.name}</h2>
              <p className="text-xs text-slate-400">{tech.englishName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-5 overflow-y-auto p-5 text-sm">
          <p className="leading-relaxed text-slate-200">{tech.description}</p>

          {/* Resource & 3D Preview Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                เงินลงทุนเริ่มต้น
              </div>
              <div className="mt-1 font-display text-sm font-bold text-amber-300">
                {'●'.repeat(tech.investmentCost)}
                <span className="text-slate-600">{'●'.repeat(5 - tech.investmentCost)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <AlertTriangle className="h-3.5 w-3.5 text-orange-400" />
                ค่าบำรุงรักษา
              </div>
              <div className="mt-1 font-display text-sm font-bold text-orange-300">
                {'●'.repeat(tech.maintenanceCost)}
                <span className="text-slate-600">{'●'.repeat(5 - tech.maintenanceCost)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="h-3.5 w-3.5 text-yellow-400" />
                สมดุลพลังงาน
              </div>
              <div
                className={`mt-1 text-xs font-bold ${
                  tech.energyBalance > 0
                    ? 'text-emerald-300'
                    : tech.energyBalance < -2
                      ? 'text-rose-300'
                      : 'text-slate-200'
                }`}
              >
                {tech.energyBalance > 0
                  ? `ผลิตพลังงานสะอาด (+${tech.energyBalance})`
                  : tech.energyBalance === 0
                    ? 'ใช้พลังงานต่ำมาก'
                    : `ใช้พลังงานไฟฟ้า (${tech.energyBalance})`}
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3">
              <div className="flex items-center gap-1.5 text-xs text-cyan-300">
                <Box className="h-3.5 w-3.5" />
                องค์ประกอบ 3D ในเมือง
              </div>
              <div className="mt-1 text-xs font-semibold text-white">{tech.cityVisual.label}</div>
            </div>
          </div>

          {/* Solvable Problems */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              ปัญหาที่สามารถแก้ไขได้
            </h3>
            <ul className="mt-2 space-y-1.5 text-slate-200">
              {tech.solvableProblems.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Benefits vs Limitations */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                ประโยชน์หลัก
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-emerald-100">
                {tech.benefits.map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                ข้อจำกัดและสิ่งที่ต้องระวัง
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-rose-100">
                {tech.limitations.map((l, i) => (
                  <li key={i}>• {l}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3-Dimension Impacts Preview */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              ผลกระทบ 3 ด้านที่อาจเกิดขึ้นเมื่อนำมาใช้งาน
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                { title: 'มนุษย์และสังคม', icon: Users, color: 'text-sky-300', data: tech.impacts.society },
                { title: 'เศรษฐกิจ', icon: TrendingUp, color: 'text-amber-300', data: tech.impacts.economy },
                { title: 'สิ่งแวดล้อม', icon: Leaf, color: 'text-emerald-300', data: tech.impacts.environment },
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <div key={d.title} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${d.color}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {d.title}
                    </div>
                    <div className="mt-2 space-y-1 text-[11px]">
                      {d.data.positive.map((p, i) => (
                        <p key={`p-${i}`} className="text-emerald-300">
                          + {p}
                        </p>
                      ))}
                      {d.data.negative.map((n, i) => (
                        <p key={`n-${i}`} className="text-rose-300">
                          − {n}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Related Causes */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3">
            <div className="text-xs font-semibold text-slate-400">
              สาเหตุการเปลี่ยนแปลงเทคโนโลยีที่เกี่ยวข้อง:
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CAUSES.filter((c) => tech.causeRelevance[c.id] >= 2).map((c) => (
                <span
                  key={c.id}
                  className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-200"
                >
                  {c.order}. {c.shortTitle}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/80 px-5 py-3.5">
          <p className="text-xs text-slate-400">
            การเปลี่ยนแปลง 3D: <span className="text-cyan-300">{tech.cityVisual.changeDescription}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              ปิด
            </button>
            {onToggleSelect && (
              <button
                type="button"
                onClick={() => onToggleSelect(tech.id)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isSelectedInCurrentCause
                    ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/50 hover:bg-rose-500/30'
                    : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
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
