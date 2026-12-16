import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  MessageSquareQuote,
} from 'lucide-react';
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
import type { CauseId } from '../types/game';

interface ObserveCityPanelProps {
  groupName: string;
  observedHotspots: CauseId[];
  activeHotspotId: CauseId | null;
  onSelectHotspot: (causeId: CauseId) => void;
  onProceedToDiscover: () => void;
}

/**
 * STEP 1: OBSERVE — สำรวจเมือง 3 มิติ
 * ไม่เฉลยชื่อปัจจัยการเปลี่ยนแปลงเทคโนโลยี ให้ผู้เรียนสังเกตเหตุการณ์และเสียงจากชาวเมืองด้วยตนเอง
 */
export const ObserveCityPanel: React.FC<ObserveCityPanelProps> = ({
  groupName,
  observedHotspots,
  activeHotspotId,
  onSelectHotspot,
  onProceedToDiscover,
}) => {
  const activeMission =
    DISCOVERY_MISSIONS.find((m) => m.id === activeHotspotId) ?? null;
  const visitedCount = observedHotspots.length;
  const allVisited = visitedCount >= DISCOVERY_MISSIONS.length;

  return (
    <aside className="flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-lg lg:w-[400px] xl:w-[430px]">
      {/* Header */}
      <div className="border-b border-slate-200 bg-[#F6F8FC] px-5 py-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Compass className="h-3.5 w-3.5" />
          ขั้นที่ 1: สำรวจเมือง (Observe)
        </div>
        <h2 className="mt-2 text-lg font-bold text-slate-800">
          สังเกตสิ่งต่าง ๆ ที่กำลังเปลี่ยนไปในเมือง
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          กลุ่ม <strong className="text-slate-700">{groupName}</strong> ลองคลิกที่{' '}
          <strong className="text-blue-600">จุดสำรวจ 1–5</strong> บนฉากเมือง 3 มิติ หรือเลือกจากรายการด้านล่าง
          เพื่อเก็บข้อมูลเบื้องต้นก่อนวิเคราะห์
        </p>

        {/* Simple progress bar */}
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">ความคืบหน้าการสำรวจ</span>
          <span className="font-display font-bold text-blue-600">
            {visitedCount} / {DISCOVERY_MISSIONS.length} จุด
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-500"
            style={{ width: `${(visitedCount / DISCOVERY_MISSIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {/* Selected Hotspot Observation Card */}
        {activeMission ? (
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                จุดสำรวจที่ {activeMission.order}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {activeMission.locationLabel}
              </span>
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-800">
              {activeMission.mysteryTitle.replace(/^จุดสำรวจที่ \d+:\s*/, '')}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {activeMission.observeClue}
            </p>

            {/* Citizen Voice */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-700">
                <MessageSquareQuote className="h-3.5 w-3.5" />
                เสียงสะท้อนจาก {activeMission.citizenQuote.speaker} ({activeMission.citizenQuote.role})
              </div>
              <p className="mt-1 text-xs italic leading-relaxed text-slate-600">
                &ldquo;{activeMission.citizenQuote.text}&rdquo;
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F6F8FC] p-5 text-center">
            <MapPin className="mx-auto h-6 w-6 text-blue-500" />
            <p className="mt-2 text-xs font-semibold text-slate-700">
              คลิกหมุดสีฟ้าบนเมือง 3 มิติเพื่อเริ่มสำรวจ
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              หมุนหรือซูมกล้องเพื่อดูย่านต่าง ๆ ของเมืองได้อย่างอิสระ
            </p>
          </div>
        )}

        {/* 5 Investigation Checkpoints */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500">รายการจุดสำรวจในเมือง</div>
          {DISCOVERY_MISSIONS.map((m) => {
            const visited = observedHotspots.includes(m.id);
            const active = activeHotspotId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectHotspot(m.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                    : visited
                      ? 'border-green-200 bg-green-50/40 hover:border-green-300'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold ${
                      visited
                        ? 'bg-green-600 text-white'
                        : active
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {visited ? <CheckCircle2 className="h-4 w-4" /> : m.order}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-800">
                      {m.mysteryTitle}
                    </div>
                    <div className="text-[11px] text-slate-500">{m.locationLabel}</div>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-semibold ${
                    visited ? 'text-green-700' : 'text-blue-600'
                  }`}
                >
                  {visited ? 'สำรวจแล้ว' : 'ดูข้อมูล'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Primary Action */}
      <div className="border-t border-slate-200 bg-[#F6F8FC] p-4">
        <button
          type="button"
          onClick={onProceedToDiscover}
          disabled={visitedCount === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          {allVisited
            ? 'สำรวจครบแล้ว → ไปขั้นที่ 2: ค้นพบความเปลี่ยนแปลง'
            : visitedCount > 0
              ? `ไปขั้นที่ 2: ค้นพบความเปลี่ยนแปลง (สำรวจแล้ว ${visitedCount}/5)`
              : 'กรุณาคลิกสำรวจอย่างน้อย 1 จุดก่อน'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};
