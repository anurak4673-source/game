import React, { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  History,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameSession } from '../types/game';

interface WelcomeScreenProps {
  latestSession: GameSession | null;
  historyCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartNewGame: (groupName: string, memberCount: number) => void;
  onContinueSession: (session: GameSession) => void;
  onOpenHistory: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  latestSession,
  historyCount,
  soundEnabled,
  onToggleSound,
  onStartNewGame,
  onContinueSession,
  onOpenHistory,
}) => {
  const [showSetup, setShowSetup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [memberCount, setMemberCount] = useState(4);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setError('กรุณากรอกชื่อกลุ่มก่อนเริ่มภารกิจ');
      return;
    }
    setError('');
    onStartNewGame(groupName.trim(), memberCount);
  };

  return (
    <div className="pointer-events-none relative z-20 flex h-full w-full flex-col justify-between p-5 sm:p-8">
      {/* Top Floating Controls */}
      <div className="flex items-center justify-between">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-slate-950/75 px-3.5 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          บทที่ 4 การเปลี่ยนแปลงของเทคโนโลยี • สื่อการเรียนรู้ 3 มิติระดับมัธยมศึกษา
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-200"
          >
            <History className="h-4 w-4 text-cyan-300" />
            ประวัติการเล่น ({historyCount})
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="rounded-xl border border-white/15 bg-slate-950/80 p-2 text-cyan-300 backdrop-blur-md transition hover:border-cyan-400/60"
            title={soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Main Center Hero / Group Registration Card */}
      <div className="my-auto flex w-full max-w-xl flex-col">
        <div className="pointer-events-auto rounded-3xl border border-cyan-400/30 bg-slate-950/82 p-6 shadow-2xl backdrop-blur-xl sm:p-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/15 px-3 py-1 text-xs font-bold tracking-wider text-cyan-300">
            <Cpu className="h-4 w-4" />
            3D EDUCATIONAL SIMULATION GAME
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            FUTURE CITY
            <span className="block bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 bg-clip-text text-transparent">
              TECHNOLOGY EVOLUTION
            </span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            รับบทบาท <strong className="text-white">คณะกรรมการพัฒนาเมืองแห่งอนาคต</strong>{' '}
            เรียนรู้สาเหตุของการเปลี่ยนแปลงเทคโนโลยี 5 ด้าน และวิเคราะห์ผลกระทบแบบองค์รวมจากคลังเทคโนโลยี 40 รายการ
            หากสร้างสมดุลได้เมืองจะเบ่งบานสนุกสนาน แต่หากผลลบมากกว่าผลบวกเมืองจะเกิดวิกฤตระเบิด!
          </p>

          {!showSetup ? (
            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowSetup(true)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
                >
                  <Play className="h-4 w-4 fill-current" />
                  เริ่มเกมใหม่
                </button>
                {latestSession && (
                  <button
                    type="button"
                    onClick={() => onContinueSession(latestSession)}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/45 bg-cyan-500/15 px-5 py-3.5 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25"
                  >
                    เล่นต่อ: {latestSession.groupName}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] text-slate-300">
                <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                  <div className="font-display text-base font-bold text-cyan-300">5 ด้าน</div>
                  สาเหตุการเปลี่ยนแปลง
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                  <div className="font-display text-base font-bold text-emerald-300">40 รายการ</div>
                  คลังเทคโนโลยี 3D
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                  <div className="font-display text-base font-bold text-amber-300">100% Local</div>
                  บันทึกออฟไลน์ในเครื่อง
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4 border-t border-slate-800 pt-5 animate-fade-in">
              <div>
                <label htmlFor="group-name-input" className="block text-xs font-semibold text-cyan-200">
                  ชื่อกลุ่มพัฒนาเมือง <span className="text-rose-400">*</span>
                </label>
                <input
                  id="group-name-input"
                  type="text"
                  autoFocus
                  maxLength={50}
                  value={groupName}
                  onChange={(e) => {
                    setGroupName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="เช่น กลุ่มนวัตกร ม.4/1 หรือ ทีม EcoFuture"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
                {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-cyan-200">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    จำนวนสมาชิกในกลุ่ม
                  </span>
                  <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 font-display text-sm font-bold text-cyan-300">
                    {memberCount} คน
                  </span>
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMemberCount(n)}
                      className={`h-9 w-9 rounded-xl text-xs font-bold transition ${
                        memberCount === n
                          ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30'
                          : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSetup(false)}
                  className="rounded-xl border border-slate-700 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
                >
                  เริ่มภารกิจ
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Privacy / Local-First Note */}
      <div className="flex items-center justify-between text-[11px] text-slate-300">
        <span className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/75 px-3 py-1 backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          1 กลุ่มต่อ 1 เครื่อง • ไม่ต้องสมัครสมาชิก • ทำงานแบบออฟไลน์และบันทึกอัตโนมัติ
        </span>
      </div>
    </div>
  );
};
