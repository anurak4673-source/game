import React from 'react';
import type { CitizenMood } from '../types/game';

interface CitizenReactionsPanelProps {
  satisfaction: number;
  mood: CitizenMood;
  moodLabel: string;
  compact?: boolean;
}

interface ResidentProfile {
  id: 'student' | 'worker' | 'farmer' | 'elder';
  name: string;
  role: string;
  skin: string;
  hair: string;
  shirt: string;
  quotes: Record<CitizenMood, string>;
}

const RESIDENTS: ResidentProfile[] = [
  {
    id: 'student',
    name: 'น้องพลอย',
    role: 'นักเรียน ม.4',
    skin: '#fde0c5',
    hair: '#1e293b',
    shirt: '#3b82f6',
    quotes: {
      crying: 'ฮืออ... เมืองระเบิด ควันพิษเต็มไปหมด ไปโรงเรียนไม่ได้เลย!',
      bored: 'ก็พออยู่ได้นะ แต่เมืองยังดูจืด ๆ และยังมีปัญหาค้างอยู่บ้าง',
      smile: 'โรงเรียนและการเดินทางสะดวกขึ้นเยอะเลยค่ะ ยิ้มได้เลย',
      overjoyed: 'ว้าว! เมืองน่าอยู่และสมดุลมาก เทคโนโลยีช่วยให้ชีวิตดีขึ้นจริง ๆ!',
    },
  },
  {
    id: 'worker',
    name: 'พี่ต้น',
    role: 'วัยทำงาน/วิศวกร',
    skin: '#f6d2b1',
    hair: '#334155',
    shirt: '#6366f1',
    quotes: {
      crying: 'แย่แล้ว! ระบบเมืองพัง ผลกระทบเชิงลบหนักจนทำงานไม่ได้!',
      bored: 'ชีวิตประจำวันยังติดขัดบ้าง รู้สึกเฉย ๆ ไม่ค่อยเห็นการเปลี่ยนแปลงนัก',
      smile: 'ระบบดิจิทัลและการเดินทางดีขึ้น ทำงานคล่องตัวขึ้นมากครับ',
      overjoyed: 'สุดยอดมาก! งานก้าวหน้า เศรษฐกิจดี เมืองมีชีวิตชีวาสุด ๆ!',
    },
  },
  {
    id: 'farmer',
    name: 'ป้าศรี',
    role: 'เกษตรกรชุมชน',
    skin: '#ecc19c',
    hair: '#475569',
    shirt: '#16a34a',
    quotes: {
      crying: 'น้ำเสียและขยะพิษทำลายพืชผักหมดแล้ว เสียใจจริง ๆ!',
      bored: 'รายได้พอทรงตัว แต่ยังต้องลุ้นเรื่องอากาศกับขยะอยู่เลย',
      smile: 'ผักผลไม้ขายดีขึ้น ชุมชนสะอาดน่าอยู่ขึ้นเยอะเลยจ้ะ',
      overjoyed: 'ดีใจที่สุด! อากาศบริสุทธิ์ เกษตรรุ่งเรือง ชุมชนมีความสุขมาก!',
    },
  },
  {
    id: 'elder',
    name: 'คุณตาสมชาย',
    role: 'ผู้สูงอายุ',
    skin: '#f0cbb0',
    hair: '#94a3b8',
    shirt: '#f59e0b',
    quotes: {
      crying: 'หายใจไม่ออกเลยลูก เมืองระเบิดน่ากลัวมาก ตาเป็นห่วงทุกคน',
      bored: 'อยู่บ้านไปวัน ๆ เฉย ๆ ยังเดินทางไปหาหมอไม่ค่อยสะดวกนัก',
      smile: 'ไปหาหมอง่ายขึ้น สวนสาธารณะก็ร่มรื่น ตาสบายใจขึ้นเยอะ',
      overjoyed: 'ฮ่า ๆ ดีใจเหลือเกิน! สุขภาพแข็งแรง หลาน ๆ ก็มีความสุขทั้งเมือง!',
    },
  },
];

const ResidentFaceSVG: React.FC<{
  resident: ResidentProfile;
  mood: CitizenMood;
  sizeClass?: string;
}> = ({ resident, mood, sizeClass = 'w-14 h-14' }) => {
  const bgFill =
    mood === 'crying'
      ? '#FEF2F2'
      : mood === 'bored'
        ? '#F8FAFC'
        : mood === 'smile'
          ? '#EFF6FF'
          : '#ECFDF5';

  const ringColor =
    mood === 'crying'
      ? '#DC2626'
      : mood === 'bored'
        ? '#94A3B8'
        : mood === 'smile'
          ? '#3B82F6'
          : '#16A34A';

  return (
    <svg viewBox="0 0 80 80" className={sizeClass} aria-label={`${resident.name} (${mood})`}>
      {/* Background circle */}
      <circle cx="40" cy="40" r="37" fill={bgFill} stroke={ringColor} strokeWidth="2.8" />

      {/* Overjoyed floating sparkles */}
      {mood === 'overjoyed' && (
        <g fill="#f59e0b">
          <path d="M13 18l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" />
          <path d="M67 16l1.5 3.2 3.2 1.5-3.2 1.5-1.5 3.2-1.5-3.2-3.2-1.5 3.2-1.5z" />
          <circle cx="66" cy="54" r="2.2" fill="#16a34a" />
          <circle cx="14" cy="52" r="2" fill="#3b82f6" />
        </g>
      )}

      {/* Bored sigh/ellipsis bubble */}
      {mood === 'bored' && (
        <g fill="#94a3b8" opacity="0.9">
          <circle cx="62" cy="18" r="2" />
          <circle cx="67" cy="18" r="2" />
          <circle cx="72" cy="18" r="2" />
        </g>
      )}

      {/* Shoulders / Shirt */}
      <path d="M16 74c3-13 12-18 24-18s21 5 24 18z" fill={resident.shirt} />

      {/* Back Hair for student / farmer */}
      {resident.id === 'student' && (
        <path d="M19 38c0-14 9-23 21-23s21 9 21 23v12c0 4-3 6-6 6H25c-3 0-6-2-6-6V38z" fill={resident.hair} />
      )}
      {resident.id === 'farmer' && (
        <>
          <circle cx="40" cy="14" r="8.5" fill={resident.hair} />
          <path d="M21 37c0-13 8-21 19-21s19 8 19 21v7H21v-7z" fill={resident.hair} />
        </>
      )}

      {/* Neck & Ears */}
      <rect x="35" y="51" width="10" height="8" rx="3" fill={resident.skin} />
      <circle cx="22" cy="40" r="4.2" fill={resident.skin} />
      <circle cx="58" cy="40" r="4.2" fill={resident.skin} />

      {/* Head */}
      <ellipse cx="40" cy="39" rx="18" ry="19.5" fill={resident.skin} />

      {/* Front Hair by character */}
      {resident.id === 'student' && (
        <>
          <path d="M22 35c2-11 9-17 18-17s16 6 18 17c-5-4-11-6-18-6s-13 2-18 6z" fill={resident.hair} />
          <rect x="49" y="24" width="6" height="2.6" rx="1.2" fill="#f472b6" transform="rotate(18 52 25)" />
        </>
      )}
      {resident.id === 'worker' && (
        <path d="M22 36c0-13 8-20 18-20s18 7 18 20c-4-7-10-10-18-10-7 0-13 3-18 10z" fill={resident.hair} />
      )}
      {resident.id === 'farmer' && (
        <path d="M22 36c2-10 9-16 18-16s16 6 18 16c-6-5-12-7-18-7s-12 2-18 7z" fill={resident.hair} />
      )}
      {resident.id === 'elder' && (
        <>
          <path d="M22 36c1-9 7-15 18-15s17 6 18 15c-5-5-11-7-18-7s-13 2-18 7z" fill={resident.hair} />
          <path
            d="M33 47c2.5-2 5-2 7 0 2-2 4.5-2 7 0"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Glasses for worker & elder */}
      {(resident.id === 'worker' || resident.id === 'elder') && (
        <g fill="none" stroke="#334155" strokeWidth="1.6" opacity="0.85">
          <circle cx="33" cy="39" r="5.3" />
          <circle cx="47" cy="39" r="5.3" />
          <path d="M38.3 39h3.4" />
        </g>
      )}

      {/* ==================== FACIAL EXPRESSIONS BY 4 MOOD TIERS ==================== */}

      {/* TIER 1 (0-40): CRYING */}
      {mood === 'crying' && (
        <g>
          <path d="M27 33l8-3" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M53 33l-8-3" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M28 38l6 2-6 2" fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M52 38l-6 2 6 2" fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 42v12" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" opacity="0.95" />
          <path d="M50 42v12" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" opacity="0.95" />
          <circle cx="30" cy="56" r="2.2" fill="#0ea5e9" />
          <circle cx="50" cy="56" r="2.2" fill="#0ea5e9" />
          <path d="M33 52c2-4.5 12-4.5 14 0" fill="#be123c" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {/* TIER 2 (41-60): BORED / NEUTRAL */}
      {mood === 'bored' && (
        <g>
          <path d="M28 33h9" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M43 33h9" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="33" cy="39.5" rx="3.2" ry="2.2" fill="#ffffff" />
          <ellipse cx="47" cy="39.5" rx="3.2" ry="2.2" fill="#ffffff" />
          <circle cx="33.8" cy="40" r="1.5" fill="#1e293b" />
          <circle cx="47.8" cy="40" r="1.5" fill="#1e293b" />
          <path d="M29 38.2h8M43 38.2h8" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34 50.5h12" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}

      {/* TIER 3 (61-80): SLIGHT SMILE */}
      {mood === 'smile' && (
        <g>
          <path d="M28 33c2-1.5 6-1.5 8 0" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 33c2-1.5 6-1.5 8 0" fill="none" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <circle cx="33" cy="39" r="2.7" fill="#1e293b" />
          <circle cx="47" cy="39" r="2.7" fill="#1e293b" />
          <circle cx="34" cy="38" r="0.9" fill="#ffffff" />
          <circle cx="48" cy="38" r="0.9" fill="#ffffff" />
          <ellipse cx="27" cy="44" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.35" />
          <ellipse cx="53" cy="44" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.35" />
          <path d="M34.5 49c3 3 8 3 11 0" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}

      {/* TIER 4 (81-100): OVERJOYED */}
      {mood === 'overjoyed' && (
        <g>
          <path d="M28 31.5c2.5-2.2 6-2.2 8.5 0" fill="none" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M43.5 31.5c2.5-2.2 6-2.2 8.5 0" fill="none" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M28.5 40c2-4 7-4 9 0" fill="none" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42.5 40c2-4 7-4 9 0" fill="none" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="26.5" cy="44.5" rx="4" ry="2.2" fill="#fb7185" opacity="0.55" />
          <ellipse cx="53.5" cy="44.5" rx="4" ry="2.2" fill="#fb7185" opacity="0.55" />
          <path
            d="M31.5 47.5h17c0 6.2-4 9.2-8.5 9.2s-8.5-3-8.5-9.2z"
            fill="#e11d48"
            stroke="#1e293b"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M33 48.2h14v2.2H33z" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};

const TIER_LEGEND: { mood: CitizenMood; range: string; label: string; activeClass: string }[] = [
  { mood: 'crying', range: '0–40', label: 'ร้องไห้ (ระเบิด)', activeClass: 'border-red-300 bg-red-50 text-red-700' },
  { mood: 'bored', range: '41–60', label: 'เฉยๆ เบื่อหน่าย', activeClass: 'border-amber-300 bg-amber-50 text-amber-700' },
  { mood: 'smile', range: '61–80', label: 'ยิ้มเล็กน้อย', activeClass: 'border-blue-300 bg-blue-50 text-blue-700' },
  { mood: 'overjoyed', range: '81–100', label: 'ดีใจมากๆ', activeClass: 'border-green-300 bg-green-50 text-green-700' },
];

export const CitizenReactionsPanel: React.FC<CitizenReactionsPanelProps> = ({
  satisfaction,
  mood,
  moodLabel,
  compact = false,
}) => {
  const cardBorderClass =
    mood === 'crying'
      ? 'border-red-200 bg-white/95'
      : mood === 'bored'
        ? 'border-amber-200 bg-white/95'
        : mood === 'smile'
          ? 'border-blue-200 bg-white/95'
          : 'border-green-200 bg-white/95';

  const scoreColor =
    mood === 'crying'
      ? 'text-red-600'
      : mood === 'bored'
        ? 'text-amber-600'
        : mood === 'smile'
          ? 'text-blue-600'
          : 'text-green-600';

  const badgeBg =
    mood === 'crying'
      ? 'bg-red-50 border-red-200'
      : mood === 'bored'
        ? 'bg-amber-50 border-amber-200'
        : mood === 'smile'
          ? 'bg-blue-50 border-blue-200'
          : 'bg-green-50 border-green-200';

  if (compact) {
    return (
      <div
        className={`pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-2xl border p-3.5 shadow-lg backdrop-blur-md animate-slide-up ${cardBorderClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-800">สีหน้าผู้อยู่อาศัย (4 คน)</div>
            <div className={`text-[11px] font-bold ${scoreColor}`}>{moodLabel}</div>
          </div>
          <div className={`rounded-xl border px-2.5 py-1 text-right ${badgeBg}`}>
            <div className={`font-display text-lg font-extrabold leading-none ${scoreColor}`}>
              {satisfaction}
            </div>
            <div className="text-[9px] text-slate-500">/100</div>
          </div>
        </div>

        {/* 4 Residents Row */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {RESIDENTS.map((res) => (
            <div key={res.id} className="flex flex-col items-center text-center">
              <div
                className={
                  mood === 'overjoyed'
                    ? 'animate-bounce'
                    : mood === 'crying'
                      ? 'animate-pulse'
                      : ''
                }
              >
                <ResidentFaceSVG resident={res} mood={mood} sizeClass="h-14 w-14" />
              </div>
              <span className="mt-1 text-[10px] font-bold text-slate-800">{res.name}</span>
              <span className="text-[9px] text-slate-500">{res.role}</span>
            </div>
          ))}
        </div>

        {/* Representative Voice Quote */}
        <div className="mt-2.5 rounded-xl border border-slate-200 bg-[#F6F8FC] px-2.5 py-2 text-[11px] leading-relaxed text-slate-700">
          <strong className={scoreColor}>{RESIDENTS[0].name}:</strong> &ldquo;{RESIDENTS[0].quotes[mood]}&rdquo;
        </div>

        {/* Read-Only 4-Tier Score Legend */}
        <div className="mt-2.5 grid grid-cols-2 gap-1 text-[9px]">
          {TIER_LEGEND.map((tier) => (
            <div
              key={tier.mood}
              className={`rounded-lg border px-2 py-1 font-semibold ${
                tier.mood === mood
                  ? tier.activeClass
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              {tier.range}: {tier.label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Full Panel for Impact Analysis & Summary Dashboard
  return (
    <div className={`print-card rounded-2xl border p-5 shadow-sm ${cardBorderClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[11px] font-bold text-blue-700">
            เสียงสะท้อนและสีหน้าของผู้อยู่อาศัยในเมือง (4 ช่วงวัย)
          </span>
          <h3 className="mt-1.5 text-lg font-bold text-slate-800">
            ระดับคะแนนความพึงพอใจ: <span className={scoreColor}>{satisfaction}/100</span> — {moodLabel}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {TIER_LEGEND.map((tier) => (
            <span
              key={tier.mood}
              className={`rounded-full border px-2.5 py-1 font-semibold ${
                tier.mood === mood
                  ? tier.activeClass
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              {tier.range} {tier.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {RESIDENTS.map((res) => (
          <div
            key={res.id}
            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-[#F6F8FC] p-3.5 text-center"
          >
            <div
              className={
                mood === 'overjoyed'
                  ? 'animate-bounce'
                  : mood === 'crying'
                    ? 'animate-pulse'
                    : ''
              }
            >
              <ResidentFaceSVG resident={res} mood={mood} sizeClass="h-20 w-20" />
            </div>
            <div className="mt-2 text-sm font-bold text-slate-800">{res.name}</div>
            <div className="text-[11px] text-slate-500">{res.role}</div>
            <p className="mt-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-slate-600">
              &ldquo;{res.quotes[mood]}&rdquo;
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
