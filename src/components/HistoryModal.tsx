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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#F6F8FC] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-base font-bold text-slate-800">ประวัติการเล่นและข้อมูลในเครื่อง</h2>
              <p className="text-xs text-slate-500">
                จัดเก็บใน IndexedDB ภายในเครื่อง ไม่ส่งข้อมูลออกนอกคอมพิวเตอร์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Backup Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-5 py-3">
          <span className="text-xs text-slate-600">
            บันทึกทั้งหมด <strong className="text-blue-600">{sessions.length}</strong> รายการ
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
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
            >
              <Upload className="h-3.5 w-3.5 text-blue-600" />
              นำเข้าข้อมูลสำรอง
            </button>
            <button
              type="button"
              disabled={sessions.length === 0}
              onClick={() => exportAllSessionsBackup(sessions)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              ส่งออกสำรองทั้งหมด
            </button>
          </div>
        </div>

        {/* Session List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#F6F8FC] p-5">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              ยังไม่มีประวัติการเล่นที่บันทึกไว้ในเครื่องนี้
            </div>
          ) : (
            sessions.map((s) => {
              const isCurrent = s.id === activeSessionId;
              const score = s.simulationResult?.score.totalScore;
              return (
                <div
                  key={s.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3.5 shadow-sm transition ${
                    isCurrent
                      ? 'border-blue-400 ring-2 ring-blue-500/15'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-800">{s.groupName}</span>
                      {isCurrent && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                          กำลังใช้งาน
                        </span>
                      )}
                      {s.status === 'completed' ? (
                        <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                          <CheckCircle2 className="h-3 w-3" />
                          จบภารกิจแล้ว
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          กำลังดำเนินการ
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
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
                        <span className="font-display font-bold text-blue-700">
                          คะแนน: {score}/100
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSession(s)}
                      className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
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
                      className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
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
