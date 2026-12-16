import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { CAUSES } from '../data/causes';
import { CATEGORY_MAP, TECH_CATEGORIES } from '../data/categories';
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
import { TECHNOLOGIES, TECH_MAP } from '../data/technologies';
import type {
  CauseId,
  CauseSelection,
  MissionAnalysisState,
  TechCategoryId,
  Technology,
} from '../types/game';
import { TechIllustration } from './TechIllustration';

interface TechSelectionWorkspaceProps {
  activeCauseIndex: number;
  selections: Record<CauseId, CauseSelection>;
  analyses: Record<CauseId, MissionAnalysisState>;
  uniqueSelectedTechIds: string[];
  onChangeCauseIndex: (idx: number) => void;
  onToggleTech: (causeId: CauseId, techId: string) => void;
  onUpdateRationale: (causeId: CauseId, rationale: string) => void;
  onInspectTech: (tech: Technology) => void;
  onProceedToConfirm: () => void;
}

/**
 * STEP 4: SELECT — เลือกเทคโนโลยีตอบสนองต่อความเปลี่ยนแปลง
 * Light Theme Minimalist Sidebar: ไม่บังพื้นที่เมือง 3D บนหน้าจอ 1366x768
 * เปิดกว้างให้เลือกได้หลายรายการและหลายแนวทางโดยไม่บังคับคำตอบเดียว
 */
export const TechSelectionWorkspace: React.FC<TechSelectionWorkspaceProps> = ({
  activeCauseIndex,
  selections,
  analyses,
  uniqueSelectedTechIds,
  onChangeCauseIndex,
  onToggleTech,
  onUpdateRationale,
  onInspectTech,
  onProceedToConfirm,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TechCategoryId | 'all'>('all');

  const currentCause = CAUSES[activeCauseIndex] ?? CAUSES[0];
  const currentMission = DISCOVERY_MISSIONS[activeCauseIndex] ?? DISCOVERY_MISSIONS[0];
  const currentSelection = selections[currentCause.id];
  const currentAnalysis = analyses[currentCause.id];
  const selectedInCause = new Set(currentSelection?.techIds ?? []);

  const completedCausesCount = CAUSES.filter(
    (c) => (selections[c.id]?.techIds.length ?? 0) > 0,
  ).length;
  const allCausesSelected = completedCausesCount === CAUSES.length;

  const filteredTechs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TECHNOLOGIES.filter((t) => {
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (q) {
        const hay = `${t.name} ${t.englishName} ${t.code} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  const studentPickedFactorTitle = currentAnalysis?.primaryFactor
    ? CAUSES.find((c) => c.id === currentAnalysis.primaryFactor)?.shortTitle
    : currentCause.shortTitle;

  return (
    <aside className="flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-lg lg:w-[450px] xl:w-[495px]">
      {/* Top 5-Mission Switcher */}
      <div className="border-b border-slate-200 bg-[#F6F8FC] px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">
            ขั้นที่ 4: เลือกเทคโนโลยี ({completedCausesCount}/5 ภารกิจ)
          </span>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
            ติดตั้งในเมือง {uniqueSelectedTechIds.length} รายการ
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
                className={`flex flex-col items-center rounded-xl border px-1 py-1.5 text-center transition ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : count > 0
                      ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-0.5 text-[11px] font-bold">
                  <span>ภารกิจ {c.order}</span>
                  {count > 0 && !isActive && <CheckCircle2 className="h-3 w-3 text-green-600" />}
                </div>
                <span className="text-[10px] opacity-85">
                  {count > 0 ? `${count} ชิ้น` : 'ยังไม่เลือก'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Concise Mission Context Header */}
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-800">
            {currentMission.mysteryTitle.replace(/^จุดสำรวจที่ \d+:\s*/, '')}
          </h2>
          <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
            {studentPickedFactorTitle}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          เลือกได้หลายเทคโนโลยีตามเหตุผลของกลุ่ม — กด &ldquo;รายละเอียด&rdquo; เพื่อดูประโยชน์ ข้อจำกัด และผลกระทบ 3 ด้าน
        </p>

        {currentSelection && currentSelection.techIds.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {currentSelection.techIds.map((id) => {
              const t = TECH_MAP[id];
              if (!t) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onToggleTech(currentCause.id, id)}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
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
      <div className="space-y-2 border-b border-slate-200 bg-[#F6F8FC] px-4 py-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาเทคโนโลยี เช่น รถยนต์ไฟฟ้า, โซลาร์เซลล์, ธุรกรรมออนไลน์..."
            className="w-full rounded-xl border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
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
                  ? cat.badgeClass
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Minimalist Technology Cards List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#F6F8FC] p-3.5">
        {filteredTechs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
            ไม่พบเทคโนโลยีที่ตรงกับคำค้นหา
          </div>
        ) : (
          filteredTechs.map((tech) => {
            const isSelectedHere = selectedInCause.has(tech.id);
            const usedElsewhere = CAUSES.filter(
              (c) => c.id !== currentCause.id && selections[c.id]?.techIds.includes(tech.id),
            ).length;
            const cat = CATEGORY_MAP[tech.category];

            return (
              <div
                key={tech.id}
                className={`rounded-2xl border bg-white p-3 transition hover:shadow-md ${
                  isSelectedHere
                    ? 'border-blue-500 ring-2 ring-blue-500/15'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <TechIllustration
                    techId={tech.id}
                    category={tech.category}
                    className="h-12 w-12 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}>
                          {cat.shortName}
                        </span>
                        {tech.isHighRiskLegacy && (
                          <span className="rounded-md border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                            มลพิษสูง
                          </span>
                        )}
                      </div>
                      <span className="font-display text-[10px] text-slate-400">{tech.code}</span>
                    </div>
                    <h3 className="mt-1 text-xs font-bold text-slate-800">{tech.name}</h3>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                      {tech.description}
                    </p>
                    {usedElsewhere > 0 && (
                      <span className="mt-1 inline-block text-[10px] font-medium text-green-700">
                        • ใช้ร่วมในภารกิจอื่นอีก {usedElsewhere} ภารกิจ
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => onInspectTech(tech)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    ดูเพิ่มเติม
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTech(currentCause.id, tech.id)}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                      isSelectedHere
                        ? 'bg-green-600 text-white hover:bg-red-600'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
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
                        เลือกเทคโนโลยีนี้
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Rationale Input & Bottom Step Navigation */}
      <div className="space-y-2.5 border-t border-slate-200 bg-white p-3.5">
        <div>
          <label
            htmlFor="cause-rationale"
            className="flex items-center justify-between text-[11px] font-bold text-slate-700"
          >
            <span>เหตุผลที่เลือกเทคโนโลยีในภารกิจที่ {currentCause.order}</span>
            <span className="text-[10px] font-normal text-slate-400">บันทึกอัตโนมัติ</span>
          </label>
          <textarea
            id="cause-rationale"
            rows={2}
            value={currentSelection?.rationale ?? ''}
            onChange={(e) => onUpdateRationale(currentCause.id, e.target.value)}
            placeholder="อธิบายว่าเทคโนโลยีที่เลือกตอบสนองความเปลี่ยนแปลงนี้อย่างไร และรับมือข้อจำกัดอย่างไร..."
            className="mt-1 w-full resize-none rounded-xl border border-slate-300 bg-[#F6F8FC] px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={activeCauseIndex === 0}
            onClick={() => onChangeCauseIndex(activeCauseIndex - 1)}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ก่อนหน้า
          </button>

          {activeCauseIndex < CAUSES.length - 1 ? (
            <button
              type="button"
              onClick={() => onChangeCauseIndex(activeCauseIndex + 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              ไปภารกิจที่ {activeCauseIndex + 2}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onProceedToConfirm}
              disabled={!allCausesSelected}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                allCausesSelected
                  ? 'bg-green-600 text-white shadow-sm hover:bg-green-700'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {allCausesSelected
                ? 'ตรวจสอบและยืนยันจำลองเมือง'
                : `เลือกให้ครบ 5 ภารกิจ (${completedCausesCount}/5)`}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
