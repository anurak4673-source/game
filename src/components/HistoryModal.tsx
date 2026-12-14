import React, { useRef } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FolderOpen,
  History,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { GameSession } from '../types/game';
import { exportAllSessionsBackup, formatDuration } from '../utils/exportUtils';

interface HistoryModalProps {
  open: boolean;
  sessions: GameSession[];
  activeSessionId: string | null;
  onClose: () => void;
  onLoadSession: (session: GameSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onImportBackup: (sessions: GameSession[]) => Promise<void>;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  open,
  sessions,
  activeSessionId,
  onClose,
  onLoadSession,
  onDeleteSession,
  onImportBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: GameSession[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.sessions)
          ? parsed.sessions
          : parsed.session
            ? [parsed.session]
            : [];
      if (list.length > 0) {
        await onImportBackup(list);
      }
    } catch {
      alert('ไฟล์สำรองข้อมูลไม่ถูกต้อง กรุณาเลือกไฟล์ JSON ที่ส่งออกจากเกมนี้');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-slate-900 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-white">ประวัติการเล่นและข้อมูลในเครื่อง</h2>
              <p className="text-xs text-slate-400">
                จัดเก็บใน IndexedDB ภายในเครื่อง ไม่ส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Backup Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/60 px-5 py-3">
          <span className="text-xs text-slate-300">
            บันทึกทั้งหมด <strong className="text-cyan-300">{sessions.length}</strong> รายการ
          </span>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-300" />
              นำเข้าข้อมูลสำรอง
            </button>
            <button
              type="button"
              disabled={sessions.length === 0}
              onClick={() => exportAllSessionsBackup(sessions)}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/30 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              ส่งออกสำรองทั้งหมด
            </button>
          </div>
        </div>

        {/* Session List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-400">
              ยังไม่มีประวัติการเล่นที่บันทึกไว้ในเครื่องนี้
            </div>
          ) : (
            sessions.map((s) => {
              const isCurrent = s.id === activeSessionId;
              const score = s.simulationResult?.score.totalScore;
              return (
                <div
                  key={s.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                    isCurrent
                      ? 'border-cyan-400/50 bg-cyan-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">{s.groupName}</span>
                      {isCurrent && (
                        <span className="rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                          กำลังใช้งาน
                        </span>
                      )}
                      {s.status === 'completed' ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          จบภารกิจแล้ว
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          กำลังดำเนินการ
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {s.memberCount} คน
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(s.elapsedSeconds)}
                      </span>
                      <span>อัปเดต: {new Date(s.updatedAt).toLocaleString('th-TH')}</span>
                      {typeof score === 'number' && (
                        <span className="font-display font-bold text-cyan-300">
                          คะแนน: {score}/100
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSession(s)}
                      className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      {s.status === 'completed' ? 'ดูผล / เมือง' : 'เล่นต่อ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`ต้องการลบข้อมูลของกลุ่ม "${s.groupName}" ใช่หรือไม่?`)) {
                          onDeleteSession(s.id);
                        }
                      }}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/25"
                      title="ลบประวัตินี้"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
