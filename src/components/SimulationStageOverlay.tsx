import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Flame,
  Leaf,
  PartyPopper,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { TECH_MAP } from '../data/technologies';
import type { SimulationResult } from '../types/game';
import { CitizenReactionsPanel } from './CitizenReactionsPanel';

interface SimulationStageOverlayProps {
  result: SimulationResult;
  buildTrigger: number;
  hideCitizenCard?: boolean;
  onProceedToAnalysis: () => void;
  onEditChoices: () => void;
}

export const SimulationStageOverlay: React.FC<SimulationStageOverlayProps> = ({
  result,
  buildTrigger,
  hideCitizenCard = false,
  onProceedToAnalysis,
  onEditChoices,
}) => {
  const [revealedCount, setRevealedCount] = useState(0);
  const total = result.selectedTechIds.length;
  const isExplosion = result.outcome === 'explosion';
  const { holisticSummary } = result;

  useEffect(() => {
    setRevealedCount(0);
    if (total === 0) return;
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setRevealedCount(current);
      if (current >= total) {
        clearInterval(interval);
      }
    }, 160);
    return () => clearInterval(interval);
  }, [buildTrigger, total]);

  const isBuilding = revealedCount < total;
  const latestTechId = result.selectedTechIds[Math.max(0, revealedCount - 1)];
  const latestTech = latestTechId ? TECH_MAP[latestTechId] : null;

  const metrics = [
    {
      label: 'คุณภาพชีวิต',
      value: result.cityMetrics.qualityOfLife,
      icon: Activity,
      bar: 'from-sky-500 to-cyan-300',
      text: 'text-sky-300',
    },
    {
      label: 'ความมั่นคงทางเศรษฐกิจ',
      value: result.cityMetrics.economicStability,
      icon: TrendingUp,
      bar: 'from-amber-500 to-yellow-300',
      text: 'text-amber-300',
    },
    {
      label: 'ความยั่งยืนสิ่งแวดล้อม',
      value: result.cityMetrics.environmentalSustainability,
      icon: Leaf,
      bar: 'from-emerald-500 to-teal-300',
      text: 'text-emerald-300',
    },
    {
      label: 'ระดับการพัฒนาเทคโนโลยี',
      value: result.cityMetrics.techDevelopment,
      icon: Cpu,
      bar: 'from-violet-500 to-fuchsia-300',
      text: 'text-violet-300',
    },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top-Left Live Construction & City Status HUD */}
      <div className="pointer-events-auto w-72 space-y-2.5 sm:w-80 animate-slide-up">
          {/* Outcome Verdict Card */}
          <div
            className={`rounded-2xl border p-3.5 shadow-2xl backdrop-blur-xl ${
              isExplosion
                ? 'border-rose-500/70 bg-rose-950/88 shadow-rose-600/25'
                : 'border-emerald-400/60 bg-slate-950/88 shadow-emerald-500/20'
            }`}
          >
            <div className="flex items-center gap-2">
              {isExplosion ? (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/25 text-rose-300 animate-pulse">
                  <Flame className="h-5 w-5" />
                </div>
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/25 text-emerald-300">
                  <PartyPopper className="h-5 w-5" />
                </div>
              )}
              <div>
                <div
                  className={`text-xs font-extrabold ${
                    isExplosion ? 'text-rose-200' : 'text-emerald-300'
                  }`}
                >
                  {isExplosion
                    ? 'วิกฤตเมืองระเบิด! ผลลบ > ผลบวก'
                    : 'เมืองสนุกสนานและน่าอยู่! ผลบวก > ผลลบ'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-200">
                  ผลบวกรวม <strong className="text-emerald-300">{holisticSummary.totalPositiveScore}</strong>{' '}
                  vs ผลลบรวม <strong className="text-rose-300">{holisticSummary.totalNegativeScore}</strong>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300">
              <span className="flex items-center gap-1">
                {isBuilding ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300" />
                    กำลังจำลองเมือง 3D...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ติดตั้งเทคโนโลยีครบแล้ว
                  </>
                )}
              </span>
              <span className="font-display font-bold text-white">
                {revealedCount}/{total}
              </span>
            </div>

            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isExplosion
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                }`}
                style={{ width: `${total > 0 ? (revealedCount / total) * 100 : 100}%` }}
              />
            </div>

            {latestTech && (
              <div className="mt-1.5 truncate text-[11px] text-slate-300">
                {isBuilding ? 'กำลังติดตั้ง: ' : 'ติดตั้งล่าสุด: '}
                <strong className="text-cyan-200">{latestTech.cityVisual.label}</strong>
              </div>
            )}
          </div>

          {/* 4 City Metrics Bars */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-950/85 p-3.5 shadow-xl backdrop-blur-xl">
            <div className="mb-2.5 text-xs font-bold text-white">แถบสถานะเมืองหลังการพัฒนา</div>
            <div className="space-y-2.5">
              {metrics.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-200">
                        <Icon className={`h-3.5 w-3.5 ${m.text}`} />
                        {m.label}
                      </span>
                      <span className={`font-display font-bold ${m.text}`}>{m.value}/100</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${m.bar} transition-all duration-700`}
                        style={{ width: `${m.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {(result.synergiesTriggered.length > 0 || result.conflictsTriggered.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800 pt-2.5">
                {result.synergiesTriggered.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    ส่งเสริมกัน {result.synergiesTriggered.length} คู่
                  </span>
                )}
                {result.conflictsTriggered.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                    <AlertTriangle className="h-3 w-3" />
                    ข้อขัดแย้ง {result.conflictsTriggered.length} จุด
                  </span>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Top-Right Pinned Expressive Resident Faces Panel (Always prominently visible on Step 5!) */}
      {!hideCitizenCard && (
        <div className="pointer-events-none absolute right-4 top-4 z-30">
          <CitizenReactionsPanel
            satisfaction={holisticSummary.citizenSatisfaction}
            mood={holisticSummary.citizenMood}
            moodLabel={holisticSummary.citizenMoodLabel}
            compact
          />
        </div>
      )}

      {/* Bottom-Right Action CTA */}
      <div className="pointer-events-auto flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onEditChoices}
          className="rounded-xl border border-slate-700 bg-slate-950/85 px-4 py-2.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-white"
        >
          ปรับเปลี่ยนเทคโนโลยี
        </button>
        <button
          type="button"
          onClick={onProceedToAnalysis}
          className={`flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-slate-950 shadow-xl transition hover:brightness-110 ${
            isExplosion
              ? 'bg-gradient-to-r from-amber-400 to-rose-400 shadow-rose-500/30'
              : 'bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-cyan-500/30'
          }`}
        >
          วิเคราะห์ผลกระทบแบบองค์รวม
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
