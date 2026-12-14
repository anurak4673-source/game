import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  GitBranch,
  Leaf,
  MinusCircle,
  PartyPopper,
  PlusCircle,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { SimulationResult } from '../types/game';
import { CitizenReactionsPanel } from './CitizenReactionsPanel';

interface ImpactAnalysisPanelProps {
  groupName: string;
  result: SimulationResult;
  onBackToCity: () => void;
  onProceedToSummary: () => void;
}

export const ImpactAnalysisPanel: React.FC<ImpactAnalysisPanelProps> = ({
  groupName,
  result,
  onBackToCity,
  onProceedToSummary,
}) => {
  const { holisticSummary } = result;
  const isExplosion = holisticSummary.outcome === 'explosion';

  const dimensions = [
    {
      id: 'society' as const,
      title: '1. ด้านมนุษย์และสังคม',
      icon: Users,
      accentText: 'text-sky-300',
      report: result.impacts.society,
    },
    {
      id: 'economy' as const,
      title: '2. ด้านเศรษฐกิจ',
      icon: TrendingUp,
      accentText: 'text-amber-300',
      report: result.impacts.economy,
    },
    {
      id: 'environment' as const,
      title: '3. ด้านสิ่งแวดล้อม',
      icon: Leaf,
      accentText: 'text-emerald-300',
      report: result.impacts.environment,
    },
  ];

  const totalCombined = Math.max(
    1,
    holisticSummary.totalPositiveScore + holisticSummary.totalNegativeScore,
  );
  const posRatioPct = Math.round((holisticSummary.totalPositiveScore / totalCombined) * 100);
  const negRatioPct = 100 - posRatioPct;

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/92 p-4 backdrop-blur-md sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-6xl space-y-5 pb-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cyan-400/30 bg-slate-900/95 p-5 shadow-xl">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
              ขั้นที่ 6: สรุปและวิเคราะห์ผลกระทบแบบองค์รวม (Holistic System Impact)
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              ภาพรวมผลกระทบทั้งหมดของเมืองกลุ่ม {groupName}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              เชื่อมโยงผลกระทบทั้งด้านมนุษย์และสังคม เศรษฐกิจ และสิ่งแวดล้อมเป็นระบบเดียว เพื่อให้เห็นภาพรวมและเหตุผลของผลลัพธ์จริง
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToCity}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับไปดูเมือง 3D
            </button>
            <button
              type="button"
              onClick={onProceedToSummary}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              <Award className="h-4 w-4" />
              ดูแดชบอร์ดสรุปผลและคะแนนรวม
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* CENTERPIECE: Holistic Impact Summary Card */}
        <div
          className={`rounded-3xl border p-6 shadow-2xl ${
            isExplosion
              ? 'border-rose-500/50 bg-gradient-to-br from-rose-950/80 via-slate-900 to-slate-950'
              : 'border-emerald-400/45 bg-gradient-to-br from-emerald-950/55 via-slate-900 to-cyan-950/60'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-extrabold ${
                  isExplosion
                    ? 'bg-rose-500/25 text-rose-200'
                    : 'bg-emerald-500/25 text-emerald-200'
                }`}
              >
                {isExplosion ? (
                  <>
                    <Flame className="h-4 w-4" />
                    ชะตากรรมเมือง: เกิดวิกฤตระเบิด (ผลกระทบเชิงลบมากกว่าเชิงบวก)
                  </>
                ) : (
                  <>
                    <PartyPopper className="h-4 w-4" />
                    ชะตากรรมเมือง: เมืองสนุกสนาน น่าอยู่ (ผลกระทบเชิงบวกมากกว่าเชิงลบ)
                  </>
                )}
              </div>
              <h3 className="mt-3 text-xl font-extrabold text-white sm:text-2xl">
                {holisticSummary.headline}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {holisticSummary.narrative}
              </p>
            </div>

            {/* Holistic Positive vs Negative Balance Gauge */}
            <div className="w-full rounded-2xl border border-white/10 bg-slate-950/75 p-4 sm:w-72">
              <div className="text-xs font-bold text-slate-300">ดุลยภาพผลกระทบองค์รวม</div>
              <div className="mt-2.5 flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-emerald-300">ผลเชิงบวกรวม</div>
                  <div className="font-display text-2xl font-extrabold text-emerald-300">
                    {holisticSummary.totalPositiveScore}
                  </div>
                </div>
                <div className="text-center text-xs font-bold text-slate-400">VS</div>
                <div className="text-right">
                  <div className="text-[11px] text-rose-300">ผลเชิงลบรวม</div>
                  <div className="font-display text-2xl font-extrabold text-rose-300">
                    {holisticSummary.totalNegativeScore}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-700"
                  style={{ width: `${posRatioPct}%` }}
                />
                <div
                  className="bg-gradient-to-r from-orange-500 to-rose-500 transition-all duration-700"
                  style={{ width: `${negRatioPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] text-slate-400">
                <span>เชิงบวก {posRatioPct}%</span>
                <span>เชิงลบ {negRatioPct}%</span>
              </div>
            </div>
          </div>

          {/* Holistic Cross-Dimension System Chains */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <GitBranch className="h-4 w-4" />
              ห่วงโซ่ความเชื่อมโยงผลกระทบแบบองค์รวม (สังคม ↔ เศรษฐกิจ ↔ สิ่งแวดล้อม)
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {holisticSummary.systemLinks.map((link, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3.5 ${
                    link.polarity === 'positive'
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : link.polarity === 'negative'
                        ? 'border-rose-500/35 bg-rose-500/10'
                        : 'border-amber-400/30 bg-amber-500/10'
                  }`}
                >
                  <div className="text-xs font-bold text-white">{link.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">{link.chain}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Takeaways aligned with พอยต์.pptx */}
          <div className="mt-4 rounded-2xl border border-cyan-400/25 bg-slate-950/60 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <BookOpen className="h-4 w-4" />
              สรุปองค์ความรู้สำคัญตามเป้าหมายบทเรียน (การเปลี่ยนแปลงของเทคโนโลยี)
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
              {holisticSummary.learningTakeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4 Residents Emotional Satisfaction Panel */}
        <CitizenReactionsPanel
          satisfaction={holisticSummary.citizenSatisfaction}
          mood={holisticSummary.citizenMood}
          moodLabel={holisticSummary.citizenMoodLabel}
        />

        {/* Supporting Details: All 3 Dimensions Visible Together (Holistic Side-by-Side) */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-200">
            รายละเอียดผลกระทบประกอบทั้ง 3 ด้าน (แสดงร่วมกันเพื่อเปรียบเทียบเชิงระบบ)
          </h3>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {dimensions.map((dim) => {
              const Icon = dim.icon;
              return (
                <div
                  key={dim.id}
                  className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className={`flex items-center gap-2 text-sm font-extrabold ${dim.accentText}`}>
                      <Icon className="h-4 w-4" />
                      {dim.title}
                    </span>
                    <span className="rounded-lg bg-slate-950 px-2.5 py-0.5 font-display text-sm font-extrabold text-white">
                      {dim.report.netScore}/100
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {dim.report.summary}
                  </p>

                  {/* Positive Box */}
                  <div className="mt-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-emerald-300">
                      <span className="flex items-center gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        ประโยชน์ / ผลเชิงบวก
                      </span>
                      <span className="font-display">{dim.report.positiveScore}</span>
                    </div>
                    <div className="space-y-2">
                      {dim.report.positiveItems.length === 0 ? (
                        <p className="text-[11px] text-slate-400">ยังไม่มีผลบวกเด่นชัดในด้านนี้</p>
                      ) : (
                        dim.report.positiveItems.slice(0, 4).map((item, idx) => (
                          <div key={idx} className="rounded-xl bg-slate-950/60 p-2 text-[11px]">
                            <div className="text-emerald-100">+ {item.text}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.techNames.map((n) => (
                                <span
                                  key={n}
                                  className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300"
                                >
                                  {n}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Negative Box */}
                  <div className="mt-3 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-rose-300">
                      <span className="flex items-center gap-1">
                        <MinusCircle className="h-3.5 w-3.5" />
                        ผลกระทบเชิงลบ / ความเสี่ยง
                      </span>
                      <span className="font-display">{dim.report.negativeScore}</span>
                    </div>
                    <div className="space-y-2">
                      {dim.report.negativeItems.length === 0 ? (
                        <p className="text-[11px] text-slate-400">พบผลลบในระดับต่ำ</p>
                      ) : (
                        dim.report.negativeItems.slice(0, 4).map((item, idx) => (
                          <div key={idx} className="rounded-xl bg-slate-950/60 p-2 text-[11px]">
                            <div className="text-rose-100">− {item.text}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.techNames.map((n) => (
                                <span
                                  key={n}
                                  className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] text-rose-300"
                                >
                                  {n}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Synergies & Conflicts Section */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Sparkles className="h-4 w-4" />
              เทคโนโลยีที่ส่งเสริมซึ่งกันและกัน (Synergies)
            </h3>
            {result.synergiesTriggered.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                ยังไม่พบคู่เทคโนโลยีที่ส่งเสริมกันเป็นพิเศษ ลองจับคู่ เช่น รถยนต์ไฟฟ้า + พลังงานแสงอาทิตย์ หรือ บรรจุภัณฑ์ย่อยสลายได้ + รีไซเคิลอัจฉริยะ
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {result.synergiesTriggered.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      {rule.name}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-200">{rule.summary}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{rule.academicExplanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              ความขัดแย้งหรือผลกระทบซ้ำซ้อน (Conflicts & Trade-offs)
            </h3>
            {result.conflictsTriggered.length === 0 ? (
              <p className="mt-3 text-xs text-emerald-300">
                ยอดเยี่ยม! แผนเทคโนโลยีของกลุ่มไม่ก่อให้เกิดความขัดแย้งรุนแรงระหว่างระบบ
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {result.conflictsTriggered.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-200">
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      {rule.name}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-200">{rule.summary}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{rule.academicExplanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
