import { CAUSES } from '../data/causes';
import { SYNERGY_RULES } from '../data/synergies';
import { TECH_MAP } from '../data/technologies';
import type {
  AttributedImpact,
  CauseId,
  CauseScoreItem,
  CauseSelection,
  CitizenMood,
  CityMetrics,
  CityOutcome,
  HolisticImpactSummary,
  HolisticSystemLink,
  ScoreBreakdown,
  SimulationResult,
  SynergyRule,
  Technology,
} from '../types/game';

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(val)));

export function getUniqueSelectedTechIds(
  selections: Record<CauseId, CauseSelection>,
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const cause of CAUSES) {
    const sel = selections[cause.id];
    if (!sel) continue;
    for (const id of sel.techIds) {
      if (TECH_MAP[id] && !seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
  }
  return ordered;
}

function evaluateSynergyRules(selectedSet: Set<string>): {
  synergies: SynergyRule[];
  conflicts: SynergyRule[];
} {
  const synergies: SynergyRule[] = [];
  const conflicts: SynergyRule[] = [];

  for (const rule of SYNERGY_RULES) {
    const allRequiredPresent = rule.requiredTechs.every((id) =>
      selectedSet.has(id),
    );
    if (!allRequiredPresent) continue;

    if (rule.excludedTechs && rule.excludedTechs.length > 0) {
      const hasMitigation = rule.excludedTechs.some((id) =>
        selectedSet.has(id),
      );
      if (hasMitigation) continue;
    }

    if (rule.type === 'synergy') {
      synergies.push(rule);
    } else {
      conflicts.push(rule);
    }
  }

  return { synergies, conflicts };
}

function buildAttributedImpacts(
  techs: Technology[],
  dimension: 'society' | 'economy' | 'environment',
  polarity: 'positive' | 'negative',
): AttributedImpact[] {
  const map = new Map<string, AttributedImpact>();

  for (const tech of techs) {
    const list = tech.impacts[dimension][polarity];
    const weight =
      dimension === 'society'
        ? polarity === 'positive'
          ? tech.impactVector.societyPos
          : tech.impactVector.societyNeg
        : dimension === 'economy'
          ? polarity === 'positive'
            ? tech.impactVector.economyPos
            : tech.impactVector.economyNeg
          : polarity === 'positive'
            ? tech.impactVector.environmentPos
            : tech.impactVector.environmentNeg;

    for (const text of list) {
      const existing = map.get(text);
      if (existing) {
        if (!existing.techIds.includes(tech.id)) {
          existing.techIds.push(tech.id);
          existing.techNames.push(tech.name);
          existing.weight += weight;
        }
      } else {
        map.set(text, {
          text,
          techIds: [tech.id],
          techNames: [tech.name],
          weight,
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.weight - a.weight);
}

/**
 * คำนวณผลลัพธ์การจำลองเมืองแบบกำหนดค่าตายตัว (Deterministic)
 * - ตัดสินชะตากรรมเมือง: หากผลกระทบเชิงลบรวม > ผลกระทบเชิงบวกรวม => 'explosion' (เมืองระเบิด)
 *   หากผลกระทบเชิงบวกรวม >= ผลกระทบเชิงลบรวม => 'joyful' (เมืองสนุกสนาน น่าสนใจ)
 * - สร้างบทสรุปผลกระทบแบบองค์รวม (Holistic System Summary) ตามเป้าหมายการเรียนรู้จาก พอยต์.pptx
 */
export function runCitySimulation(
  selections: Record<CauseId, CauseSelection>,
): SimulationResult {
  const selectedTechIds = getUniqueSelectedTechIds(selections);
  const selectedSet = new Set(selectedTechIds);
  const techs = selectedTechIds.map((id) => TECH_MAP[id]).filter(Boolean);

  const { synergies, conflicts } = evaluateSynergyRules(selectedSet);

  let socPosRaw = 0;
  let socNegRaw = 0;
  let ecoPosRaw = 0;
  let ecoNegRaw = 0;
  let envPosRaw = 0;
  let envNegRaw = 0;
  let totalTechLevel = 0;
  let totalInvestment = 0;
  let totalMaintenance = 0;
  let netEnergyBalance = 0;
  let legacyRiskCount = 0;

  for (const t of techs) {
    socPosRaw += t.impactVector.societyPos;
    socNegRaw += t.impactVector.societyNeg;
    ecoPosRaw += t.impactVector.economyPos;
    ecoNegRaw += t.impactVector.economyNeg;
    envPosRaw += t.impactVector.environmentPos;
    envNegRaw += t.impactVector.environmentNeg;
    totalTechLevel += t.impactVector.techLevel;
    totalInvestment += t.investmentCost;
    totalMaintenance += t.maintenanceCost;
    netEnergyBalance += t.energyBalance;
    if (t.isHighRiskLegacy) legacyRiskCount += 1;
  }

  // Apply deterministic synergy & conflict adjustments
  for (const rule of [...synergies, ...conflicts]) {
    if (rule.dimension === 'society') {
      socPosRaw += rule.deltaPositive;
      socNegRaw += rule.deltaNegative;
    } else if (rule.dimension === 'economy') {
      ecoPosRaw += rule.deltaPositive;
      ecoNegRaw += rule.deltaNegative;
    } else {
      envPosRaw += rule.deltaPositive;
      envNegRaw += rule.deltaNegative;
    }
  }

  // High-risk legacy technologies compound systemic environmental & health crisis
  if (legacyRiskCount >= 2) {
    envNegRaw += legacyRiskCount * 10;
    socNegRaw += legacyRiskCount * 6;
    ecoNegRaw += legacyRiskCount * 5;
  }

  // Over-investment & complexity penalty (> 15 technologies chosen simultaneously)
  const excessTechCount = Math.max(0, techs.length - 15);
  const overInvestmentPenalty = excessTechCount * 2.5;
  if (excessTechCount > 0) {
    ecoNegRaw += excessTechCount * 3.8;
    envNegRaw += excessTechCount * 2.8;
    socNegRaw += excessTechCount * 2.0;
  }

  // Energy deficit penalty if city consumes far more power than clean energy produces
  if (netEnergyBalance < -8) {
    envNegRaw += Math.abs(netEnergyBalance + 8) * 2.2;
  } else if (netEnergyBalance >= 2) {
    envPosRaw += 5;
  }

  // Normalize positive & negative dimension indices (0..100) using symmetric saturating scale
  // Symmetric scale (54) makes positiveScore vs negativeScore directly comparable!
  const normalizeIndex = (raw: number, scale = 54) => {
    if (raw <= 0) return 0;
    return clamp((1 - Math.exp(-raw / scale)) * 100, 0, 100);
  };

  const socPos = normalizeIndex(socPosRaw, 54);
  const socNeg = normalizeIndex(socNegRaw, 54);
  const ecoPos = normalizeIndex(ecoPosRaw, 54);
  const ecoNeg = normalizeIndex(ecoNegRaw, 54);
  const envPos = normalizeIndex(envPosRaw, 54);
  const envNeg = normalizeIndex(envNegRaw, 54);

  const totalPositiveScore = clamp((socPos + ecoPos + envPos) / 3, 0, 100);
  const totalNegativeScore = clamp((socNeg + ecoNeg + envNeg) / 3, 0, 100);
  const netBalanceDelta = totalPositiveScore - totalNegativeScore;

  // Net dimension health scores (baseline starts around 42 before upgrades)
  const computeNet = (pos: number, neg: number) =>
    clamp(46 + pos * 0.65 - neg * 0.62, 5, 98);

  const societyNet = techs.length === 0 ? 38 : computeNet(socPos, socNeg);
  const economyNet = techs.length === 0 ? 36 : computeNet(ecoPos, ecoNeg);
  const environmentNet = techs.length === 0 ? 30 : computeNet(envPos, envNeg);

  const negativeExceedsPositive = techs.length > 0 && totalNegativeScore > totalPositiveScore;

  const techDevelopment =
    techs.length === 0
      ? 18
      : clamp(18 + (1 - Math.exp(-totalTechLevel / 65)) * 80, 18, 99);

  const cityMetrics: CityMetrics = {
    qualityOfLife: societyNet,
    economicStability: economyNet,
    environmentalSustainability: environmentNet,
    techDevelopment,
  };

  // Build attributed impact lists
  const socPosItems = buildAttributedImpacts(techs, 'society', 'positive');
  const socNegItems = buildAttributedImpacts(techs, 'society', 'negative');
  const ecoPosItems = buildAttributedImpacts(techs, 'economy', 'positive');
  const ecoNegItems = buildAttributedImpacts(techs, 'economy', 'negative');
  const envPosItems = buildAttributedImpacts(techs, 'environment', 'positive');
  const envNegItems = buildAttributedImpacts(techs, 'environment', 'negative');

  if (excessTechCount > 0) {
    ecoNegItems.unshift({
      text: `ภาระงบลงทุนและค่าบำรุงรักษาสูงเกินกำลังจากการเลือกเทคโนโลยีพร้อมกันถึง ${techs.length} รายการ`,
      techIds: selectedTechIds.slice(0, 4),
      techNames: ['ภาพรวมการลงทุนเกินพอดี'],
      weight: 25,
    });
    envNegItems.unshift({
      text: 'ขยะอันตราย ขยะอิเล็กทรอนิกส์ และการใช้พลังงานรวมของเมืองพุ่งสูงจากการติดตั้งระบบมากเกินไป',
      techIds: selectedTechIds.slice(0, 4),
      techNames: ['ผลกระทบรวมจากการใช้เทคโนโลยีจำนวนมาก'],
      weight: 22,
    });
  }

  const impacts: SimulationResult['impacts'] = {
    society: {
      dimension: 'society',
      title: 'ด้านมนุษย์และสังคม',
      positiveScore: socPos,
      negativeScore: socNeg,
      netScore: societyNet,
      positiveItems: socPosItems,
      negativeItems: socNegItems,
      summary:
        societyNet >= 72
          ? 'ประชาชนมีคุณภาพชีวิตดีขึ้น สังคมเชื่อมโยงและเข้าถึงบริการได้สะดวก โดยควบคุมความเสี่ยงภัยออนไลน์และสุขภาพได้ดี'
          : societyNet >= 52
            ? 'อำนวยความสะดวกได้หลายด้าน แต่ยังต้องเฝ้าระวังปัญหาการว่างงาน อาการตาพร่ามัวจากหน้าจอ และการโจรกรรมออนไลน์'
            : 'สังคมได้รับผลกระทบเชิงลบรุนแรง ทั้งปัญหาสุขภาพจากมลพิษ การว่างงานจากระบบอัตโนมัติ และความเหลื่อมล้ำ',
    },
    economy: {
      dimension: 'economy',
      title: 'ด้านเศรษฐกิจ',
      positiveScore: ecoPos,
      negativeScore: ecoNeg,
      netScore: economyNet,
      positiveItems: ecoPosItems,
      negativeItems: ecoNegItems,
      summary:
        economyNet >= 72
          ? 'เศรษฐกิจพัฒนาอย่างก้าวกระโดด สร้างอาชีพใหม่ ลดต้นทุนระยะยาว และคุ้มค่าต่อการลงทุนของเมือง'
          : economyNet >= 52
            ? 'ภาคการผลิตและบริการเติบโตขึ้น แต่มีภาระต้นทุนบำรุงรักษาหรือความเสี่ยงที่แรงงานดั้งเดิมถูกแทนที่'
            : 'เศรษฐกิจเสียสมดุลจากต้นทุนความเสียหายด้านสิ่งแวดล้อม ค่าบำรุงรักษา หรือปัญหาการว่างงานสะสม',
    },
    environment: {
      dimension: 'environment',
      title: 'ด้านสิ่งแวดล้อม',
      positiveScore: envPos,
      negativeScore: envNeg,
      netScore: environmentNet,
      positiveItems: envPosItems,
      negativeItems: envNegItems,
      summary:
        environmentNet >= 72
          ? 'เปลี่ยนผ่านสู่พลังงานธรรมชาติและเทคโนโลยีที่เป็นมิตรต่อสิ่งแวดล้อม ลดมลภาวะและขยะอันตรายได้อย่างยั่งยืน'
          : environmentNet >= 52
            ? 'สิ่งแวดล้อมเริ่มดีขึ้นบางส่วน แต่ยังต้องจัดการขยะอิเล็กทรอนิกส์ พลาสติก และพลังงานที่ใช้ในระบบดิจิทัล'
            : 'สิ่งแวดล้อมวิกฤตจากไอเสีย ควันพิษ ขยะอันตรายปนเปื้อนสารเคมี และการใช้พลังงานฟอสซิลเกินขีดจำกัด',
    },
  };

  // ==================== HOLISTIC SYSTEM SUMMARY ====================
  const systemLinks: HolisticSystemLink[] = [];

  if (selectedSet.has('solar-energy') || selectedSet.has('wind-energy') || selectedSet.has('ev-car')) {
    systemLinks.push({
      title: 'ห่วงโซ่พลังงานสะอาด → สุขภาพ → เศรษฐกิจ',
      chain:
        'เปลี่ยนมาใช้พลังงานจากธรรมชาติ (โซลาร์เซลล์/ลม/EV) → ลดมลภาวะทางอากาศ → ประชาชนสุขภาพแข็งแรงขึ้น → ลดค่าใช้จ่ายการรักษาพยาบาลและเพิ่มศักยภาพเศรษฐกิจเมือง',
      polarity: 'positive',
    });
  }
  if (selectedSet.has('biodegradable-packaging') || selectedSet.has('smart-recycling') || selectedSet.has('wastewater-treatment')) {
    systemLinks.push({
      title: 'ห่วงโซ่ลดขยะและฟื้นฟูนิเวศ → คุณภาพชีวิตชุมชน',
      chain:
        'ใช้บรรจุภัณฑ์ย่อยสลายได้/รีไซเคิล/บำบัดน้ำเสีย → ลดขยะพลาสติกและสารเคมีตกค้าง → แม่น้ำและชุมชนสะอาดน่าอยู่ → ส่งเสริมวัฒนธรรมรักษ์โลกและการท่องเที่ยวชุมชน',
      polarity: 'positive',
    });
  }
  if (selectedSet.has('industrial-robot') || selectedSet.has('factory-ai') || selectedSet.has('automated-machinery')) {
    const hasReskill = selectedSet.has('online-learning');
    systemLinks.push({
      title: 'ห่วงโซ่ระบบอัตโนมัติในโรงงาน ↔ แรงงานและเศรษฐกิจ',
      chain: hasReskill
        ? 'เครื่องจักรและ AI ทำงานเสี่ยงอันตรายแทนมนุษย์ + มีระบบเรียนรู้ออนไลน์พัฒนาทักษะ → เศรษฐกิจเติบโตแบบก้าวกระโดดโดยไม่ทิ้งแรงงานไว้ข้างหลัง'
        : 'หุ่นยนต์และ AI แทนที่แรงงานมนุษย์โดยไม่มีระบบพัฒนาทักษะรองรับ → เพิ่มผลิตภาพระยะสั้นแต่เกิดปัญหาคนตกงานและความตึงเครียดทางสังคม',
      polarity: hasReskill ? 'positive' : 'negative',
    });
  }
  if (selectedSet.has('online-finance-booking') || selectedSet.has('network-5g') || selectedSet.has('online-learning')) {
    systemLinks.push({
      title: 'ห่วงโซ่สังคมดิจิทัล ↔ ความสะดวกและความเสี่ยงไซเบอร์-สุขภาพ',
      chain:
        'อินเทอร์เน็ตและบริการออนไลน์ทำให้การสื่อสาร การศึกษา และธุรกรรมรวดเร็วขึ้น → แต่ต้องสร้างภูมิคุ้มกันด้านโจรกรรมออนไลน์ (แชต/อีเมลหลอกลวง) และป้องกันอาการตาพร่ามัวจากการจ้องจอนาน',
      polarity: 'mixed',
    });
  }
  if (legacyRiskCount > 0) {
    systemLinks.push({
      title: 'ห่วงโซ่วิกฤตเทคโนโลยีดั้งเดิมก่อมลพิษ → เมืองล่มสลาย',
      chain:
        'เลือกใช้เทคโนโลยีเชื้อเพลิงฟอสซิล/รถสันดาป/พลาสติกสารเคมี → ไอเสียและขยะอันตรายปนเปื้อนสารเคมีพุ่งสูง → ทำลายสุขภาพประชาชนและระบบนิเวศ → กดทับเศรษฐกิจจนเมืองเข้าสู่ภาวะวิกฤต',
      polarity: 'negative',
    });
  }
  if (systemLinks.length === 0) {
    systemLinks.push({
      title: 'ความเชื่อมโยงเชิงระบบ 3 มิติ (สังคม – เศรษฐกิจ – สิ่งแวดล้อม)',
      chain:
        'การเลือกเทคโนโลยีในทุกด้านส่งผลเชื่อมโยงถึงกันทั้งคุณภาพชีวิตของมนุษย์ ความคุ้มค่าทางเศรษฐกิจ และขีดความสามารถรองรับของสิ่งแวดล้อม',
      polarity: negativeExceedsPositive ? 'negative' : 'positive',
    });
  }

  const holisticSummary: HolisticImpactSummary = {
    outcome: negativeExceedsPositive ? 'explosion' : 'joyful',
    citizenSatisfaction: 0,
    citizenMood: 'bored',
    citizenMoodLabel: '',
    totalPositiveScore,
    totalNegativeScore,
    netBalanceDelta,
    headline: '',
    narrative: '',
    systemLinks,
    learningTakeaways: [
      'เทคโนโลยีถูกพัฒนาขึ้นจากความรู้ ประสบการณ์ และความคิดสร้างสรรค์ เพื่อแก้ปัญหาและตอบสนอง 5 สาเหตุหลักของสังคม',
      'ไม่มีเทคโนโลยีใดที่มีแต่ประโยชน์เพียงด้านเดียว ทุกเทคโนโลยีล้วนมีทั้ง “ประโยชน์” และ “ผลกระทบเชิงลบ” ที่เชื่อมโยงกันทั้งสังคม เศรษฐกิจ และสิ่งแวดล้อม',
      'การตัดสินใจเลือกใช้เทคโนโลยีอย่างรู้เท่าทัน (ลดมลพิษ ลดขยะอันตราย ป้องกันภัยออนไลน์ และพัฒนาทักษะคนควบคู่หุ่นยนต์) คือหัวใจของเมืองที่ยั่งยืน',
    ],
  };

  // ==================== SCORING RUBRIC (100 POINTS) ====================
  const causeScores: CauseScoreItem[] = CAUSES.map((cause) => {
    const sel = selections[cause.id];
    const pickedIds = sel?.techIds ?? [];
    if (pickedIds.length === 0) {
      return {
        causeId: cause.id,
        title: cause.shortTitle,
        score: 0,
        maxScore: 20,
        selectedCount: 0,
        matchedCount: 0,
        feedback: 'ยังไม่ได้เลือกเทคโนโลยีสำหรับสาเหตุนี้',
      };
    }

    const pickedTechs = pickedIds.map((id) => TECH_MAP[id]).filter(Boolean);
    const relevances = pickedTechs.map((t) => t.causeRelevance[cause.id] ?? 0);
    const strongMatches = relevances.filter((r) => r >= 2).length;
    const primaryMatches = relevances.filter((r) => r === 3).length;
    const weakMatches = relevances.filter((r) => r === 0).length;

    const avgRel =
      relevances.reduce((sum, r) => sum + r, 0) / Math.max(1, relevances.length);

    let causePct = (avgRel / 3) * 75;
    if (primaryMatches >= 1) causePct += 15;
    if (strongMatches >= 2) causePct += 10;
    if (pickedTechs.length > 6) {
      causePct -= (pickedTechs.length - 6) * 5;
    }
    if (weakMatches > 0) {
      causePct -= weakMatches * 10;
    }

    const score20 = clamp((clamp(causePct, 0, 100) / 100) * 20, 0, 20);
    const feedback =
      score20 >= 16
        ? 'เลือกเทคโนโลยีได้ตรงโจทย์และสอดคล้องกับสาเหตุอย่างยอดเยี่ยม'
        : score20 >= 11
          ? 'เทคโนโลยีที่เลือกแก้ปัญหาได้บางส่วน สามารถเลือกให้ตรงจุดและลดความเสี่ยงลงได้'
          : 'เทคโนโลยีบางรายการไม่สอดคล้องกับสาเหตุนี้หรือสร้างผลกระทบเชิงลบสูงเกินไป';

    return {
      causeId: cause.id,
      title: cause.shortTitle,
      score: score20,
      maxScore: 20,
      selectedCount: pickedTechs.length,
      matchedCount: strongMatches,
      feedback,
    };
  });

  const alignmentRaw100 = causeScores.reduce((sum, c) => sum + c.score, 0);
  const alignmentPts = clamp((alignmentRaw100 / 100) * 30, 0, 30);

  const uniqueCategories = new Set(techs.map((t) => t.category)).size;
  let diversityPts = Math.min(15, uniqueCategories * 2.4);
  if (techs.length < 5) diversityPts *= techs.length / 5;
  if (excessTechCount > 0) {
    diversityPts -= Math.min(8, excessTechCount * 1.1);
  }
  diversityPts = clamp(diversityPts, 0, 15);

  const avgCityHealth = (societyNet + economyNet + environmentNet) / 3;
  const synergyBonus = Math.min(6, synergies.length * 1.8);
  const conflictPenalty = Math.min(10, conflicts.length * 2.4 + legacyRiskCount * 2.2);
  const problemSolvingPts = clamp(
    (avgCityHealth / 100) * 18 + synergyBonus - conflictPenalty,
    0,
    20,
  );

  let rationaleScoreSum = 0;
  for (const cause of CAUSES) {
    const text = (selections[cause.id]?.rationale ?? '').trim();
    if (text.length >= 25) {
      rationaleScoreSum += 3;
    } else if (text.length >= 10) {
      rationaleScoreSum += 2;
    } else if (text.length > 0) {
      rationaleScoreSum += 1;
    }
  }
  const reflectionPts = clamp(rationaleScoreSum, 0, 15);

  const maxDim = Math.max(societyNet, economyNet, environmentNet);
  const minDim = Math.min(societyNet, economyNet, environmentNet);
  const spread = maxDim - minDim;
  const balanceQuality = Math.max(0, 1 - spread / 55);
  const costDiscipline =
    totalInvestment <= 48 && totalMaintenance <= 42
      ? 1
      : Math.max(0.45, 1 - Math.max(0, totalInvestment - 48) * 0.02);

  let balancePts = clamp(
    (avgCityHealth / 100) * 11 + balanceQuality * 6 + costDiscipline * 3 - Math.min(5, overInvestmentPenalty * 0.4),
    0,
    20,
  );
  if (negativeExceedsPositive) {
    balancePts = Math.min(balancePts, 6);
  }

  let totalScore = clamp(
    alignmentPts + diversityPts + problemSolvingPts + reflectionPts + balancePts,
    0,
    100,
  );

  // If overall negative impact > positive impact, cap totalScore into 0-40 so score, explosion & crying stay 100% aligned
  if (negativeExceedsPositive) {
    totalScore = Math.min(totalScore, 40);
  }

  // Resident satisfaction, facial mood & city explosion follow totalScore strictly:
  // 0-40  : เมืองระเบิด + ร้องไห้ (crying)
  // 41-60 : เฉยๆ เบื่อหน่าย (bored)
  // 61-80 : ยิ้มเล็กน้อย (smile)
  // 81-100: ดีใจมากๆ (overjoyed)
  const citizenSatisfaction = totalScore;
  const citizenMood: CitizenMood =
    totalScore <= 40
      ? 'crying'
      : totalScore <= 60
        ? 'bored'
        : totalScore <= 80
          ? 'smile'
          : 'overjoyed';

  const citizenMoodLabel =
    citizenMood === 'crying'
      ? 'ร้องไห้ • เมืองเกิดวิกฤตระเบิด'
      : citizenMood === 'bored'
        ? 'เฉยๆ เบื่อหน่าย • เมืองยังขาดความสมดุล'
        : citizenMood === 'smile'
          ? 'ยิ้มเล็กน้อย • เมืองน่าอยู่ขึ้นในระดับดี'
          : 'ดีใจมากๆ • เมืองแห่งอนาคตสนุกสนานและยั่งยืน!';

  const outcome: CityOutcome =
    techs.length > 0 && totalScore <= 40 ? 'explosion' : 'joyful';

  // Finalize holistic summary with exact score-aligned mood & outcome
  holisticSummary.outcome = outcome;
  holisticSummary.citizenSatisfaction = citizenSatisfaction;
  holisticSummary.citizenMood = citizenMood;
  holisticSummary.citizenMoodLabel = citizenMoodLabel;
  holisticSummary.headline =
    citizenMood === 'crying'
      ? 'วิกฤตเมืองล่มสลาย! ผู้อยู่อาศัยร้องไห้เพราะคะแนนต่ำและผลลบสูงกว่าผลบวก'
      : citizenMood === 'bored'
        ? 'เมืองพออยู่ได้แต่ผู้อยู่อาศัยยังเฉยๆ เบื่อหน่าย ควรปรับสมดุลเพิ่ม'
        : citizenMood === 'smile'
          ? 'เมืองน่าอยู่ขึ้น ผู้อยู่อาศัยยิ้มแย้มพอใจในระดับดี'
          : 'เมืองแห่งอนาคตเบ่งบาน สนุกสนาน ผู้อยู่อาศัยดีใจมากๆ!';
  holisticSummary.narrative =
    outcome === 'explosion'
      ? `เมื่อประมวลผลแบบองค์รวมได้คะแนน ${totalScore}/100 (ผลเชิงบวกรวม ${totalPositiveScore} vs ผลเชิงลบรวม ${totalNegativeScore}) เมืองเกิดวิกฤตล่มสลายและระเบิด ผู้อยู่อาศัยเสียใจและร้องไห้ กลุ่มควรลดเทคโนโลยีที่ก่อมลพิษ/ขยะอันตราย และเพิ่มเทคโนโลยีที่สมดุล`
      : `เมื่อประมวลผลแบบองค์รวมได้คะแนน ${totalScore}/100 (ผลเชิงบวกรวม ${totalPositiveScore} vs ผลเชิงลบรวม ${totalNegativeScore}) เมืองพัฒนาได้อย่างสมดุลและปลอดภัย ผู้อยู่อาศัยมีระดับความพึงพอใจอยู่ในเกณฑ์ "${citizenMoodLabel}"`;

  const { grade, gradeLabel } =
    outcome === 'explosion'
      ? { grade: 'D', gradeLabel: 'เมืองเกิดวิกฤตล่มสลาย ผลกระทบเชิงลบมากกว่าเชิงบวก' }
      : totalScore >= 85
        ? { grade: 'A+', gradeLabel: 'เมืองต้นแบบแห่งอนาคตที่สนุกสนาน ยั่งยืน และสมดุล' }
        : totalScore >= 75
          ? { grade: 'A', gradeLabel: 'เมืองอัจฉริยะที่พัฒนาอย่างรอบด้านและน่าอยู่' }
          : totalScore >= 65
            ? { grade: 'B+', gradeLabel: 'เมืองก้าวหน้า แต่อาจต้องเสริมความสมดุลบางด้าน' }
            : totalScore >= 55
              ? { grade: 'B', gradeLabel: 'เมืองกำลังเปลี่ยนผ่าน มีจุดที่ควรปรับปรุง' }
              : { grade: 'C', gradeLabel: 'เมืองอยู่ในระยะเริ่มต้น ควรทบทวนความสอดคล้องและผลกระทบ' };

  const strengths: string[] = [];
  const issuesToSolve: string[] = [];
  const recommendations: string[] = [];

  if (outcome === 'joyful') {
    strengths.push(
      `ภาพรวมองค์รวมเป็นผลดี (+${netBalanceDelta} คะแนนสุทธิ) เมืองมีชีวิตชีวาและประชาชนมีความสุข`,
    );
  }
  if (societyNet >= 70) {
    strengths.push('ยกระดับคุณภาพชีวิต การสื่อสาร การเข้าถึงแพทย์ และการเรียนรู้ของประชาชนได้ดีเยี่ยม');
  }
  if (economyNet >= 70) {
    strengths.push('ภาคเศรษฐกิจ การผลิต และบริการดิจิทัลเติบโตอย่างมีประสิทธิภาพและคุ้มค่า');
  }
  if (environmentNet >= 70) {
    strengths.push('ใช้พลังงานธรรมชาติและเทคโนโลยีที่เป็นมิตรต่อสิ่งแวดล้อม ลดมลภาวะและขยะอันตรายได้ชัดเจน');
  }
  if (synergies.length >= 2) {
    strengths.push(
      `วางแผนเชื่อมโยงเทคโนโลยีให้ส่งเสริมกันได้ดี (เกิดพลังร่วม ${synergies.length} คู่)`,
    );
  }
  if (strengths.length === 0) {
    strengths.push('กลุ่มได้ทดลองตัดสินใจเลือกเทคโนโลยีและสังเกตผลลัพธ์เชิงระบบที่เกิดขึ้นจริง');
  }

  if (outcome === 'explosion') {
    issuesToSolve.push(
      `ผลกระทบเชิงลบรวม (${totalNegativeScore}) สูงกว่าผลกระทบเชิงบวกรวม (${totalPositiveScore}) จนเมืองเกิดวิกฤตระเบิด`,
    );
  }
  if (legacyRiskCount > 0) {
    issuesToSolve.push(
      `มีการเลือกเทคโนโลยีดั้งเดิมความเสี่ยงสูง ${legacyRiskCount} รายการ ทำให้เกิดไอเสีย ควันพิษ และขยะสารเคมีสะสม`,
    );
  }
  for (const conf of conflicts) {
    issuesToSolve.push(`${conf.name}: ${conf.summary}`);
  }
  if (excessTechCount > 0) {
    issuesToSolve.push(
      `เลือกเทคโนโลยีมากถึง ${techs.length} รายการพร้อมกัน ส่งผลให้งบลงทุนและขยะอิเล็กทรอนิกส์เพิ่มสูง`,
    );
  }
  if (issuesToSolve.length === 0) {
    issuesToSolve.push('ควรเฝ้าระวังปัญหาสุขภาพจากการใช้หน้าจอ โจรกรรมออนไลน์ และขยะอิเล็กทรอนิกส์ในระยะยาวอย่างต่อเนื่อง');
  }

  if (legacyRiskCount > 0) {
    recommendations.push(
      'เปลี่ยนจากเทคโนโลยีเชื้อเพลิงฟอสซิล/พลาสติกเดิม มาใช้รถยนต์ไฟฟ้า (EV), เซลล์แสงอาทิตย์ และบรรจุภัณฑ์ย่อยสลายได้ตามธรรมชาติ',
    );
  }
  if (!selectedSet.has('online-learning') && (selectedSet.has('industrial-robot') || selectedSet.has('factory-ai'))) {
    recommendations.push(
      'เพิ่ม "ระบบการเรียนรู้ออนไลน์" เพื่อพัฒนาทักษะแรงงาน (Reskill) ลดปัญหาคนตกงานจากหุ่นยนต์และ AI',
    );
  }
  if (!selectedSet.has('smart-recycling') && !selectedSet.has('biodegradable-packaging')) {
    recommendations.push(
      'เพิ่ม "บรรจุภัณฑ์ย่อยสลายได้ตามธรรมชาติ" หรือ "ระบบรีไซเคิลอัจฉริยะ" เพื่อลดขยะพลาสติกและขยะอันตราย',
    );
  }
  if (reflectionPts < 10) {
    recommendations.push(
      'เขียนอธิบายเหตุผลในการเลือกเทคโนโลยีให้ครบทั้ง 5 ด้าน โดยระบุทั้งประโยชน์และแนวทางลดผลกระทบเชิงลบ',
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      'แผนพัฒนาเมืองสมดุลมาก! ลองทดลองปรับสัดส่วนเทคโนโลยีเพิ่มเติมเพื่อเปรียบเทียบว่าผลกระทบองค์รวมเปลี่ยนไปอย่างไร',
    );
  }

  const score: ScoreBreakdown = {
    totalScore,
    grade,
    gradeLabel,
    rubric: {
      alignment: alignmentPts,
      diversity: diversityPts,
      problemSolving: problemSolvingPts,
      reflection: reflectionPts,
      balance: balancePts,
    },
    causeScores,
    dimensionScores: {
      society: societyNet,
      economy: economyNet,
      environment: environmentNet,
    },
    strengths,
    issuesToSolve,
    recommendations,
  };

  return {
    selectedTechIds,
    outcome,
    cityMetrics,
    holisticSummary,
    impacts,
    synergiesTriggered: synergies,
    conflictsTriggered: conflicts,
    score,
    overInvestmentPenalty,
    generatedAt: Date.now(),
  };
}
