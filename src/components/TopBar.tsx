import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  History,
  Home,
  Leaf,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CityMetrics, GameSession, GameStage } from '../types/game';
import { formatDuration } from '../utils/exportUtils';

interface TopBarProps {
  session: GameSession | null;
  metrics: CityMetrics;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenHistory: () => void;
  onGoHome: () => void;
  onNavigateStage: (stage: GameStage) => void;
  lastSavedAt: number | null;
}

const STAGE_STEPS: { id: GameStage; label: string; short: string }[] = [
  { id: 'mission', label: 'รับภารกิจ', short: '1. ภารกิจ' },
  { id: 'select', label: 'เลือกเทคโนโลยี', short: '2. เลือกเทคโนโลยี' },
  { id: 'confirm', label: 'ตรวจสอบ', short: '3. ยืนยัน' },
  { id: 'simulate', label: 'จำลองเมือง 3D', short: '4. จำลอง 3D' },
  { id: 'analysis', label: 'วิเคราะห์ผลกระทบ', short: '5. ผลกระทบ' },
  { id: 'summary', label: 'สรุปผล', short: '6. สรุปผล' },
];

export const TopBar: React.FC<TopBarProps> = ({
  session,
  metrics,
  soundEnabled,
  onToggleSound,
  onOpenHistory,
  onGoHome,
  onNavigateStage,
  lastSavedAt,
}) => {
  if (!session || session.currentStage === 'welcome') return null;

  const canReachSim = Boolean(session.simulationResult);

  const metricItems = [
    { label: 'คุณภาพชีวิต', value: metrics.qualityOfLife, icon: Activity, color: 'bg-sky-400', text: 'text-sky-300' },
    { label: 'เศรษฐกิจ', value: metrics.economicStability, icon: TrendingUp, color: 'bg-amber-400', text: 'text-amber-300' },
    { label: 'สิ่งแวดล้อม', value: metrics.environmentalSustainability, icon: Leaf, color: 'bg-emerald-400', text: 'text-emerald-300' },
    { label: 'เทคโนโลยี', value: metrics.techDevelopment, icon: Cpu, color: 'bg-violet-400', text: 'text-violet-300' },
  ];

  return (
    <header className="no-print z-30 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-slate-950/92 px-3 py-2 backdrop-blur-xl">
      {/* Left: Brand & Group Info */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1.5 text-left transition hover:bg-cyan-500/20"
          title="กลับสู่หน้าเริ่มต้น"
        >
          <Home className="h-4 w-4 text-cyan-300" />
          <div>
            <div className="font-display text-xs font-bold tracking-wider text-cyan-200">
              FUTURE CITY
            </div>
            <div className="text-[10px] text-slate-400">Tech Evolution 3D</div>
          </div>
        </button>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs md:flex">
          <Users className="h-3.5 w-3.5 text-cyan-400" />
          <span className="max-w-[140px] truncate font-semibold text-slate-100">
            {session.groupName}
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
            {session.memberCount} คน
          </span>
          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3" />
            {formatDuration(session.elapsedSeconds)}
          </span>
          {lastSavedAt && (
            <span className="hidden items-center gap-1 text-[10px] text-emerald-400 xl:flex" title="บันทึกอัตโนมัติในเครื่อง">
              <CheckCircle2 className="h-3 w-3" />
              บันทึกแล้ว
            </span>
          )}
        </div>
      </div>

      {/* Center: Stage Breadcrumb Navigation */}
      <nav className="hidden items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1 lg:flex">
        {STAGE_STEPS.map((st) => {
          const active = session.currentStage === st.id;
          const locked =
            (st.id === 'simulate' || st.id === 'analysis' || st.id === 'summary') &&
            !canReachSim;
          return (
            <button
              key={st.id}
              type="button"
              disabled={locked}
              onClick={() => onNavigateStage(st.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                  : locked
                    ? 'cursor-not-allowed text-slate-600'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {st.short}
            </button>
          );
        })}
      </nav>

      {/* Right: City Status Bars + Audio & History */}
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/85 px-3 py-1.5 xl:flex">
          {metricItems.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="w-24">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Icon className={`h-3 w-3 ${m.text}`} />
                    {m.label}
                  </span>
                  <span className={`font-display font-bold ${m.text}`}>{m.value}</span>
                </div>
                <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${m.color}`}
                    style={{ width: `${m.value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenHistory}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
          title="ดูประวัติการเล่นและสำรองข้อมูล"
        >
          <History className="h-4 w-4 text-cyan-300" />
          <span className="hidden sm:inline">ประวัติ</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className={`rounded-xl border p-2 transition ${
            soundEnabled
              ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25'
              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
          title={soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
};
