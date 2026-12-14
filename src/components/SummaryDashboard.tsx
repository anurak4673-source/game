import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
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
import { CAUSES } from '../data/causes';
import { TECH_MAP } from '../data/technologies';
import type { GameSession } from '../types/game';
import { exportSessionAsCSV, exportSessionAsJSON, formatDuration } from '../utils/exportUtils';
import { TechIllustration } from './TechIllustration';
import { CitizenReactionsPanel } from './CitizenReactionsPanel';

interface SummaryDashboardProps {
  session: GameSession;
  citySnapshotUrl: string | null;
  onBackToCity: () => void;
  onBackToAnalysis: () => void;
  onStartNewGame: () => void;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({
  session,
  citySnapshotUrl,
  onBackToCity,
  onBackToAnalysis,
  onStartNewGame,
}) => {
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const result = session.simulationResult;
  if (!result) return null;

  const { score, impacts, cityMetrics } = result;
  const selectedTechs = result.selectedTechIds.map((id) => TECH_MAP[id]).filter(Boolean);

  const rubricItems = [
    { label: 'ความสอดคล้องกับ 5 สาเหตุ', val: score.rubric.alignment, max: 30, color: 'bg-cyan-400' },
    { label: 'ความหลากหลายและความพอดี', val: score.rubric.diversity, max: 15, color: 'bg-sky-400' },
    { label: 'ความสามารถแก้ปัญหาและพลังร่วม', val: score.rubric.problemSolving, max: 20, color: 'bg-emerald-400' },
    { label: 'การวิเคราะห์เหตุผลและความเข้าใจผลกระทบ', val: score.rubric.reflection, max: 15, color: 'bg-violet-400' },
    { label: 'ความสมดุลสังคม-เศรษฐกิจ-สิ่งแวดล้อม', val: score.rubric.balance, max: 20, color: 'bg-amber-400' },
  ];

  return (
    <div className="print-container h-full w-full overflow-y-auto bg-slate-950/94 p-4 backdrop-blur-md sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-6xl space-y-5 pb-10">
        {/* Top Action Bar (Hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-slate-900/95 p-4 shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToCity}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Eye className="h-4 w-4" />
              กลับไปดูเมือง 3D
            </button>
            <button
              type="button"
              onClick={() => setShowDecisionModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              <FileText className="h-4 w-4 text-cyan-300" />
              ดูรายละเอียดการตัดสินใจ
            </button>
            <button
              type="button"
              onClick={onBackToAnalysis}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              ดูผลกระทบละเอียด
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400/50"
            >
              <Printer className="h-4 w-4 text-cyan-300" />
              พิมพ์รายงาน
            </button>
            <button
              type="button"
              onClick={() => exportSessionAsJSON(session)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400/50"
            >
              <Download className="h-4 w-4 text-emerald-300" />
              ส่งออก JSON
            </button>
            <button
              type="button"
              onClick={() => exportSessionAsCSV(session)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400/50"
            >
              <FileSpreadsheet className="h-4 w-4 text-amber-300" />
              ส่งออก CSV
            </button>
            <button
              type="button"
              onClick={onStartNewGame}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
            >
              <RotateCcw className="h-4 w-4" />
              เริ่มเกมใหม่
            </button>
          </div>
        </div>

        {/* Hero Summary Header + Score Card + 3D Snapshot */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Score & Group Info */}
          <div className="print-card flex flex-col justify-between rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/60 p-6 shadow-xl lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
                    <Award className="h-3.5 w-3.5" />
                    รายงานสรุปผลการพัฒนาเมืองแห่งอนาคต
                  </span>
                  <h1 className="print-text-dark mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                    กลุ่ม {session.groupName}
                  </h1>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/40 bg-slate-950/80 px-4 py-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-slate-400">คะแนนรวม</div>
                    <div className="font-display text-3xl font-extrabold text-cyan-300">
                      {score.totalScore}
                      <span className="text-sm text-slate-400">/100</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-slate-700" />
                  <div>
                    <div className="text-[10px] text-slate-400">ระดับ</div>
                    <div className="font-display text-2xl font-extrabold text-emerald-300">
                      {score.grade}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-2 text-sm font-semibold text-emerald-300">{score.gradeLabel}</p>

              <div className="print-muted mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  สมาชิก {session.memberCount} คน
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  เวลาที่ใช้ {formatDuration(session.elapsedSeconds)}
                </span>
                <span>เทคโนโลยีที่ติดตั้ง: {selectedTechs.length} รายการ</span>
              </div>
            </div>

            {/* Rubric 5-Criteria Bars */}
            <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4">
              <div className="text-xs font-bold text-slate-300">รายละเอียดคะแนนตามเกณฑ์การประเมิน</div>
              {rubricItems.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs">
                    <span className="print-text-dark text-slate-200">{item.label}</span>
                    <span className="font-display font-bold text-cyan-300">
                      {item.val}/{item.max}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${(item.val / item.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3D City Visual Snapshot & City Status */}
          <div className="print-card flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/95 p-4 shadow-xl lg:col-span-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="print-text-dark text-sm font-bold text-white">ภาพเมือง 3D หลังการพัฒนา</h2>
                <button
                  type="button"
                  onClick={onBackToCity}
                  className="no-print text-xs font-semibold text-cyan-300 hover:underline"
                >
                  เปิดมุมมอง 3D เต็มจอ →
                </button>
              </div>
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-950">
                {citySnapshotUrl ? (
                  <img
                    src={citySnapshotUrl}
                    alt="ภาพเมืองแห่งอนาคต 3 มิติหลังพัฒนา"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-400">
                    คลิก &ldquo;กลับไปดูเมือง 3D&rdquo; เพื่อสำรวจเมืองแบบหมุนกล้องอิสระ
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'คุณภาพชีวิต', val: cityMetrics.qualityOfLife, color: 'text-sky-300' },
                { label: 'ความมั่นคงเศรษฐกิจ', val: cityMetrics.economicStability, color: 'text-amber-300' },
                { label: 'ความยั่งยืนสิ่งแวดล้อม', val: cityMetrics.environmentalSustainability, color: 'text-emerald-300' },
                { label: 'ระดับเทคโนโลยี', val: cityMetrics.techDevelopment, color: 'text-violet-300' },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                  <div className="print-muted text-[11px] text-slate-400">{m.label}</div>
                  <div className={`font-display text-lg font-extrabold ${m.color}`}>{m.val}/100</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Holistic Impact Executive Summary */}
        <div
          className={`print-card rounded-3xl border p-5 shadow-lg ${
            result.outcome === 'explosion'
              ? 'border-rose-500/40 bg-rose-950/35'
              : 'border-emerald-400/35 bg-emerald-950/30'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="print-text-dark text-base font-extrabold text-white">
              บทสรุปผลกระทบแบบองค์รวม: {result.holisticSummary.headline}
            </h2>
            <span className="rounded-full bg-slate-950/70 px-3 py-1 text-xs font-bold text-cyan-200">
              ผลบวกรวม {result.holisticSummary.totalPositiveScore} vs ผลลบรวม{' '}
              {result.holisticSummary.totalNegativeScore}
            </span>
          </div>
          <p className="print-muted mt-2 text-xs leading-relaxed text-slate-200">
            {result.holisticSummary.narrative}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {result.holisticSummary.systemLinks.map((link, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-xs"
              >
                <div className="print-text-dark font-bold text-cyan-200">{link.title}</div>
                <div className="print-muted mt-1 text-slate-300">{link.chain}</div>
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
        <div className="print-card rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg">
          <h2 className="print-text-dark text-sm font-bold text-white">
            คะแนนแยกตามสาเหตุการเปลี่ยนแปลงเทคโนโลยีทั้ง 5 ด้าน
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {score.causeScores.map((cs, i) => (
              <div
                key={cs.causeId}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-cyan-300">ด้านที่ {i + 1}</span>
                  <span className="font-display text-sm font-extrabold text-white">
                    {cs.score}/{cs.maxScore}
                  </span>
                </div>
                <div className="print-text-dark mt-1 text-xs font-bold text-slate-100">
                  {cs.title}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-400"
                    style={{ width: `${(cs.score / cs.maxScore) * 100}%` }}
                  />
                </div>
                <p className="print-muted mt-2 text-[11px] leading-relaxed text-slate-400">
                  {cs.feedback}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Dimension Impacts Summary (Positive & Negative) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[impacts.society, impacts.economy, impacts.environment].map((dim) => (
            <div
              key={dim.dimension}
              className="print-card rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="print-text-dark text-sm font-bold text-white">{dim.title}</h3>
                <span className="font-display text-base font-extrabold text-cyan-300">
                  {dim.netScore}/100
                </span>
              </div>
              <p className="print-muted mt-2 text-xs leading-relaxed text-slate-300">{dim.summary}</p>
              <div className="mt-3 space-y-2 text-[11px]">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5">
                  <div className="font-bold text-emerald-300">ข้อดีเด่น ({dim.positiveScore})</div>
                  <ul className="mt-1 space-y-1 text-emerald-100">
                    {dim.positiveItems.slice(0, 3).map((item, i) => (
                      <li key={i}>+ {item.text}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5">
                  <div className="font-bold text-rose-300">ข้อเสีย/ความเสี่ยง ({dim.negativeScore})</div>
                  <ul className="mt-1 space-y-1 text-rose-100">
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
          <div className="print-card rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              จุดแข็งของเมือง
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {score.strengths.map((s, i) => (
                <li key={i} className="print-text-dark">• {s}</li>
              ))}
            </ul>
          </div>

          <div className="print-card rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              ปัญหาที่ยังต้องแก้ไข
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {score.issuesToSolve.map((s, i) => (
                <li key={i} className="print-text-dark">• {s}</li>
              ))}
            </ul>
          </div>

          <div className="print-card rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-cyan-300">
              <Lightbulb className="h-4 w-4" />
              ข้อเสนอแนะในการพัฒนาเมืองในอนาคต
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {score.recommendations.map((s, i) => (
                <li key={i} className="print-text-dark">• {s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Installed Technologies Inventory */}
        <div className="print-card rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
          <h3 className="print-text-dark text-sm font-bold text-white">
            รายการเทคโนโลยีที่กลุ่มเลือกติดตั้งทั้งหมด ({selectedTechs.length} รายการ)
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedTechs.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-1.5"
              >
                <TechIllustration techId={t.id} category={t.category} className="h-7 w-7" />
                <div>
                  <div className="print-text-dark text-xs font-bold text-white">{t.name}</div>
                  <div className="print-muted text-[10px] text-slate-400">{t.code}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decision Details Modal */}
      {showDecisionModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowDecisionModal(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-slate-900 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  รายละเอียดการตัดสินใจของกลุ่ม {session.groupName}
                </h2>
                <p className="text-xs text-slate-400">
                  บันทึกการเลือกเทคโนโลยีและเหตุผลประกอบครบทั้ง 5 สาเหตุ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDecisionModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 overflow-y-auto p-5 text-xs">
              {CAUSES.map((c) => {
                const sel = session.selections[c.id];
                const techs = (sel?.techIds ?? []).map((id) => TECH_MAP[id]).filter(Boolean);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <div className="font-bold text-cyan-300">
                      {c.order}. {c.title}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {techs.map((t) => (
                        <span
                          key={t.id}
                          className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-white"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 text-slate-300">
                      <strong className="text-slate-400">เหตุผล:</strong>{' '}
                      {sel?.rationale?.trim() || 'ไม่ได้ระบุเหตุผลเพิ่มเติม'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
