import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { CAUSES } from '../data/causes';
import {
  ACADEMIC_DISTINCTION_GUIDE,
  DISCOVERY_MISSIONS,
} from '../data/discoveryMissions';
import type { CauseId, MissionAnalysisState, MissionDiscoveryState } from '../types/game';

interface ThinkCausePanelProps {
  activeMissionIndex: number;
  discoveries: Record<CauseId, MissionDiscoveryState>;
  analyses: Record<CauseId, MissionAnalysisState>;
  onChangeMissionIndex: (idx: number) => void;
  onUpdateAnalysis: (causeId: CauseId, patch: Partial<MissionAnalysisState>) => void;
  onBackToDiscover: () => void;
  onProceedToSelect: () => void;
}

/**
 * STEP 3: THINK — วิเคราะห์สาเหตุของการเปลี่ยนแปลงเทคโนโลยี
 * - เชื่อมโยงหลักฐานกับ 5 ปัจจัย โดยไม่เฉลยก่อนคิด
 * - รองรับหลายปัจจัยในหนึ่งสถานการณ์ (Primary + Secondary Factors)
 * - เปิดเผยสรุปองค์ความรู้และตัวอย่างเทคโนโลยีหลังบันทึกการวิเคราะห์แล้ว
 */
export const ThinkCausePanel: React.FC<ThinkCausePanelProps> = ({
  activeMissionIndex,
  discoveries,
  analyses,
  onChangeMissionIndex,
  onUpdateAnalysis,
  onBackToDiscover,
  onProceedToSelect,
}) => {
  const [showAcademicGuide, setShowAcademicGuide] = useState(false);

  const mission = DISCOVERY_MISSIONS[activeMissionIndex] ?? DISCOVERY_MISSIONS[0];
  const discovery = discoveries[mission.id];
  const analysis = analyses[mission.id] ?? {
    causeId: mission.id,
    primaryFactor: null,
    secondaryFactors: [],
    reasoning: '',
    checked: false,
  };

  const analyzedCount = DISCOVERY_MISSIONS.filter(
    (m) => analyses[m.id]?.primaryFactor !== null,
  ).length;
  const allAnalyzed = analyzedCount === DISCOVERY_MISSIONS.length;

  const toggleSecondaryFactor = (factorId: CauseId) => {
    if (analysis.primaryFactor === factorId) return;
    const exists = analysis.secondaryFactors.includes(factorId);
    const next = exists
      ? analysis.secondaryFactors.filter((id) => id !== factorId)
      : [...analysis.secondaryFactors, factorId];
    onUpdateAnalysis(mission.id, { secondaryFactors: next });
  };

  const handleSelectPrimary = (factorId: CauseId) => {
    const cleanedSecondary = analysis.secondaryFactors.filter((id) => id !== factorId);
    onUpdateAnalysis(mission.id, {
      primaryFactor: factorId,
      secondaryFactors: cleanedSecondary,
    });
  };

  const isStrongMatch =
    analysis.primaryFactor === mission.primaryFactor ||
    (analysis.primaryFactor !== null &&
      mission.relatedFactors.includes(analysis.primaryFactor));

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F6F8FC] px-4 py-6 sm:px-6 animate-fade-in">
      <div className="mx-auto max-w-4xl space-y-5 pb-8">
        {/* Step Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Brain className="h-3.5 w-3.5" />
              ขั้นที่ 3: วิเคราะห์สาเหตุ (Think)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              เชื่อมโยงหลักฐานสู่ปัจจัยที่ผลักดันให้เกิดเทคโนโลยี
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              หนึ่งสถานการณ์อาจเกี่ยวข้องกับหลายปัจจัย เลือกปัจจัยหลัก ปัจจัยร่วม และอธิบายเหตุผลของกลุ่มก่อนดูคำอธิบายเชื่อมโยง
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToDiscover}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปดูหลักฐาน
          </button>
        </div>

        {/* Collapsible Academic Nuance Helper (PART 7 - minimal by default) */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setShowAcademicGuide((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold text-blue-700 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              ตัวช่วยแยกแยะ: ความต้องการสังคม vs วัฒนธรรม vs เศรษฐกิจ และ สาเหตุ ≠ ประโยชน์
            </span>
            {showAcademicGuide ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          {showAcademicGuide && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 bg-[#F6F8FC] p-4 md:grid-cols-2 animate-fade-in">
              {ACADEMIC_DISTINCTION_GUIDE.map((item) => (
                <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-xs font-bold text-slate-800">{item.title}</div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                    {item.points.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5 Mission Tabs */}
        <div className="grid grid-cols-5 gap-2">
          {DISCOVERY_MISSIONS.map((m, idx) => {
            const done = analyses[m.id]?.checked;
            const picked = analyses[m.id]?.primaryFactor !== null;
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
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : picked
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                }`}
              >
                <span>ภารกิจ {m.order}</span>
                {done && !active && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
              </button>
            );
          })}
        </div>

        {/* Main Thinking Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          {/* Brief Evidence Recap */}
          <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4">
            <div className="text-xs font-bold text-blue-700">
              ทบทวนสถานการณ์ที่ {mission.order}: {mission.mysteryTitle.replace(/^จุดสำรวจที่ \d+:\s*/, '')}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {mission.observeClue}
            </p>
            {discovery?.observationNote?.trim() && (
              <p className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600 border border-slate-200">
                <strong className="text-slate-700">บันทึกของกลุ่ม:</strong> {discovery.observationNote}
              </p>
            )}
          </div>

          {/* Scaffolded Guiding Questions (Easy -> Deeper) */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              คำถามชี้นำความคิด (ไล่ระดับจากง่ายไปยาก)
            </div>
            <ol className="space-y-1 pl-5 text-xs leading-relaxed text-slate-600 list-decimal">
              {mission.thinkScaffoldQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>

          {/* Primary Factor Selector */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-800">
              1. กลุ่มของคุณคิดว่า “ปัจจัยหลัก” ที่ผลักดันให้ต้องพัฒนาเทคโนโลยีในสถานการณ์นี้คือด้านใด?
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {CAUSES.map((factor) => {
                const selected = analysis.primaryFactor === factor.id;
                return (
                  <button
                    key={factor.id}
                    type="button"
                    onClick={() => handleSelectPrimary(factor.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-800">{factor.shortTitle}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{factor.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Related Factors (Multi-factor acceptance) */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-700">
              2. มี “ปัจจัยร่วมอื่น” ที่เกี่ยวข้องในสถานการณ์นี้ด้วยหรือไม่? (เลือกได้หลายข้อ หรือข้ามได้)
            </div>
            <div className="flex flex-wrap gap-2">
              {CAUSES.filter((f) => f.id !== analysis.primaryFactor).map((factor) => {
                const selected = analysis.secondaryFactors.includes(factor.id);
                return (
                  <button
                    key={factor.id}
                    type="button"
                    onClick={() => toggleSecondaryFactor(factor.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-blue-500 bg-blue-100 text-blue-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {factor.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Evidence-based Reasoning Box */}
          <div>
            <label
              htmlFor="think-reasoning"
              className="block text-sm font-bold text-slate-800"
            >
              3. อธิบายเหตุผลและหลักฐานจากเมืองที่สนับสนุนการวิเคราะห์ของกลุ่ม
            </label>
            <textarea
              id="think-reasoning"
              rows={3}
              value={analysis.reasoning}
              onChange={(e) => onUpdateAnalysis(mission.id, { reasoning: e.target.value })}
              placeholder="เช่น จากหลักฐานที่พบว่า... สะท้อนให้เห็นว่าการเปลี่ยนแปลงด้าน... เป็นแรงผลักดันให้ต้องพัฒนาเทคโนโลยี..."
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Check & Reveal Learning Concept Button */}
          {!analysis.checked ? (
            <button
              type="button"
              disabled={!analysis.primaryFactor}
              onClick={() => onUpdateAnalysis(mission.id, { checked: true })}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              <Sparkles className="h-4 w-4" />
              บันทึกการวิเคราะห์และเปิดดูคำอธิบายเชื่อมโยง
            </button>
          ) : (
            /* Post-Analysis Concept Reveal Card */
            <div
              className={`rounded-2xl border p-4 space-y-2.5 animate-slide-up ${
                isStrongMatch
                  ? 'border-green-200 bg-green-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isStrongMatch ? 'text-green-800' : 'text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {analysis.primaryFactor === mission.primaryFactor
                    ? `วิเคราะห์ตรงประเด็น! เชื่อมโยงกับปัจจัย: ${mission.conceptReveal.factorName}`
                    : isStrongMatch
                      ? `มุมมองน่าสนใจ! ปัจจัยที่คุณเลือกมีความเชื่อมโยงร่วมกับปัจจัยหลัก (${mission.conceptReveal.factorName})`
                      : `ชวนทบทวนเพิ่มเติม: สถานการณ์นี้เชื่อมโยงเด่นชัดกับปัจจัย “${mission.conceptReveal.factorName}”`}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                <strong className="text-slate-900">องค์ความรู้สำคัญ:</strong>{' '}
                {mission.conceptReveal.coreConcept}
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {mission.conceptReveal.multiFactorNote}
              </p>
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <div className="font-bold text-blue-700">
                  {mission.conceptReveal.exampleTechLabel}
                </div>
                <p className="mt-1 text-slate-600">{mission.conceptReveal.exampleTechNote}</p>
              </div>
            </div>
          )}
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
            ภารกิจก่อนหน้า
          </button>

          {activeMissionIndex < DISCOVERY_MISSIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => onChangeMissionIndex(activeMissionIndex + 1)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              วิเคราะห์ภารกิจถัดไป (ภารกิจ {activeMissionIndex + 2})
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnalyzed}
              onClick={onProceedToSelect}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              {allAnalyzed
                ? 'วิเคราะห์ครบทั้ง 5 ด้าน → ไปขั้นที่ 4: เลือกเทคโนโลยี'
                : `เลือกปัจจัยให้ครบทั้ง 5 ภารกิจก่อน (${analyzedCount}/5)`}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
