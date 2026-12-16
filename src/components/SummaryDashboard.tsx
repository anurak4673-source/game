import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Lightbulb,
  Printer,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { CAUSES, CAUSE_MAP } from '../data/causes';
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
import { TECH_MAP } from '../data/technologies';
import type { GameSession } from '../types/game';
import { exportSessionAsCSV, exportSessionAsJSON, formatDuration } from '../utils/exportUtils';
import { TechIllustration } from './TechIllustration';
import { CitizenReactionsPanel } from './CitizenReactionsPanel';

interface SummaryDashboardProps {
  session: GameSession;
  citySnapshotUrl: string | null;
  onBackToCity: () => void;
  onBackToReflect: () => void;
  onOpenImpactDetail: () => void;
  onStartNewGame: () => void;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({
  session,
  citySnapshotUrl,
  onBackToCity,
  onBackToReflect,
  onOpenImpactDetail,
  onStartNewGame,
}) => {
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const result = session.simulationResult;
  if (!result) return null;

  const { score, impacts, cityMetrics } = result;
  const selectedTechs = result.selectedTechIds.map((id) => TECH_MAP[id]).filter(Boolean);

  // New 5-pillar conceptual understanding rubric (PART 5)
  const rubricItems = [
    {
      label: '1. การสังเกตและระบุความเปลี่ยนแปลง',
      val: score.rubric.observation,
      max: 15,
      color: 'bg-blue-500',
    },
    {
      label: '2. การวิเคราะห์ความสัมพันธ์กับปัจจัยทั้ง 5',
      val: score.rubric.factorAnalysis,
      max: 25,
      color: 'bg-indigo-500',
    },
    {
      label: '3. การอธิบายเหตุผลและใช้หลักฐานสนับสนุน',
      val: score.rubric.reasoning,
      max: 20,
      color: 'bg-violet-500',
    },
    {
      label: '4. การเลือกเทคโนโลยีให้เหมาะสมกับบริบท',
      val: score.rubric.techFit,
      max: 20,
      color: 'bg-green-500',
    },
    {
      label: '5. การวิเคราะห์และสมดุลผลกระทบ 3 ด้าน',
      val: score.rubric.impactBalance,
      max: 20,
      color: 'bg-amber-500',
    },
  ];

  return (
    <div className="print-container h-full w-full overflow-y-auto bg-[#F6F8FC] p-4 sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-6xl space-y-5 pb-10">
        {/* Top Action Bar (Hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToCity}
              className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              <Eye className="h-4 w-4" />
              กลับไปดูเมือง 3D
            </button>
            <button
              type="button"
              onClick={() => setShowDecisionModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileText className="h-4 w-4 text-blue-600" />
              ดูบันทึกการวิเคราะห์และตัดสินใจ
            </button>
            <button
              type="button"
              onClick={onOpenImpactDetail}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ดูผลกระทบ 3 ด้านละเอียด
            </button>
            <button
              type="button"
              onClick={onBackToReflect}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ClipboardCheck className="h-4 w-4 text-indigo-600" />
              แก้ไขคำตอบสะท้อนคิด
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300"
            >
              <Printer className="h-4 w-4 text-blue-600" />
              พิมพ์รายงาน
            </button>
            <button
              type="button"
              onClick={() => exportSessionAsJSON(session)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300"
            >
              <Download className="h-4 w-4 text-green-600" />
              ส่งออก JSON
            </button>
            <button
              type="button"
              onClick={() => exportSessionAsCSV(session)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300"
            >
              <FileSpreadsheet className="h-4 w-4 text-amber-600" />
              ส่งออก CSV
            </button>
            <button
              type="button"
              onClick={onStartNewGame}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
            >
              <RotateCcw className="h-4 w-4" />
              เริ่มเกมใหม่
            </button>
          </div>
        </div>

        {/* Hero Summary Header + Score Card + 3D Snapshot */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Score & Group Info */}
          <div className="print-card flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <Award className="h-3.5 w-3.5" />
                    รายงานสรุปผลการเรียนรู้และพัฒนาเมืองแห่งอนาคต
                  </span>
                  <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
                    กลุ่ม {session.groupName}
                  </h1>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-[#F6F8FC] px-4 py-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-medium text-slate-500">คะแนนความเข้าใจ</div>
                    <div className="font-display text-3xl font-extrabold text-blue-600">
                      {score.totalScore}
                      <span className="text-sm text-slate-400">/100</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-200" />
                  <div>
                    <div className="text-[10px] font-medium text-slate-500">ระดับ</div>
                    <div className="font-display text-2xl font-extrabold text-green-600">
                      {score.grade}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-2 text-sm font-semibold text-green-700">{score.gradeLabel}</p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                  สมาชิก {session.memberCount} คน
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-blue-600" />
                  เวลาที่ใช้ {formatDuration(session.elapsedSeconds)}
                </span>
                <span>เทคโนโลยีที่ติดตั้ง: {selectedTechs.length} รายการ</span>
              </div>
            </div>

            {/* Rubric 5-Criteria Bars (PART 5) */}
            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-slate-700">
                รายละเอียดคะแนนตามเกณฑ์วัดความเข้าใจ 5 ด้าน (100 คะแนน)
              </div>
              {rubricItems.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="font-display font-bold text-slate-800">
                      {item.val}/{item.max}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${Math.min(100, (item.val / item.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3D City Visual Snapshot & City Status */}
          <div className="print-card flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">ภาพเมือง 3D หลังการพัฒนา</h2>
                <button
                  type="button"
                  onClick={onBackToCity}
                  className="no-print text-xs font-semibold text-blue-600 hover:underline"
                >
                  เปิดมุมมอง 3D เต็มจอ →
                </button>
              </div>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-[#DCEBFF]">
                {citySnapshotUrl ? (
                  <img
                    src={citySnapshotUrl}
                    alt="ภาพเมืองแห่งอนาคต 3 มิติหลังพัฒนา"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-600">
                    คลิก &ldquo;กลับไปดูเมือง 3D&rdquo; เพื่อสำรวจเมืองแบบหมุนกล้องอิสระ
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'คุณภาพชีวิต', val: cityMetrics.qualityOfLife, color: 'text-blue-600' },
                { label: 'ความมั่นคงเศรษฐกิจ', val: cityMetrics.economicStability, color: 'text-amber-600' },
                { label: 'ความยั่งยืนสิ่งแวดล้อม', val: cityMetrics.environmentalSustainability, color: 'text-green-600' },
                { label: 'ระดับเทคโนโลยี', val: cityMetrics.techDevelopment, color: 'text-indigo-600' },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-2.5">
                  <div className="text-[11px] text-slate-500">{m.label}</div>
                  <div className={`font-display text-lg font-extrabold ${m.color}`}>{m.val}/100</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Holistic Impact Executive Summary */}
        <div
          className={`print-card rounded-2xl border bg-white p-5 shadow-sm ${
            result.outcome === 'explosion' ? 'border-red-200' : 'border-green-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-800">
              บทสรุปผลกระทบแบบองค์รวม: {result.holisticSummary.headline}
            </h2>
            <span className="rounded-full border border-slate-200 bg-[#F6F8FC] px-3 py-1 text-xs font-bold text-slate-700">
              ผลบวกรวม <span className="text-green-600">{result.holisticSummary.totalPositiveScore}</span> vs
              ผลลบรวม <span className="text-red-600">{result.holisticSummary.totalNegativeScore}</span>
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {result.holisticSummary.narrative}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {result.holisticSummary.systemLinks.map((link, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3 text-xs"
              >
                <div className="font-bold text-slate-800">{link.title}</div>
                <div className="mt-1 text-slate-600">{link.chain}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Residents Emotional Satisfaction Panel */}
        <CitizenReactionsPanel
          satisfaction={result.holisticSummary.citizenSatisfaction}
          mood={result.holisticSummary.citizenMood}
          moodLabel={result.holisticSummary.citizenMoodLabel}
        />

        {/* 5-Cause Score Breakdown */}
        <div className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">
            ผลการวิเคราะห์และตอบสนองต่อภารกิจทั้ง 5 ด้าน
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {score.causeScores.map((cs, i) => (
              <div
                key={cs.causeId}
                className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-600">ภารกิจที่ {i + 1}</span>
                  <span className="font-display text-sm font-extrabold text-slate-800">
                    {cs.score}/{cs.maxScore}
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-slate-800">{cs.title}</div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${Math.min(100, (cs.score / cs.maxScore) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{cs.feedback}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Dimension Impacts Summary */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[impacts.society, impacts.economy, impacts.environment].map((dim) => (
            <div
              key={dim.dimension}
              className="print-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-bold text-slate-800">{dim.title}</h3>
                <span className="font-display text-base font-extrabold text-blue-600">
                  {dim.netScore}/100
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{dim.summary}</p>
              <div className="mt-3 space-y-2 text-[11px]">
                <div className="rounded-xl border border-green-200 bg-green-50/70 p-2.5">
                  <div className="font-bold text-green-700">ข้อดีเด่น ({dim.positiveScore})</div>
                  <ul className="mt-1 space-y-1 text-slate-700">
                    {dim.positiveItems.slice(0, 3).map((item, i) => (
                      <li key={i}>+ {item.text}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-red-200 bg-red-50/70 p-2.5">
                  <div className="font-bold text-red-700">ข้อเสีย/ความเสี่ยง ({dim.negativeScore})</div>
                  <ul className="mt-1 space-y-1 text-slate-700">
                    {dim.negativeItems.slice(0, 3).map((item, i) => (
                      <li key={i}>− {item.text}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Strengths, Issues, Recommendations */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="print-card rounded-2xl border border-green-200 bg-green-50/60 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              จุดแข็งของกลุ่มและเมือง
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {score.strengths.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="print-card rounded-2xl border border-red-200 bg-red-50/60 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-red-800">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              ประเด็นที่ควรพัฒนาเพิ่ม
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {score.issuesToSolve.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="print-card rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-blue-800">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              ข้อเสนอแนะสำหรับการพัฒนาเมืองต่อ
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {score.recommendations.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Installed Technologies Inventory */}
        <div className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800">
            รายการเทคโนโลยีที่กลุ่มเลือกติดตั้งทั้งหมด ({selectedTechs.length} รายการ)
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedTechs.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F6F8FC] px-3 py-1.5"
              >
                <TechIllustration techId={t.id} category={t.category} className="h-7 w-7" />
                <div>
                  <div className="text-xs font-bold text-slate-800">{t.name}</div>
                  <div className="text-[10px] text-slate-500">{t.code}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decision & Learning Trail Modal */}
      {showDecisionModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowDecisionModal(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#F6F8FC] px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  บันทึกกระบวนการเรียนรู้และการตัดสินใจของกลุ่ม {session.groupName}
                </h2>
                <p className="text-xs text-slate-500">
                  การสังเกต → วิเคราะห์ปัจจัย → เลือกเทคโนโลยีพร้อมเหตุผล → สะท้อนการเรียนรู้
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDecisionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 overflow-y-auto p-5 text-xs">
              {CAUSES.map((c, idx) => {
                const mission = DISCOVERY_MISSIONS[idx];
                const analysis = session.analyses[c.id];
                const sel = session.selections[c.id];
                const techs = (sel?.techIds ?? []).map((id) => TECH_MAP[id]).filter(Boolean);
                const primaryName = analysis?.primaryFactor
                  ? CAUSE_MAP[analysis.primaryFactor]?.shortTitle
                  : 'ยังไม่ได้ระบุ';
                const secondaryNames = (analysis?.secondaryFactors ?? [])
                  .map((id) => CAUSE_MAP[id]?.shortTitle)
                  .filter(Boolean);

                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4"
                  >
                    <div className="font-bold text-blue-700">
                      ภารกิจที่ {c.order}: {mission?.mysteryTitle ?? c.title}
                    </div>
                    <div className="mt-1.5 text-slate-600">
                      <strong className="text-slate-700">ปัจจัยที่กลุ่มวิเคราะห์:</strong> {primaryName}
                      {secondaryNames.length > 0 && ` (ร่วมกับ: ${secondaryNames.join(', ')})`}
                    </div>
                    {analysis?.reasoning?.trim() && (
                      <div className="mt-1 text-slate-600">
                        <strong className="text-slate-700">เหตุผลจากการวิเคราะห์หลักฐาน:</strong>{' '}
                        {analysis.reasoning}
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {techs.map((t) => (
                        <span
                          key={t.id}
                          className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 font-semibold text-slate-800"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-slate-600">
                      <strong className="text-slate-700">เหตุผลในการเลือกเทคโนโลยี:</strong>{' '}
                      {sel?.rationale?.trim() || 'ไม่ได้ระบุเหตุผลเพิ่มเติม'}
                    </p>
                  </div>
                );
              })}

              {/* Reflection summary inside modal */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                <div className="font-bold text-blue-800">บันทึกการสะท้อนคิดหลังจำลองเมือง</div>
                <div className="mt-2 space-y-1.5 text-slate-700">
                  <p>
                    <strong>สาเหตุสำคัญ:</strong> {session.reflections.causeSummary || '—'}
                  </p>
                  <p>
                    <strong>การตอบสนองของเทคโนโลยี:</strong> {session.reflections.techResponse || '—'}
                  </p>
                  <p>
                    <strong>ปัจจัยอื่นที่เกี่ยวข้อง:</strong> {session.reflections.otherFactors || '—'}
                  </p>
                  <p>
                    <strong>ผลดีและผลเสีย:</strong> {session.reflections.tradeOffs || '—'}
                  </p>
                  <p>
                    <strong>สิ่งที่อยากปรับปรุง:</strong> {session.reflections.nextIteration || '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
