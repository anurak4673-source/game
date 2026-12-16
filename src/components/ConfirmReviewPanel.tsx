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
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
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
    <div className="h-full w-full overflow-y-auto bg-[#F6F8FC] p-4 sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-4xl space-y-5 pb-8">
        {/* Header Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                ตรวจสอบแผนพัฒนาเมืองก่อนจำลอง 3 มิติ
              </span>
              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                แผนพัฒนาเมืองของกลุ่ม {groupName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                ตรวจสอบรายการเทคโนโลยีและเหตุผลทั้ง 5 ภารกิจก่อนกดยืนยันเริ่มการจำลอง
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onEditCause(0)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                กลับไปแก้ไข
              </button>
              <button
                type="button"
                disabled={missingCauses.length > 0}
                onClick={onConfirmAndSimulate}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:opacity-40"
              >
                <Rocket className="h-4 w-4" />
                ยืนยันและเริ่มจำลองเมือง 3D
              </button>
            </div>
          </div>

          {/* 3 Clean Resource Summary Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3.5">
              <div className="text-xs text-slate-500">เทคโนโลยีที่เลือกทั้งหมด</div>
              <div className="mt-1 font-display text-2xl font-bold text-blue-600">
                {uniqueTechs.length}{' '}
                <span className="text-xs font-normal text-slate-500">รายการ</span>
              </div>
              {uniqueTechs.length > 15 && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  เลือกจำนวนมาก อาจเพิ่มภาระงบและขยะอิเล็กทรอนิกส์
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                ดัชนีงบประมาณลงทุนรวม
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-amber-600">
                {totalInvestment}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({totalInvestment > 48 ? 'ลงทุนสูงมาก' : totalInvestment > 28 ? 'สมดุล' : 'ประหยัด'})
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Zap className="h-3.5 w-3.5 text-blue-500" />
                สมดุลพลังงานสุทธิ
              </div>
              <div
                className={`mt-1 font-display text-2xl font-bold ${
                  netEnergy >= 0 ? 'text-green-600' : netEnergy >= -7 ? 'text-amber-600' : 'text-red-600'
                }`}
              >
                {netEnergy > 0 ? `+${netEnergy}` : netEnergy}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({netEnergy >= 0 ? 'พลังงานสะอาดเพียงพอ' : 'ใช้ไฟฟ้ามากกว่าระบบผลิต'})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Review per Mission */}
        <div className="space-y-3">
          {CAUSES.map((cause, idx) => {
            const mission = DISCOVERY_MISSIONS[idx];
            const sel = selections[cause.id];
            const techs = (sel?.techIds ?? []).map((id) => TECH_MAP[id]).filter(Boolean);
            return (
              <div
                key={cause.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 font-display text-xs font-bold text-white">
                      {cause.order}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        {mission?.mysteryTitle.replace(/^จุดสำรวจที่ \d+:\s*/, '') ?? cause.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {cause.shortTitle} • เลือกไว้ {techs.length} เทคโนโลยี
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditCause(idx)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F6F8FC] px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    แก้ไข
                  </button>
                </div>

                {techs.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    ยังไม่ได้เลือกเทคโนโลยีสำหรับภารกิจนี้ กรุณากลับไปเลือกอย่างน้อย 1 รายการ
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {techs.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F6F8FC] px-3 py-1.5"
                      >
                        <TechIllustration techId={t.id} category={t.category} className="h-7 w-7" />
                        <div>
                          <div className="text-xs font-bold text-slate-800">{t.name}</div>
                          <div className="text-[10px] text-slate-500">{t.cityVisual.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 rounded-xl border border-slate-200 bg-[#F6F8FC] px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-500">เหตุผลของกลุ่ม: </span>
                  {sel?.rationale?.trim() ? (
                    <span className="text-slate-700">{sel.rationale}</span>
                  ) : (
                    <span className="italic text-amber-700">
                      ยังไม่ได้ระบุเหตุผล (แนะนำให้เขียนสั้น ๆ เพื่อประกอบการประเมิน)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Confirm Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-green-800">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            เมื่อกดยืนยัน ระบบจะจำลองการเปลี่ยนแปลงเมือง 3 มิติ ประมวลผลกระทบ 3 ด้าน และแสดงความพึงพอใจผู้อยู่อาศัย
          </div>
          <button
            type="button"
            disabled={missingCauses.length > 0}
            onClick={onConfirmAndSimulate}
            className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-green-700 disabled:opacity-40"
          >
            <Rocket className="h-4 w-4" />
            เริ่มจำลองเมือง 3D
          </button>
        </div>
      </div>
    </div>
  );
};
