import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { CAUSES } from '../data/causes';
import type { CauseId, CauseSelection } from '../types/game';

interface MissionBriefingPanelProps {
  groupName: string;
  selections: Record<CauseId, CauseSelection>;
  onStartSelecting: (causeIndex: number) => void;
}

export const MissionBriefingPanel: React.FC<MissionBriefingPanelProps> = ({
  groupName,
  selections,
  onStartSelecting,
}) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/88 p-4 backdrop-blur-md sm:p-6 animate-fade-in">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Mission Header */}
        <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/50 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
                <Compass className="h-3.5 w-3.5" />
                ขั้นที่ 2: รับภารกิจคณะกรรมการพัฒนาเมือง
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                ยินดีต้อนรับกลุ่ม <span className="text-cyan-300">{groupName}</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                มนุษย์ใช้ความรู้ ประสบการณ์ และความคิดสร้างสรรค์พัฒนาเทคโนโลยีเพื่อแก้ปัญหา ตาม{' '}
                <strong className="text-white">สาเหตุของการเปลี่ยนแปลงเทคโนโลยีทั้ง 5 ด้าน</strong>{' '}
                กลุ่มของนักเรียนต้องเลือกเทคโนโลยีอย่างรอบคอบจากคลัง 40 รายการ โดยคำนึงถึงทั้งประโยชน์และผลกระทบเชิงลบ
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartSelecting(0)}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              เริ่มเลือกเทคโนโลยี (ด้านที่ 1)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 text-xs md:grid-cols-3">
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-cyan-100">
              <strong className="text-cyan-300">เป้าหมายที่ 1:</strong> อธิบายสาเหตุการเปลี่ยนแปลงเทคโนโลยีทั้ง 5 ด้านได้
            </div>
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-emerald-100">
              <strong className="text-emerald-300">เป้าหมายที่ 2:</strong> วิเคราะห์ประโยชน์และผลกระทบต่อสังคม เศรษฐกิจ สิ่งแวดล้อม
            </div>
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-amber-100">
              <strong className="text-amber-300">เงื่อนไขเมือง 3D:</strong> ผลบวกชนะ → เมืองสนุกสนาน | ผลลบชนะ → เมืองระเบิด!
            </div>
          </div>
        </div>

        {/* 5 Causes Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CAUSES.map((cause, idx) => {
            const count = selections[cause.id]?.techIds.length ?? 0;
            return (
              <div
                key={cause.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:border-cyan-400/40 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-display text-sm font-extrabold text-slate-950"
                      style={{ backgroundColor: cause.color }}
                    >
                      {cause.order}
                    </span>
                    {count > 0 ? (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        เลือกแล้ว {count} รายการ
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-400">
                        รอการพิจารณา
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold text-white">{cause.title}</h3>
                  <p className="mt-0.5 text-xs font-medium" style={{ color: cause.color }}>
                    {cause.subtitle}
                  </p>
                  <div className="mt-2 rounded-lg border border-slate-700/80 bg-slate-950/60 px-2.5 py-1.5 text-[11px] text-cyan-200">
                    {cause.slideExample}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {cause.scenario}
                  </p>

                  <ul className="mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
                    {cause.challengePoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cause.color }}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onStartSelecting(idx)}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-bold text-slate-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/15 hover:text-cyan-200"
                >
                  เข้าสู่การเลือกเทคโนโลยีด้านที่ {cause.order}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
