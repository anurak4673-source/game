import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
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
      setError('กรุณากรอกชื่อกลุ่มก่อนเริ่มสำรวจเมือง');
      return;
    }
    setError('');
    onStartNewGame(groupName.trim(), memberCount);
  };

  return (
    <div className="pointer-events-none relative z-20 flex h-full w-full flex-col justify-between p-5 sm:p-8">
      {/* Top Floating Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          การออกแบบและเทคโนโลยี ม.4 • การเปลี่ยนแปลงของเทคโนโลยี
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/92 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md transition hover:border-blue-300 hover:text-blue-700"
          >
            <History className="h-4 w-4 text-blue-600" />
            ประวัติการเล่น ({historyCount})
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="rounded-xl border border-slate-200 bg-white/92 p-2 text-blue-600 shadow-sm backdrop-blur-md transition hover:border-blue-300"
            title={soundEnabled ? 'ปิดเสียงประกอบ' : 'เปิดเสียงประกอบ'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Main Light-Theme Frosted Hero Card */}
      <div className="my-auto flex w-full max-w-lg flex-col">
        <div className="pointer-events-auto rounded-3xl border border-slate-200/90 bg-white/92 p-7 shadow-xl backdrop-blur-xl animate-slide-up">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold tracking-wide text-blue-700">
            <Compass className="h-3.5 w-3.5" />
            DISCOVERY-BASED 3D SIMULATION
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            FUTURE CITY
            <span className="block text-blue-600">TECHNOLOGY EVOLUTION</span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            สำรวจเมืองแห่งอนาคต 3 มิติร่วมกับเพื่อนในกลุ่ม ค้นพบความเปลี่ยนแปลงของสังคม
            วิเคราะห์ปัจจัยที่ผลักดันให้เกิดเทคโนโลยี เลือกแนวทางพัฒนาเมือง และเรียนรู้ผลกระทบอย่างรอบด้าน
          </p>

          {!showSetup ? (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSetup(true)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  <Play className="h-4 w-4 fill-current" />
                  เริ่มภารกิจใหม่
                </button>
                {latestSession && (
                  <button
                    type="button"
                    onClick={() => onContinueSession(latestSession)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    เล่นต่อ: {latestSession.groupName}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Clean 3-stat summary */}
              <div className="grid grid-cols-3 gap-2.5 pt-1 text-center text-[11px] text-slate-500">
                <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-2.5">
                  <div className="font-display text-base font-bold text-blue-600">6 ขั้นตอน</div>
                  สืบเสาะและค้นพบ
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-2.5">
                  <div className="font-display text-base font-bold text-green-600">40 รายการ</div>
                  คลังเทคโนโลยี 3D
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-2.5">
                  <div className="font-display text-base font-bold text-slate-700">100% Local</div>
                  เล่นออฟไลน์ในเครื่อง
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4 border-t border-slate-200 pt-5 animate-fade-in">
              <div>
                <label htmlFor="group-name-input" className="block text-xs font-bold text-slate-700">
                  ชื่อกลุ่มพัฒนาเมือง <span className="text-red-600">*</span>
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
                  placeholder="เช่น กลุ่มนวัตกร ม.4/1"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-blue-600" />
                    จำนวนสมาชิกในกลุ่ม
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-display text-sm font-bold text-blue-700">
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
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-[#F6F8FC] text-slate-600 hover:border-blue-300'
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
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  เริ่มสำรวจเมือง 3 มิติ
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Privacy Note */}
      <div className="flex items-center justify-between text-[11px] text-slate-600">
        <span className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 shadow-sm backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
          1 กลุ่มต่อ 1 เครื่อง • ไม่ต้องสมัครสมาชิก • บันทึกอัตโนมัติในเครื่อง
        </span>
      </div>
    </div>
  );
};
