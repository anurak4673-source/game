import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Filter,
  HelpCircle,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { CAUSES } from '../data/causes';
import { CATEGORY_MAP, TECH_CATEGORIES } from '../data/categories';
import { TECHNOLOGIES, TECH_MAP } from '../data/technologies';
import type { CauseId, CauseSelection, TechCategoryId, Technology } from '../types/game';
import { TechIllustration } from './TechIllustration';

interface TechSelectionWorkspaceProps {
  activeCauseIndex: number;
  selections: Record<CauseId, CauseSelection>;
  uniqueSelectedTechIds: string[];
  onChangeCauseIndex: (idx: number) => void;
  onToggleTech: (causeId: CauseId, techId: string) => void;
  onUpdateRationale: (causeId: CauseId, rationale: string) => void;
  onInspectTech: (tech: Technology) => void;
  onProceedToConfirm: () => void;
}

export const TechSelectionWorkspace: React.FC<TechSelectionWorkspaceProps> = ({
  activeCauseIndex,
  selections,
  uniqueSelectedTechIds,
  onChangeCauseIndex,
  onToggleTech,
  onUpdateRationale,
  onInspectTech,
  onProceedToConfirm,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TechCategoryId | 'all'>('all');
  const [onlyRelevant, setOnlyRelevant] = useState(false);

  const currentCause = CAUSES[activeCauseIndex] ?? CAUSES[0];
  const currentSelection = selections[currentCause.id];
  const selectedInCause = new Set(currentSelection?.techIds ?? []);

  const completedCausesCount = CAUSES.filter(
    (c) => (selections[c.id]?.techIds.length ?? 0) > 0,
  ).length;
  const allCausesSelected = completedCausesCount === CAUSES.length;

  const filteredTechs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TECHNOLOGIES.filter((t) => {
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (onlyRelevant && (t.causeRelevance[currentCause.id] ?? 0) < 2) return false;
      if (q) {
        const hay = `${t.name} ${t.englishName} ${t.code} ${t.description} ${t.benefits.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      // Selected in this cause first? No, keep stable sort by relevance when toggle on, else catalog order
      if (onlyRelevant) {
        return (b.causeRelevance[currentCause.id] ?? 0) - (a.causeRelevance[currentCause.id] ?? 0);
      }
      return 0;
    });
  }, [searchQuery, selectedCategory, onlyRelevant, currentCause.id]);

  return (
    <aside className="flex h-full w-full flex-col border-l border-cyan-500/25 bg-slate-950/94 shadow-2xl backdrop-blur-xl lg:w-[540px] xl:w-[600px]">
      {/* 5-Cause Progress Stepper */}
      <div className="border-b border-slate-800 bg-slate-950/80 px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold text-cyan-300">
            ความคืบหน้า 5 สาเหตุการเปลี่ยนแปลง ({completedCausesCount}/5 ด้าน)
          </span>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            รวม {uniqueSelectedTechIds.length} เทคโนโลยีในเมือง
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {CAUSES.map((c, idx) => {
            const count = selections[c.id]?.techIds.length ?? 0;
            const isActive = idx === activeCauseIndex;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onChangeCauseIndex(idx)}
                className={`flex flex-col items-center rounded-xl border px-1.5 py-1.5 text-center transition ${
                  isActive
                    ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-md shadow-cyan-500/15'
                    : count > 0
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1 text-[11px] font-bold">
                  <span>ด้าน {c.order}</span>
                  {count > 0 && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                </div>
                <span className="mt-0.5 text-[10px] opacity-80">
                  {count > 0 ? `${count} รายการ` : 'ยังไม่เลือก'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Cause Scenario Banner */}
      <div className="border-b border-slate-800 bg-slate-900/70 px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg font-display text-xs font-extrabold text-slate-950"
                style={{ backgroundColor: currentCause.color }}
              >
                {currentCause.order}
              </span>
              <h2 className="text-sm font-bold text-white">{currentCause.title}</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {currentCause.scenario}
            </p>
            <p className="mt-1 text-[11px] text-amber-200/90">
              {currentCause.slideExample}
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-medium text-cyan-300">
              <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {currentCause.guidingQuestion}
            </p>
          </div>
        </div>

        {/* Selected Chips for this cause */}
        {currentSelection && currentSelection.techIds.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400">เลือกในด้านนี้:</span>
            {currentSelection.techIds.map((id) => {
              const t = TECH_MAP[id];
              if (!t) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onToggleTech(currentCause.id, id)}
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-100 hover:bg-rose-500/30 hover:border-rose-400"
                  title="คลิกเพื่อยกเลิกการเลือก"
                >
                  {t.name} ×
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-2 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเทคโนโลยี เช่น โซลาร์เซลล์, AI, รถไฟฟ้า..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyRelevant((v) => !v)}
            className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              onlyRelevant
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
            }`}
            title="กรองเฉพาะเทคโนโลยีที่สอดคล้องกับสาเหตุนี้เป็นพิเศษ"
          >
            <Filter className="h-3.5 w-3.5" />
            เกี่ยวข้องสูง
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            ทั้งหมด ({TECHNOLOGIES.length})
          </button>
          {TECH_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                selectedCategory === cat.id
                  ? `${cat.badgeClass}`
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Technology Cards Grid */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {filteredTechs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-xs text-slate-400">
            ไม่พบเทคโนโลยีที่ตรงกับคำค้นหา ลองเปลี่ยนหมวดหมู่หรือล้างคำค้น
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {filteredTechs.map((tech) => {
              const isSelectedHere = selectedInCause.has(tech.id);
              const usedInOtherCauses = CAUSES.filter(
                (c) => c.id !== currentCause.id && selections[c.id]?.techIds.includes(tech.id),
              ).length;
              const cat = CATEGORY_MAP[tech.category];

              return (
                <div
                  key={tech.id}
                  className={`group flex flex-col justify-between rounded-2xl border p-3 transition-all hover:-translate-y-0.5 ${
                    isSelectedHere
                      ? 'border-cyan-400 bg-cyan-500/12 shadow-lg shadow-cyan-500/10'
                      : 'border-slate-800 bg-slate-900/85 hover:border-slate-600'
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-2.5">
                      <TechIllustration
                        techId={tech.id}
                        category={tech.category}
                        className="h-12 w-12 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}>
                            {cat.shortName}
                          </span>
                          <div className="flex items-center gap-1">
                            {tech.isHighRiskLegacy && (
                              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">
                                เสี่ยงมลพิษสูง
                              </span>
                            )}
                            <span className="font-display text-[10px] text-slate-500">{tech.code}</span>
                          </div>
                        </div>
                        <h3 className="mt-1 truncate text-xs font-bold text-white">{tech.name}</h3>
                        {usedInOtherCauses > 0 && (
                          <span className="inline-block text-[10px] text-emerald-300">
                            ใช้ร่วมในด้านอื่นอีก {usedInOtherCauses} ด้าน
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-300">
                      {tech.description}
                    </p>

                    <div className="mt-2 space-y-1 text-[10px]">
                      <div className="truncate text-emerald-300">
                        + {tech.benefits[0]}
                      </div>
                      <div className="truncate text-rose-300">
                        − {tech.limitations[0]}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 border-t border-slate-800/80 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onInspectTech(tech)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      รายละเอียด
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleTech(currentCause.id, tech.id)}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                        isSelectedHere
                          ? 'bg-emerald-500 text-slate-950 hover:bg-rose-400'
                          : 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40 hover:bg-cyan-400 hover:text-slate-950'
                      }`}
                    >
                      {isSelectedHere ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          เลือกแล้ว
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          เลือก
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rationale Input & Bottom Step Controls */}
      <div className="space-y-2.5 border-t border-slate-800 bg-slate-950/95 p-3.5">
        <div>
          <label
            htmlFor="cause-rationale"
            className="flex items-center justify-between text-[11px] font-semibold text-cyan-200"
          >
            <span>เหตุผลในการเลือกเทคโนโลยี (ด้านที่ {currentCause.order})</span>
            <span className="text-[10px] font-normal text-slate-400">
              บันทึกอัตโนมัติ • ช่วยเพิ่มคะแนนการวิเคราะห์
            </span>
          </label>
          <textarea
            id="cause-rationale"
            rows={2}
            value={currentSelection?.rationale ?? ''}
            onChange={(e) => onUpdateRationale(currentCause.id, e.target.value)}
            placeholder="อธิบายสั้น ๆ ว่าทำไมกลุ่มจึงเลือกเทคโนโลยีเหล่านี้ และวางแผนรับมือข้อจำกัดอย่างไร..."
            className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={activeCauseIndex === 0}
            onClick={() => onChangeCauseIndex(activeCauseIndex - 1)}
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ด้านก่อนหน้า
          </button>

          {activeCauseIndex < CAUSES.length - 1 ? (
            <button
              type="button"
              onClick={() => onChangeCauseIndex(activeCauseIndex + 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-400"
            >
              ไปด้านที่ {activeCauseIndex + 2}: {CAUSES[activeCauseIndex + 1].shortTitle}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onProceedToConfirm}
              disabled={!allCausesSelected}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                allCausesSelected
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110'
                  : 'cursor-not-allowed bg-slate-800 text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {allCausesSelected
                ? 'ตรวจสอบและยืนยันการพัฒนาเมือง'
                : `เลือกให้ครบทั้ง 5 ด้านก่อน (${completedCausesCount}/5)`}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
