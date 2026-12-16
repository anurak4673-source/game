import React from 'react';
import {
  CheckCircle2,
  Clock,
  History,
  Home,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameSession, GameStage } from '../types/game';
import { formatDuration } from '../utils/exportUtils';

interface TopBarProps {
  session: GameSession | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenHistory: () => void;
  onGoHome: () => void;
  onNavigateStage: (stage: GameStage) => void;
  lastSavedAt: number | null;
}

const PROGRESS_STEPS: { id: GameStage; matchStages: GameStage[]; label: string }[] = [
  { id: 'observe', matchStages: ['observe'], label: '1. สำรวจเมือง' },
  { id: 'discover', matchStages: ['discover'], label: '2. ค้นพบปัญหา' },
  { id: 'think', matchStages: ['think'], label: '3. วิเคราะห์สาเหตุ' },
  { id: 'select', matchStages: ['select', 'confirm'], label: '4. เลือกเทคโนโลยี' },
  { id: 'simulate', matchStages: ['simulate'], label: '5. จำลองเมือง' },
  { id: 'reflect', matchStages: ['reflect', 'summary'], label: '6. สรุปผล' },
];

export const TopBar: React.FC<TopBarProps> = ({
  session,
  soundEnabled,
  onToggleSound,
  onOpenHistory,
  onGoHome,
  onNavigateStage,
  lastSavedAt,
}) => {
  if (!session || session.currentStage === 'welcome') return null;

  const canReachSim = Boolean(session.simulationResult);
  const currentStepIdx = PROGRESS_STEPS.findIndex((s) =>
    s.matchStages.includes(session.currentStage),
  );

  return (
    <header className="no-print z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-md">
      {/* Left: Brand & Group Info */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#F6F8FC] px-2.5 py-1.5 text-left transition hover:border-blue-300 hover:bg-blue-50"
          title="กลับสู่หน้าเริ่มต้น"
        >
          <Home className="h-4 w-4 text-blue-600" />
          <div>
            <div className="font-display text-xs font-bold tracking-wide text-slate-800">
              FUTURE CITY
            </div>
            <div className="text-[10px] text-slate-500">Technology Evolution</div>
          </div>
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-[#F6F8FC] px-3 py-1.5 text-xs md:flex">
          <Users className="h-3.5 w-3.5 text-blue-600" />
          <span className="max-w-[135px] truncate font-semibold text-slate-800">
            {session.groupName}
          </span>
          <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-200">
            {session.memberCount} คน
          </span>
          <span className="hidden items-center gap-1 text-[11px] text-slate-500 xl:flex">
            <Clock className="h-3 w-3" />
            {formatDuration(session.elapsedSeconds)}
          </span>
          {lastSavedAt && (
            <span
              className="hidden items-center gap-1 text-[10px] font-medium text-green-600 2xl:flex"
              title="บันทึกอัตโนมัติในเครื่องแล้ว"
            >
              <CheckCircle2 className="h-3 w-3" />
              บันทึกแล้ว
            </span>
          )}
        </div>
      </div>

      {/* Center: Clean 6-Step Discovery Progress Indicator */}
      <nav
        aria-label="ความคืบหน้าการเรียนรู้"
        className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-[#F6F8FC] p-1 lg:flex"
      >
        {PROGRESS_STEPS.map((st, idx) => {
          const active = st.matchStages.includes(session.currentStage);
          const passed = currentStepIdx > idx;
          const locked = (st.id === 'simulate' || st.id === 'reflect') && !canReachSim;
          return (
            <button
              key={st.id}
              type="button"
              disabled={locked}
              onClick={() => onNavigateStage(st.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : locked
                    ? 'cursor-not-allowed text-slate-400'
                    : passed
                      ? 'text-green-700 hover:bg-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </nav>

      {/* Right: History & Audio Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenHistory}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          title="ดูประวัติการเล่นและสำรองข้อมูล"
        >
          <History className="h-4 w-4 text-blue-600" />
          <span className="hidden sm:inline">ประวัติ</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className={`rounded-xl border p-2 transition ${
            soundEnabled
              ? 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100'
              : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
          }`}
          title={soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
};
