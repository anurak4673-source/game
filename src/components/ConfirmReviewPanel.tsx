import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  Edit3,
  Rocket,
  Zap,
} from 'lucide-react';
import { CAUSES } from '../data/causes';
import { TECH_MAP } from '../data/technologies';
import type { CauseId, CauseSelection } from '../types/game';
import { TechIllustration } from './TechIllustration';

interface ConfirmReviewPanelProps {
  groupName: string;
  selections: Record<CauseId, CauseSelection>;
  uniqueSelectedTechIds: string[];
  onEditCause: (causeIndex: number) => void;
  onConfirmAndSimulate: () => void;
}

export const ConfirmReviewPanel: React.FC<ConfirmReviewPanelProps> = ({
  groupName,
  selections,
  uniqueSelectedTechIds,
  onEditCause,
  onConfirmAndSimulate,
}) => {
  const uniqueTechs = uniqueSelectedTechIds.map((id) => TECH_MAP[id]).filter(Boolean);
  const totalInvestment = uniqueTechs.reduce((s, t) => s + t.investmentCost, 0);
  const netEnergy = uniqueTechs.reduce((s, t) => s + t.energyBalance, 0);
  const missingCauses = CAUSES.filter((c) => (selections[c.id]?.techIds.length ?? 0) === 0);

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/90 p-4 backdrop-blur-md sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Header */}
        <div className="rounded-3xl border border-cyan-400/30 bg-slate-900/95 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
                ขั้นที่ 4: ตรวจสอบแผนการพัฒนาเมืองก่อนยืนยัน
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-white">
                แผนพัฒนาเมืองของกลุ่ม {groupName}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                ตรวจสอบเทคโนโลยีและเหตุผลทั้ง 5 ด้านก่อนเริ่มการจำลองเมือง 3 มิติและการประเมินผลกระทบ
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onEditCause(0)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                กลับไปแก้ไข
              </button>
              <button
                type="button"
                disabled={missingCauses.length > 0}
                onClick={onConfirmAndSimulate}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:opacity-40"
              >
                <Rocket className="h-4 w-4" />
                ยืนยันและเริ่มจำลองเมือง 3D
              </button>
            </div>
          </div>

          {/* Resource & Balance Pre-flight Summary */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="text-xs text-slate-400">เทคโนโลยีที่ติดตั้งทั้งหมด (ไม่ซ้ำ)</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-cyan-300">
                {uniqueTechs.length} <span className="text-xs font-normal text-slate-400">รายการ</span>
              </div>
              {uniqueTechs.length > 15 && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  เลือกจำนวนมาก อาจเกิดภาระงบลงทุนและขยะอิเล็กทรอนิกส์สูง
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                ดัชนีงบประมาณลงทุนรวม
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold text-amber-300">
                {totalInvestment}{' '}
                <span className="text-xs font-normal text-slate-400">
                  ({totalInvestment > 48 ? 'ลงทุนสูงมาก' : totalInvestment > 28 ? 'สมดุล' : 'ประหยัด'})
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="h-3.5 w-3.5 text-yellow-400" />
                สมดุลพลังงานสุทธิของเมือง
              </div>
              <div
                className={`mt-1 font-display text-2xl font-extrabold ${
                  netEnergy >= 0 ? 'text-emerald-300' : netEnergy >= -7 ? 'text-amber-300' : 'text-rose-300'
                }`}
              >
                {netEnergy > 0 ? `+${netEnergy}` : netEnergy}{' '}
                <span className="text-xs font-normal text-slate-400">
                  ({netEnergy >= 0 ? 'พลังงานสะอาดเพียงพอ' : 'ใช้ไฟฟ้ามากกว่าระบบผลิตสะอาด'})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Review per Cause */}
        <div className="space-y-3">
          {CAUSES.map((cause, idx) => {
            const sel = selections[cause.id];
            const techs = (sel?.techIds ?? []).map((id) => TECH_MAP[id]).filter(Boolean);
            return (
              <div
                key={cause.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg font-display text-xs font-extrabold text-slate-950"
                      style={{ backgroundColor: cause.color }}
                    >
                      {cause.order}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{cause.title}</h3>
                      <p className="text-[11px] text-slate-400">
                        เลือกไว้ {techs.length} เทคโนโลยี
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditCause(idx)}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    แก้ไขด้านนี้
                  </button>
                </div>

                {techs.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                    ยังไม่ได้เลือกเทคโนโลยีสำหรับด้านนี้ กรุณากลับไปเลือกอย่างน้อย 1 รายการ
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {techs.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/75 px-3 py-1.5"
                      >
                        <TechIllustration techId={t.id} category={t.category} className="h-7 w-7" />
                        <div>
                          <div className="text-xs font-bold text-white">{t.name}</div>
                          <div className="text-[10px] text-cyan-300">{t.cityVisual.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-400">เหตุผลของกลุ่ม: </span>
                  {sel?.rationale?.trim() ? (
                    <span className="text-slate-200">{sel.rationale}</span>
                  ) : (
                    <span className="italic text-amber-300">
                      ยังไม่ได้ระบุเหตุผล (แนะนำให้เขียนสั้น ๆ เพื่อเพิ่มคะแนนด้านการคิดวิเคราะห์)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Confirm Bar */}
        <div className="flex items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            เมื่อยืนยันแล้ว ระบบจะเริ่มแอนิเมชันการเปลี่ยนแปลงเมือง 3D และประมวลผลกระทบทั้ง 3 ด้าน
          </div>
          <button
            type="button"
            disabled={missingCauses.length > 0}
            onClick={onConfirmAndSimulate}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:brightness-110 disabled:opacity-40"
          >
            <Rocket className="h-4 w-4" />
            เริ่มจำลองเมือง 3D
          </button>
        </div>
      </div>
    </div>
  );
};
