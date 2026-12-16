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
  onBack: () => void;
  backLabel?: string;
  onProceedToSummary: () => void;
}

export const ImpactAnalysisPanel: React.FC<ImpactAnalysisPanelProps> = ({
  groupName,
  result,
  onBack,
  backLabel = 'กลับหน้าสะท้อนการเรียนรู้',
  onProceedToSummary,
}) => {
  const { holisticSummary } = result;
  const isExplosion = holisticSummary.outcome === 'explosion';

  const dimensions = [
    {
      id: 'society' as const,
      title: '1. ด้านมนุษย์และสังคม',
      icon: Users,
      accentText: 'text-blue-700',
      badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
      report: result.impacts.society,
    },
    {
      id: 'economy' as const,
      title: '2. ด้านเศรษฐกิจ',
      icon: TrendingUp,
      accentText: 'text-amber-700',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
      report: result.impacts.economy,
    },
    {
      id: 'environment' as const,
      title: '3. ด้านสิ่งแวดล้อม',
      icon: Leaf,
      accentText: 'text-green-700',
      badgeBg: 'bg-green-50 text-green-700 border-green-200',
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
    <div className="h-full w-full overflow-y-auto bg-[#F6F8FC] p-4 sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-6xl space-y-5 pb-10">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              วิเคราะห์ผลกระทบแบบองค์รวม (Holistic System Impact)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              ภาพรวมผลกระทบ 3 ด้านของเมืองกลุ่ม {groupName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              เชื่อมโยงผลกระทบด้านมนุษย์และสังคม เศรษฐกิจ และสิ่งแวดล้อมเป็นระบบเดียว ทั้งเชิงบวกและเชิงลบ
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </button>
            <button
              type="button"
              onClick={onProceedToSummary}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              <Award className="h-4 w-4" />
              ดูแดชบอร์ดสรุปผลและคะแนนรวม
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* CENTERPIECE: Holistic Impact Summary Card */}
        <div
          className={`rounded-2xl border p-6 shadow-sm ${
            isExplosion
              ? 'border-red-200 bg-white'
              : 'border-green-200 bg-white'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold ${
                  isExplosion
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-green-200 bg-green-50 text-green-700'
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
                    ชะตากรรมเมือง: เมืองสมดุลและน่าอยู่ (ผลกระทบเชิงบวกมากกว่าเชิงลบ)
                  </>
                )}
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-800 sm:text-2xl">
                {holisticSummary.headline}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {holisticSummary.narrative}
              </p>
            </div>

            {/* Holistic Positive vs Negative Balance Gauge */}
            <div className="w-full rounded-2xl border border-slate-200 bg-[#F6F8FC] p-4 sm:w-72">
              <div className="text-xs font-bold text-slate-700">ดุลยภาพผลกระทบองค์รวม</div>
              <div className="mt-2.5 flex items-end justify-between">
                <div>
                  <div className="text-[11px] font-medium text-green-700">ผลเชิงบวกรวม</div>
                  <div className="font-display text-2xl font-extrabold text-green-600">
                    {holisticSummary.totalPositiveScore}
                  </div>
                </div>
                <div className="text-center text-xs font-bold text-slate-400">VS</div>
                <div className="text-right">
                  <div className="text-[11px] font-medium text-red-600">ผลเชิงลบรวม</div>
                  <div className="font-display text-2xl font-extrabold text-red-600">
                    {holisticSummary.totalNegativeScore}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="bg-green-500 transition-all duration-700"
                  style={{ width: `${posRatioPct}%` }}
                />
                <div
                  className="bg-red-500 transition-all duration-700"
                  style={{ width: `${negRatioPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                <span>เชิงบวก {posRatioPct}%</span>
                <span>เชิงลบ {negRatioPct}%</span>
              </div>
            </div>
          </div>

          {/* Holistic Cross-Dimension System Chains */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <GitBranch className="h-4 w-4" />
              ห่วงโซ่ความเชื่อมโยงผลกระทบแบบองค์รวม (สังคม ↔ เศรษฐกิจ ↔ สิ่งแวดล้อม)
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {holisticSummary.systemLinks.map((link, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 ${
                    link.polarity === 'positive'
                      ? 'border-green-200 bg-green-50/70'
                      : link.polarity === 'negative'
                        ? 'border-red-200 bg-red-50/70'
                        : 'border-amber-200 bg-amber-50/70'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-800">{link.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{link.chain}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Takeaways */}
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-blue-800">
              <BookOpen className="h-4 w-4 text-blue-600" />
              สรุปองค์ความรู้สำคัญตามเป้าหมายบทเรียน
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {holisticSummary.learningTakeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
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

        {/* Supporting Details: All 3 Dimensions Visible Together */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-700">
            รายละเอียดผลกระทบประกอบทั้ง 3 ด้าน (แสดงร่วมกันเพื่อเปรียบเทียบเชิงระบบ)
          </h3>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {dimensions.map((dim) => {
              const Icon = dim.icon;
              return (
                <div
                  key={dim.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className={`flex items-center gap-2 text-sm font-bold ${dim.accentText}`}>
                      <Icon className="h-4 w-4" />
                      {dim.title}
                    </span>
                    <span className={`rounded-lg border px-2.5 py-0.5 font-display text-sm font-extrabold ${dim.badgeBg}`}>
                      {dim.report.netScore}/100
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {dim.report.summary}
                  </p>

                  {/* Positive Box */}
                  <div className="mt-3 rounded-xl border border-green-200 bg-green-50/50 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-green-700">
                      <span className="flex items-center gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        ประโยชน์ / ผลเชิงบวก
                      </span>
                      <span className="font-display">{dim.report.positiveScore}</span>
                    </div>
                    <div className="space-y-2">
                      {dim.report.positiveItems.length === 0 ? (
                        <p className="text-[11px] text-slate-500">ยังไม่มีผลบวกเด่นชัดในด้านนี้</p>
                      ) : (
                        dim.report.positiveItems.slice(0, 4).map((item, idx) => (
                          <div key={idx} className="rounded-lg border border-green-100 bg-white p-2 text-[11px]">
                            <div className="font-medium text-slate-800">+ {item.text}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.techNames.map((n) => (
                                <span
                                  key={n}
                                  className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-medium text-green-700"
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
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50/50 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-red-700">
                      <span className="flex items-center gap-1">
                        <MinusCircle className="h-3.5 w-3.5" />
                        ผลกระทบเชิงลบ / ความเสี่ยง
                      </span>
                      <span className="font-display">{dim.report.negativeScore}</span>
                    </div>
                    <div className="space-y-2">
                      {dim.report.negativeItems.length === 0 ? (
                        <p className="text-[11px] text-slate-500">พบผลลบในระดับต่ำ</p>
                      ) : (
                        dim.report.negativeItems.slice(0, 4).map((item, idx) => (
                          <div key={idx} className="rounded-lg border border-red-100 bg-white p-2 text-[11px]">
                            <div className="font-medium text-slate-800">− {item.text}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.techNames.map((n) => (
                                <span
                                  key={n}
                                  className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-green-700">
              <Sparkles className="h-4 w-4" />
              เทคโนโลยีที่ส่งเสริมซึ่งกันและกัน (Synergies)
            </h3>
            {result.synergiesTriggered.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                ยังไม่พบคู่เทคโนโลยีที่ส่งเสริมกันเป็นพิเศษ ลองจับคู่ เช่น รถยนต์ไฟฟ้า + พลังงานแสงอาทิตย์ หรือ บรรจุภัณฑ์ย่อยสลายได้ + รีไซเคิลอัจฉริยะ
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {result.synergiesTriggered.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-green-200 bg-green-50/70 p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-green-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                      {rule.name}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-700">{rule.summary}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{rule.academicExplanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-700">
              <AlertTriangle className="h-4 w-4" />
              ความขัดแย้งหรือผลกระทบซ้ำซ้อน (Conflicts &amp; Trade-offs)
            </h3>
            {result.conflictsTriggered.length === 0 ? (
              <p className="mt-3 text-xs text-green-700">
                ยอดเยี่ยม! แผนเทคโนโลยีของกลุ่มไม่ก่อให้เกิดความขัดแย้งรุนแรงระหว่างระบบ
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {result.conflictsTriggered.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-red-200 bg-red-50/70 p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                      <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                      {rule.name}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-700">{rule.summary}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{rule.academicExplanation}</p>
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
