import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Info,
  Lightbulb,
  PartyPopper,
  Sparkles,
} from 'lucide-react';
import {
  ACADEMIC_DISTINCTION_GUIDE,
  DISCOVERY_MISSIONS,
} from '../data/discoveryMissions';
import type { ReflectionResponses, SimulationResult } from '../types/game';

interface ReflectLearningPanelProps {
  groupName: string;
  reflections: ReflectionResponses;
  result: SimulationResult;
  onUpdateReflections: (patch: Partial<ReflectionResponses>) => void;
  onSubmitReflections: () => void;
  onBackToCity: () => void;
  onOpenImpactDetail: () => void;
  onProceedToSummary: () => void;
}

const REFLECTION_QUESTIONS: {
  key: keyof Omit<ReflectionResponses, 'submitted'>;
  number: number;
  question: string;
  placeholder: string;
}[] = [
  {
    key: 'causeSummary',
    number: 1,
    question: 'สิ่งใดเป็นสาเหตุสำคัญที่ทำให้มนุษย์ต้องพัฒนาเทคโนโลยีในสถานการณ์ต่าง ๆ ของเมืองนี้?',
    placeholder: 'เช่น ความต้องการเดินทางที่สะดวกและลดมลพิษของสังคม หรือการแข่งขันทางธุรกิจที่ต้องลดต้นทุน...',
  },
  {
    key: 'techResponse',
    number: 2,
    question: 'เทคโนโลยีที่กลุ่มของคุณเลือกตอบสนองต่อความเปลี่ยนแปลงที่เกิดขึ้นอย่างไร?',
    placeholder: 'อธิบายความเชื่อมโยงระหว่างสถานการณ์ที่สังเกตได้กับความสามารถของเทคโนโลยีที่เลือก...',
  },
  {
    key: 'otherFactors',
    number: 3,
    question: 'นอกจากปัจจัยหลักในแต่ละสถานการณ์แล้ว มีปัจจัยอื่นใดที่เกี่ยวข้องร่วมกันอีกบ้าง?',
    placeholder: 'เช่น รถยนต์ไฟฟ้าเกี่ยวข้องทั้งความต้องการของสังคม สภาพแวดล้อม และความก้าวหน้าด้านแบตเตอรี่...',
  },
  {
    key: 'tradeOffs',
    number: 4,
    question: 'เทคโนโลยีที่กลุ่มเลือกส่งผลดีและผลเสียต่อมนุษย์ เศรษฐกิจ และสิ่งแวดล้อมอย่างไร?',
    placeholder: 'ระบุทั้งประโยชน์ที่ได้รับและข้อจำกัดหรือผลกระทบเชิงลบที่ต้องเฝ้าระวัง...',
  },
  {
    key: 'nextIteration',
    number: 5,
    question: 'หากย้อนกลับไปเลือกใหม่ กลุ่มของคุณจะปรับเปลี่ยนอะไร และเพราะเหตุใด?',
    placeholder: 'เช่น เพิ่มเทคโนโลยีด้านสิ่งแวดล้อมหรือความมั่นคงปลอดภัยไซเบอร์ เพื่อลดผลกระทบเชิงลบ...',
  },
];

/**
 * STEP 6: REFLECT — สะท้อนการเรียนรู้และสรุปองค์ความรู้
 * ให้ผู้เรียนตอบคำถามสะท้อนคิด 5 ข้อ แล้วจึงเปิดเผยสรุปองค์ความรู้ที่ถูกต้องตามหลักวิชาการ
 */
export const ReflectLearningPanel: React.FC<ReflectLearningPanelProps> = ({
  groupName,
  reflections,
  result,
  onUpdateReflections,
  onSubmitReflections,
  onBackToCity,
  onOpenImpactDetail,
  onProceedToSummary,
}) => {
  const answeredCount = REFLECTION_QUESTIONS.filter(
    (q) => reflections[q.key].trim().length >= 8,
  ).length;
  const isExplosion = result.outcome === 'explosion';

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F6F8FC] px-4 py-6 sm:px-6 animate-fade-in">
      <div className="mx-auto max-w-4xl space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ClipboardCheck className="h-3.5 w-3.5" />
              ขั้นที่ 6: สะท้อนการเรียนรู้และสรุปองค์ความรู้ (Reflect)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              สรุปสิ่งที่กลุ่ม {groupName} ค้นพบจากการจำลองเมือง
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              ตอบคำถามสะท้อนคิดจากผลการจำลองเมืองของกลุ่ม จากนั้นกดบันทึกเพื่อเปิดสรุปองค์ความรู้ฉบับสมบูรณ์
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToCity}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              กลับไปดูเมือง 3D
            </button>
            <button
              type="button"
              onClick={onOpenImpactDetail}
              className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              ดูผลกระทบ 3 ด้านละเอียด
            </button>
          </div>
        </div>

        {/* Compact Simulation Outcome Reminder */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-sm ${
            isExplosion
              ? 'border-red-200 bg-red-50/80'
              : 'border-green-200 bg-green-50/80'
          }`}
        >
          <div className="flex items-center gap-3">
            {isExplosion ? (
              <Flame className="h-6 w-6 shrink-0 text-red-600" />
            ) : (
              <PartyPopper className="h-6 w-6 shrink-0 text-green-600" />
            )}
            <div>
              <div className="text-sm font-bold text-slate-800">
                {result.holisticSummary.headline}
              </div>
              <div className="text-xs text-slate-600">
                ผลบวกรวม <strong className="text-green-700">{result.holisticSummary.totalPositiveScore}</strong>{' '}
                vs ผลลบรวม <strong className="text-red-600">{result.holisticSummary.totalNegativeScore}</strong> •{' '}
                ความพึงพอใจชาวเมือง <strong>{result.holisticSummary.citizenSatisfaction}/100</strong> ({result.holisticSummary.citizenMoodLabel})
              </div>
            </div>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
            ตอบคำถามแล้ว {answeredCount}/5 ข้อ
          </span>
        </div>

        {/* 5 Reflection Question Cards */}
        <div className="space-y-4">
          {REFLECTION_QUESTIONS.map((q) => {
            const val = reflections[q.key];
            const filled = val.trim().length >= 8;
            return (
              <div
                key={q.key}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <label
                    htmlFor={`reflect-${q.key}`}
                    className="text-sm font-bold text-slate-800"
                  >
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {q.number}
                    </span>
                    {q.question}
                  </label>
                  {filled && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                      <CheckCircle2 className="h-3 w-3" />
                      บันทึกแล้ว
                    </span>
                  )}
                </div>
                <textarea
                  id={`reflect-${q.key}`}
                  rows={2}
                  value={val}
                  onChange={(e) => onUpdateReflections({ [q.key]: e.target.value })}
                  placeholder={q.placeholder}
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-[#F6F8FC] px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>
            );
          })}
        </div>

        {/* Submit Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">
            คำตอบสะท้อนคิดจะถูกนำไปรวมในเกณฑ์ประเมิน <strong className="text-slate-700">&ldquo;การอธิบายเหตุผลและใช้หลักฐานสนับสนุน&rdquo;</strong>
          </div>
          <button
            type="button"
            onClick={onSubmitReflections}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Sparkles className="h-4 w-4" />
            {reflections.submitted
              ? 'อัปเดตคำตอบและคะแนนสะท้อนคิด'
              : 'บันทึกการสะท้อนคิดและดูสรุปองค์ความรู้'}
          </button>
        </div>

        {/* Structured Knowledge Summary (Revealed after Reflection Submission) */}
        {reflections.submitted && (
          <div className="space-y-5 animate-slide-up">
            <div className="rounded-2xl border border-green-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-green-700">
                <BookOpen className="h-5 w-5" />
                <h3 className="text-lg font-bold text-slate-800">
                  สรุปองค์ความรู้สำคัญ: สาเหตุและปัจจัยการเปลี่ยนแปลงเทคโนโลยี (ม.4)
                </h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                เทคโนโลยีไม่ได้เกิดขึ้นโดยบังเอิญ แต่ถูกพัฒนาและเปลี่ยนแปลงอย่างต่อเนื่องจากแรงผลักดัน 5 ด้านที่ทำงานเชื่อมโยงกัน
                โดยเทคโนโลยีหนึ่งชนิดสามารถเกิดขึ้นได้จากหลายปัจจัยร่วมกัน และมีทั้งผลกระทบเชิงบวกและเชิงลบเสมอ
              </p>

              {/* 5 Factors Concept Cards */}
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {DISCOVERY_MISSIONS.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-blue-700">
                        ปัจจัยที่ {m.order}: {m.conceptReveal.factorName}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {m.conceptReveal.coreConcept}
                    </p>
                    <div className="mt-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                      <strong className="text-slate-800">ตัวอย่างประกอบบทเรียน:</strong>{' '}
                      {m.conceptReveal.exampleTechLabel}
                    </div>
                  </div>
                ))}
              </div>

              {/* Academic Distinction Guide (PART 7) */}
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800">
                  <Info className="h-4 w-4 text-blue-600" />
                  ข้อควรระวังทางวิชาการ: แยกแยะ &ldquo;สาเหตุ&rdquo; ออกจาก &ldquo;ประโยชน์&rdquo; และ &ldquo;ผลกระทบ&rdquo;
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {ACADEMIC_DISTINCTION_GUIDE.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-blue-100 bg-white p-3 text-xs"
                    >
                      <div className="font-bold text-slate-800">{item.title}</div>
                      <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-slate-600">
                        {item.points.map((pt, i) => (
                          <li key={i}>• {pt}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Holistic Takeaways */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-[#F6F8FC] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  ข้อค้นพบจากเมืองของกลุ่ม {groupName}
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {result.holisticSummary.learningTakeaways.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Final Navigation Bar */}
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onOpenImpactDetail}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                ดูผลกระทบ 3 ด้านละเอียด
              </button>
              <button
                type="button"
                onClick={onProceedToSummary}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
              >
                <Award className="h-4 w-4" />
                เปิดแดชบอร์ดสรุปผลและคะแนนรวม
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
