import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Cpu,
  Flame,
  Info,
  Leaf,
  PartyPopper,
  SlidersHorizontal,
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
  onProceedToReflect: () => void;
  onEditChoices: () => void;
}

type SimTab = 'visual' | 'engine' | 'learning';

export const SimulationStageOverlay: React.FC<SimulationStageOverlayProps> = ({
  result,
  buildTrigger,
  hideCitizenCard = false,
  onProceedToReflect,
  onEditChoices,
}) => {
  const [revealedCount, setRevealedCount] = useState(0);
  const [activeTab, setActiveTab] = useState<SimTab>('engine');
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
    }, 150);
    return () => clearInterval(interval);
  }, [buildTrigger, total]);

  const isBuilding = revealedCount < total;
  const latestTechId = result.selectedTechIds[Math.max(0, revealedCount - 1)];
  const latestTech = latestTechId ? TECH_MAP[latestTechId] : null;
  const selectedTechs = result.selectedTechIds.map((id) => TECH_MAP[id]).filter(Boolean);

  const metrics = [
    {
      label: 'คุณภาพชีวิต',
      value: result.cityMetrics.qualityOfLife,
      icon: Activity,
      bar: 'bg-blue-500',
      text: 'text-blue-600',
    },
    {
      label: 'ความมั่นคงทางเศรษฐกิจ',
      value: result.cityMetrics.economicStability,
      icon: TrendingUp,
      bar: 'bg-amber-500',
      text: 'text-amber-600',
    },
    {
      label: 'ความยั่งยืนสิ่งแวดล้อม',
      value: result.cityMetrics.environmentalSustainability,
      icon: Leaf,
      bar: 'bg-green-600',
      text: 'text-green-600',
    },
    {
      label: 'ระดับการพัฒนาเทคโนโลยี',
      value: result.cityMetrics.techDevelopment,
      icon: Cpu,
      bar: 'bg-indigo-500',
      text: 'text-indigo-600',
    },
  ];

  const totalScoreSum = Math.max(
    1,
    holisticSummary.totalPositiveScore + holisticSummary.totalNegativeScore,
  );
  const posPct = Math.round((holisticSummary.totalPositiveScore / totalScoreSum) * 100);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top-Left Clean Light HUD separating 3 layers: 3D Visuals / Simulation Engine / Learning Conclusion */}
      <div className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] sm:w-[350px] animate-slide-up">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur-md">
          {/* Compact Outcome Header */}
          <div
            className={`border-b px-4 py-3 ${
              isExplosion
                ? 'border-red-200 bg-red-50'
                : 'border-green-200 bg-green-50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isExplosion ? (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 animate-pulse">
                  <Flame className="h-5 w-5" />
                </div>
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
                  <PartyPopper className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <div
                  className={`text-xs font-bold ${
                    isExplosion ? 'text-red-700' : 'text-green-700'
                  }`}
                >
                  {isExplosion
                    ? 'วิกฤตเมืองระเบิด! (ผลลบ > ผลบวก)'
                    : 'เมืองพัฒนาอย่างสมดุล (ผลบวก > ผลลบ)'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  ผลบวกรวม <strong className="text-green-700">{holisticSummary.totalPositiveScore}</strong>{' '}
                  เทียบกับ ผลลบรวม{' '}
                  <strong className="text-red-600">{holisticSummary.totalNegativeScore}</strong>
                </div>
              </div>
            </div>

            {/* Construction progress bar */}
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-600">
              <span className="flex items-center gap-1">
                {isBuilding ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-500" />
                    กำลังติดตั้งเทคโนโลยีลงเมือง...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                    จำลองเมือง 3 มิติเรียบร้อยแล้ว
                  </>
                )}
              </span>
              <span className="font-display font-bold text-slate-800">
                {revealedCount}/{total}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isExplosion ? 'bg-red-500' : 'bg-blue-500'
                }`}
                style={{ width: `${total > 0 ? (revealedCount / total) * 100 : 100}%` }}
              />
            </div>
          </div>

          {/* 3-Layer Segmented Switcher (PART 3.2 Step 5) */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-[#F6F8FC] p-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('engine')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                activeTab === 'engine'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              ผลจำลอง
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('visual')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                activeTab === 'visual'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              วัตถุ 3D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('learning')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                activeTab === 'learning'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              สรุปเรียนรู้
            </button>
          </div>

          {/* Tab Content */}
          <div className="max-h-[44vh] overflow-y-auto p-3.5">
            {activeTab === 'engine' && (
              <div className="space-y-3">
                <div className="text-[11px] font-semibold text-slate-500">
                  ผลการคำนวณจาก Simulation Engine (จากข้อมูลเทคโนโลยีจริง)
                </div>

                <div className="space-y-2.5">
                  {metrics.map((m) => {
                    const Icon = m.icon;
                    return (
                      <div key={m.label}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 font-medium text-slate-700">
                            <Icon className={`h-3.5 w-3.5 ${m.text}`} />
                            {m.label}
                          </span>
                          <span className={`font-display font-bold ${m.text}`}>
                            {m.value}/100
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${m.bar} transition-all duration-700`}
                            style={{ width: `${m.value}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Positive vs Negative Balance Bar */}
                <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-2.5">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-green-700">ผลเชิงบวก {posPct}%</span>
                    <span className="text-red-600">ผลเชิงลบ {100 - posPct}%</span>
                  </div>
                  <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="bg-green-500 transition-all duration-500" style={{ width: `${posPct}%` }} />
                    <div className="bg-red-500 transition-all duration-500" style={{ width: `${100 - posPct}%` }} />
                  </div>
                </div>

                {/* Synergies & Conflicts Badges */}
                {(result.synergiesTriggered.length > 0 || result.conflictsTriggered.length > 0) && (
                  <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                    {result.synergiesTriggered.length > 0 && (
                      <div className="rounded-xl border border-green-200 bg-green-50 px-2.5 py-2 text-[11px] text-green-800">
                        <div className="flex items-center gap-1 font-bold">
                          <Sparkles className="h-3.5 w-3.5 text-green-600" />
                          เทคโนโลยีทำงานส่งเสริมกัน {result.synergiesTriggered.length} คู่
                        </div>
                        <div className="mt-0.5 text-green-700">
                          {result.synergiesTriggered[0].name}
                        </div>
                      </div>
                    )}
                    {result.conflictsTriggered.length > 0 && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-800">
                        <div className="flex items-center gap-1 font-bold">
                          <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                          พบผลกระทบซ้ำซ้อน/ข้อขัดแย้ง {result.conflictsTriggered.length} จุด
                        </div>
                        <div className="mt-0.5 text-red-700">
                          {result.conflictsTriggered[0].name}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'visual' && (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-2.5 text-[11px] leading-relaxed text-blue-800">
                  <div className="flex items-center gap-1 font-bold">
                    <Info className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                    การแยกสื่อจำลอง 3 มิติออกจากหลักฐานทางวิทยาศาสตร์
                  </div>
                  <p className="mt-1 text-blue-700">
                    วัตถุ 3 มิติในฉากเป็นเพียงตัวแทนเชิงภาพเพื่อให้เห็นการเปลี่ยนแปลงของโครงสร้างเมือง
                    ไม่ใช่หลักฐานการทดลองทางวิทยาศาสตร์โดยตรง
                  </p>
                </div>

                {latestTech && (
                  <div className="text-[11px] text-slate-600">
                    {isBuilding ? 'กำลังติดตั้ง: ' : 'ติดตั้งล่าสุด: '}
                    <strong className="text-slate-800">{latestTech.cityVisual.label}</strong>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-700">
                    องค์ประกอบ 3 มิติที่ปรากฏในเมือง ({selectedTechs.length} รายการ)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTechs.map((tech) => (
                      <span
                        key={tech.id}
                        className="rounded-lg border border-slate-200 bg-[#F6F8FC] px-2 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {tech.cityVisual.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'learning' && (
              <div className="space-y-2.5 text-xs">
                <div className="text-[11px] font-semibold text-slate-500">
                  ข้อสรุปเชิงการเรียนรู้เบื้องต้น
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3">
                  <div className="font-bold text-slate-800">{holisticSummary.headline}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {holisticSummary.narrative}
                  </p>
                </div>
                {holisticSummary.learningTakeaways.slice(0, 2).map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/50 p-2.5 text-[11px] text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top-Right Pinned Expressive Resident Faces Panel (Strictly post-confirmation by score tier) */}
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
          className="rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
        >
          ปรับเปลี่ยนเทคโนโลยี
        </button>
        <button
          type="button"
          onClick={onProceedToReflect}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
        >
          ไปขั้นที่ 6: สะท้อนการเรียนรู้และสรุปผล
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
