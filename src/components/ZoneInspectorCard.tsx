import React from 'react';
import { Building2, Sparkles, X } from 'lucide-react';
import { TECH_MAP } from '../data/technologies';
import { ZONE_MAP } from '../data/zones';
import type { CityZoneId, Technology } from '../types/game';
import { TechIllustration } from './TechIllustration';

interface ZoneInspectorCardProps {
  zoneId: CityZoneId | null;
  selectedTechIds: string[];
  onClose: () => void;
  onInspectTech: (tech: Technology) => void;
}

export const ZoneInspectorCard: React.FC<ZoneInspectorCardProps> = ({
  zoneId,
  selectedTechIds,
  onClose,
  onInspectTech,
}) => {
  if (!zoneId) return null;
  const zone = ZONE_MAP[zoneId];
  if (!zone) return null;

  const activeTechs = selectedTechIds
    .map((id) => TECH_MAP[id])
    .filter((t): t is Technology => Boolean(t) && t.cityVisual.zone === zoneId);

  return (
    <div className="pointer-events-auto absolute right-4 top-4 z-30 w-80 max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-xl backdrop-blur-xl animate-slide-up">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-[#F6F8FC] p-3.5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${zone.color}18`, border: `1px solid ${zone.color}55` }}
          >
            <Building2 className="h-4 w-4" style={{ color: zone.color }} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{zone.name}</h3>
            <p className="text-[11px] text-slate-500">{zone.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-72 space-y-3 overflow-y-auto p-3.5 text-xs">
        <p className="leading-relaxed text-slate-600">
          {activeTechs.length > 0 ? zone.upgradedDescription : zone.baseDescription}
        </p>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1 font-bold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              เทคโนโลยีที่ติดตั้งในโซนนี้
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
              {activeTechs.length} รายการ
            </span>
          </div>

          {activeTechs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-[#F6F8FC] p-3 text-center text-[11px] text-slate-500">
              ยังไม่มีการติดตั้งเทคโนโลยีใหม่ในโซนนี้
            </div>
          ) : (
            <div className="space-y-2">
              {activeTechs.map((tech) => (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => onInspectTech(tech)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F6F8FC] p-2 text-left transition hover:border-blue-400 hover:bg-blue-50"
                >
                  <TechIllustration
                    techId={tech.id}
                    category={tech.category}
                    className="h-10 w-10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-slate-800">{tech.name}</div>
                    <div className="truncate text-[10px] text-blue-600">
                      {tech.cityVisual.label}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
