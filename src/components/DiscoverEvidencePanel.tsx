import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  SearchCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
import type { CauseId, MissionDiscoveryState } from '../types/game';

interface DiscoverEvidencePanelProps {
  activeMissionIndex: number;
  discoveries: Record<CauseId, MissionDiscoveryState>;
  onChangeMissionIndex: (idx: number) => void;
  onToggleEvidence: (causeId: CauseId, evidenceId: string) => void;
  onUpdateObservationNote: (causeId: CauseId, note: string) => void;
  onBackToObserve: () => void;
  onProceedToThink: () => void;
}

/**
 * STEP 2: DISCOVER — ค้นหาความเปลี่ยนแปลงจากหลักฐาน
 * เปรียบเทียบอดีต vs ปัจจุบัน สถิติ และตั้งคำถามชวนคิด (ยังไม่เฉลยชื่อปัจจัย)
 */
export const DiscoverEvidencePanel: React.FC<DiscoverEvidencePanelProps> = ({
  activeMissionIndex,
  discoveries,
  onChangeMissionIndex,
  onToggleEvidence,
  onUpdateObservationNote,
  onBackToObserve,
  onProceedToThink,
}) => {
  const mission = DISCOVERY_MISSIONS[activeMissionIndex] ?? DISCOVERY_MISSIONS[0];
  const state = discoveries[mission.id] ?? {
    causeId: mission.id,
    selectedEvidenceIds: [],
    observationNote: '',
  };

  const completedCount = DISCOVERY_MISSIONS.filter(
    (m) => (discoveries[m.id]?.selectedEvidenceIds.length ?? 0) > 0,
  ).length;

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F6F8FC] px-4 py-6 sm:px-6 animate-fade-in">
      <div className="mx-auto max-w-4xl space-y-5 pb-8">
        {/* Clean Step Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
              <SearchCheck className="h-3.5 w-3.5" />
              ขั้นที่ 2: ค้นพบความเปลี่ยนแปลง (Discover)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              ศึกษาหลักฐานเปรียบเทียบอดีตกับปัจจุบัน
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              พิจารณาข้อมูลแต่ละสถานการณ์ทีละจุด แล้วระบุความเปลี่ยนแปลงสำคัญที่เกิดขึ้นกับผู้คนในเมือง
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToObserve}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปสำรวจเมือง 3D
          </button>
        </div>

        {/* 5 Situation Selector Pills */}
        <div className="grid grid-cols-5 gap-2">
          {DISCOVERY_MISSIONS.map((m, idx) => {
            const done = (discoveries[m.id]?.selectedEvidenceIds.length ?? 0) > 0;
            const active = idx === activeMissionIndex;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeMissionIndex(idx)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                  active
                    ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                    : done
                      ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                }`}
              >
                <span>จุดที่ {m.order}</span>
                {done && !active && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
              </button>
            );
          })}
        </div>

        {/* Focused Single Situation Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <div className="text-xs font-semibold text-blue-600">
              สถานการณ์ที่ {mission.order} • {mission.locationLabel}
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-800">
              {mission.mysteryTitle.replace(/^จุดสำรวจที่ \d+:\s*/, '')}
            </h3>
          </div>

          {/* Past vs Present Visual Comparison */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Clock className="h-3.5 w-3.5" />
                {mission.pastVsPresent.pastLabel}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {mission.pastVsPresent.pastDetail}
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
                <TrendingUp className="h-3.5 w-3.5" />
                {mission.pastVsPresent.presentLabel}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-800">
                {mission.pastVsPresent.presentDetail}
              </p>
            </div>
          </div>

          {/* Key City Data Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {mission.stats.map((st, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-[#F6F8FC] px-4 py-3"
              >
                <div className="text-[11px] font-medium text-slate-500">{st.label}</div>
                <div className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold text-slate-800">
                  {st.trend === 'alert' ? (
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                  ) : st.trend === 'down' ? (
                    <TrendingDown className="h-4 w-4 text-blue-600" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  )}
                  <span>{st.value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Evidence Checkboxes with Instant Feedback */}
          <div className="space-y-2.5">
            <div className="text-sm font-bold text-slate-800">
              1. จากหลักฐานข้างต้น กลุ่มของคุณพบข้อเท็จจริงใดบ้าง? (เลือกได้มากกว่า 1 ข้อ)
            </div>
            <div className="space-y-2">
              {mission.evidenceOptions.map((opt) => {
                const checked = state.selectedEvidenceIds.includes(opt.id);
                return (
                  <div key={opt.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleEvidence(mission.id, opt.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        checked
                          ? opt.isRelevant
                            ? 'border-green-400 bg-green-50/70'
                            : 'border-amber-400 bg-amber-50/70'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                          checked
                            ? opt.isRelevant
                              ? 'border-green-600 bg-green-600 text-white'
                              : 'border-amber-500 bg-amber-500 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </span>
                      <span className="text-sm text-slate-700">{opt.label}</span>
                    </button>
                    {checked && (
                      <div
                        className={`ml-8 rounded-lg px-3 py-1.5 text-xs font-medium animate-fade-in ${
                          opt.isRelevant
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {opt.feedback}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Open Inquiry Questions + Student Note */}
          <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <HelpCircle className="h-4 w-4" />
              2. คำถามชวนคิดภายในกลุ่ม
            </div>
            <ul className="space-y-1 text-xs text-slate-600">
              {mission.discoverQuestions.map((q, idx) => (
                <li key={idx}>• {q}</li>
              ))}
            </ul>
            <textarea
              rows={2}
              value={state.observationNote}
              onChange={(e) => onUpdateObservationNote(mission.id, e.target.value)}
              placeholder="สรุปสั้น ๆ ว่าการเปลี่ยนแปลงนี้ส่งผลต่อผู้คนอย่างไร และหากไม่มีเทคโนโลยีใหม่จะเกิดอะไรขึ้น..."
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeMissionIndex === 0}
            onClick={() => onChangeMissionIndex(activeMissionIndex - 1)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            สถานการณ์ก่อนหน้า
          </button>

          {activeMissionIndex < DISCOVERY_MISSIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => onChangeMissionIndex(activeMissionIndex + 1)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              สถานการณ์ถัดไป (จุดที่ {activeMissionIndex + 2})
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={completedCount < 3}
              onClick={onProceedToThink}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              ไปขั้นที่ 3: วิเคราะห์สาเหตุ ({completedCount}/5 จุด)
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
