import { CAUSES } from '../data/causes';
import { DISCOVERY_MISSIONS } from '../data/discoveryMissions';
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
  MissionAnalysisState,
  MissionDiscoveryState,
  ReflectionResponses,
  ScoreBreakdown,
  SimulationResult,
  SynergyRule,
  Technology,
} from '../types/game';

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(val)));

export interface SimulationLearningContext {
  observedHotspots?: CauseId[];
  discoveries?: Record<CauseId, MissionDiscoveryState>;
  analyses?: Record<CauseId, MissionAnalysisState>;
  reflections?: ReflectionResponses;
}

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
 * เครื่องคำนวณการจำลองเมืองและประเมินความเข้าใจแบบกำหนดค่าตายตัว (Deterministic)
 * - ประเมินผลตามหลักสูตร ม.4 ครบ 5 องค์ประกอบ (สังเกต 15, วิเคราะห์ปัจจัย 25, เหตุผล/หลักฐาน 20, ความเหมาะสมของเทคโนโลยี 20, สมดุลผลกระทบ 3 ด้าน 20)
 * - ไม่หักคะแนนเพียงเพราะเลือกเทคโนโลยีต่างจากตัวอย่าง หากมีเหตุผลและบริบทเหมาะสม
 * - ระดับสีหน้าผู้อยู่อาศัยและชะตากรรมเมืองสอดคล้องกับคะแนนรวม (0-40 เมืองระเบิด/ร้องไห้, 41-60 เฉยๆ, 61-80 ยิ้มเล็กน้อย, 81-100 ดีใจมากๆ)
 */
export function runCitySimulation(
  selections: Record<CauseId, CauseSelection>,
  learningContext?: SimulationLearningContext,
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

  if (legacyRiskCount >= 2) {
    envNegRaw += legacyRiskCount * 10;
    socNegRaw += legacyRiskCount * 6;
    ecoNegRaw += legacyRiskCount * 5;
  }

  const excessTechCount = Math.max(0, techs.length - 15);
  const overInvestmentPenalty = excessTechCount * 2.5;
  if (excessTechCount > 0) {
    ecoNegRaw += excessTechCount * 3.8;
    envNegRaw += excessTechCount * 2.8;
    socNegRaw += excessTechCount * 2.0;
  }

  if (netEnergyBalance < -8) {
    envNegRaw += Math.abs(netEnergyBalance + 8) * 2.2;
  } else if (netEnergyBalance >= 2) {
    envPosRaw += 5;
  }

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

  const computeNet = (pos: number, neg: number) =>
    clamp(46 + pos * 0.65 - neg * 0.62, 5, 98);

  const societyNet = techs.length === 0 ? 38 : computeNet(socPos, socNeg);
  const economyNet = techs.length === 0 ? 36 : computeNet(ecoPos, ecoNeg);
  const environmentNet = techs.length === 0 ? 30 : computeNet(envPos, envNeg);

  const negativeExceedsPositive =
    techs.length > 0 && totalNegativeScore > totalPositiveScore;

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

  // ==================== HOLISTIC SYSTEM LINKS ====================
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

  // ==================== NEW 5-PILLAR UNDERSTANDING RUBRIC (100 PTS) ====================
  const observedCount = learningContext?.observedHotspots?.length ?? 0;
  const discoveries = learningContext?.discoveries;
  const analyses = learningContext?.analyses;
  const reflections = learningContext?.reflections;

  const hasLearningData = Boolean(
    observedCount > 0 ||
      (discoveries &&
        Object.values(discoveries).some(
          (d) => d.selectedEvidenceIds.length > 0 || d.observationNote.trim().length > 0,
        )) ||
      (analyses &&
        Object.values(analyses).some((a) => a.primaryFactor !== null || a.reasoning.trim().length > 0)),
  );

  // Pillar 1: การสังเกตและระบุความเปลี่ยนแปลง (max 15)
  let observationPts = 0;
  if (hasLearningData) {
    const hotspotPts = Math.min(5, observedCount); // 1 pt per hotspot (max 5)
    let evidencePts = 0;
    let notePts = 0;
    for (const m of DISCOVERY_MISSIONS) {
      const d = discoveries?.[m.id];
      if (!d) continue;
      const relevantCount = d.selectedEvidenceIds.filter((eid) =>
        m.evidenceOptions.some((opt) => opt.id === eid && opt.isRelevant),
      ).length;
      if (relevantCount >= 2) evidencePts += 1.2;
      else if (relevantCount >= 1) evidencePts += 0.7;

      if (d.observationNote.trim().length >= 15) notePts += 0.8;
      else if (d.observationNote.trim().length > 0) notePts += 0.4;
    }
    observationPts = clamp(hotspotPts + evidencePts + notePts, 0, 15);
  } else {
    // Fallback compatibility when simulating legacy sessions without discovery data
    observationPts = techs.length > 0 ? 10 : 0;
  }

  // Pillar 2: การวิเคราะห์ความสัมพันธ์กับปัจจัยทั้ง 5 (max 25)
  // 5 pts per mission — accepts primaryFactor OR well-reasoned relatedFactor + rewards multi-factor thinking
  let factorAnalysisRaw = 0;
  if (hasLearningData) {
    for (const m of DISCOVERY_MISSIONS) {
      const a = analyses?.[m.id];
      if (!a || !a.primaryFactor) continue;
      const hasReason = a.reasoning.trim().length >= 12;
      if (a.primaryFactor === m.primaryFactor) {
        factorAnalysisRaw += 4;
      } else if (m.relatedFactors.includes(a.primaryFactor)) {
        // Alternative valid interpretation with reasoning gets near-full credit!
        factorAnalysisRaw += hasReason ? 3.8 : 2.8;
      } else if (hasReason) {
        factorAnalysisRaw += 2.0;
      } else {
        factorAnalysisRaw += 1.0;
      }

      // Multi-factor awareness bonus (+1 if student recognized a valid secondary factor)
      const validSecondary = a.secondaryFactors.some(
        (sf) => sf === m.primaryFactor || m.relatedFactors.includes(sf),
      );
      if (validSecondary) {
        factorAnalysisRaw += 1;
      }
    }
  } else {
    factorAnalysisRaw = techs.length >= 5 ? 16 : techs.length * 3;
  }
  const factorAnalysisPts = clamp(factorAnalysisRaw, 0, 25);

  // Pillar 3: การอธิบายเหตุผลและใช้หลักฐานสนับสนุน (max 20)
  let thinkReasonPts = 0;
  let selectReasonPts = 0;
  for (const m of DISCOVERY_MISSIONS) {
    const tr = (analyses?.[m.id]?.reasoning ?? '').trim();
    if (tr.length >= 25) thinkReasonPts += 1.6;
    else if (tr.length >= 10) thinkReasonPts += 1.1;
    else if (tr.length > 0) thinkReasonPts += 0.6;

    const sr = (selections[m.id]?.rationale ?? '').trim();
    if (sr.length >= 20) selectReasonPts += 1.2;
    else if (sr.length >= 8) selectReasonPts += 0.8;
    else if (sr.length > 0) selectReasonPts += 0.4;
  }
  let reflectPts = 0;
  if (reflections) {
    const fields = [
      reflections.causeSummary,
      reflections.techResponse,
      reflections.otherFactors,
      reflections.tradeOffs,
      reflections.nextIteration,
    ];
    for (const f of fields) {
      const len = f.trim().length;
      if (len >= 20) reflectPts += 1.2;
      else if (len >= 6) reflectPts += 0.7;
    }
  }
  const reasoningPts = hasLearningData
    ? clamp(thinkReasonPts + selectReasonPts + reflectPts, 0, 20)
    : clamp(selectReasonPts * 2.5, 0, 20);

  // Pillar 4: ความเหมาะสมของเทคโนโลยีกับบริบท (max 20) & Per-mission Cause Scores
  // Does NOT penalize for not picking the textbook example! Any contextually relevant & reasoned choice scores high.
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
        feedback: 'ยังไม่ได้เลือกเทคโนโลยีสำหรับสถานการณ์นี้',
      };
    }

    const pickedTechs = pickedIds.map((id) => TECH_MAP[id]).filter(Boolean);
    const relevances = pickedTechs.map((t) => t.causeRelevance[cause.id] ?? 0);
    const strongMatches = relevances.filter((r) => r >= 2).length;
    const acceptableMatches = relevances.filter((r) => r >= 1).length;
    const legacyCountHere = pickedTechs.filter((t) => t.isHighRiskLegacy).length;
    const hasRationale = (sel?.rationale ?? '').trim().length >= 10;

    // Contextually fitting technologies (relevance >= 1) + rationale can achieve full marks even if not the slide's example!
    let causePct = (acceptableMatches / Math.max(1, pickedTechs.length)) * 68;
    if (strongMatches >= 1) causePct += 20;
    if (hasRationale) causePct += 14;
    if (pickedTechs.length > 6) causePct -= (pickedTechs.length - 6) * 5;
    if (legacyCountHere > 0) causePct -= legacyCountHere * 18;

    const score20 = clamp((clamp(causePct, 0, 100) / 100) * 20, 0, 20);
    const feedback =
      score20 >= 16
        ? 'เลือกเทคโนโลยีได้สอดคล้องกับบริบทและมีเหตุผลประกอบชัดเจน'
        : score20 >= 11
          ? 'เทคโนโลยีที่เลือกช่วยตอบสนองสถานการณ์ได้บางส่วน ควรเสริมเหตุผลหรือลดความเสี่ยงเพิ่ม'
          : 'เทคโนโลยีที่เลือกมีผลกระทบเชิงลบสูงหรือไม่ค่อยสอดคล้องกับบริบทของสถานการณ์';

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

  const avgCause100 = causeScores.reduce((s, c) => s + c.score, 0); // 0..100
  let techFitRaw = (avgCause100 / 100) * 18;
  const uniqueCategories = new Set(techs.map((t) => t.category)).size;
  techFitRaw += Math.min(2, uniqueCategories * 0.45);
  if (excessTechCount > 0) techFitRaw -= Math.min(6, excessTechCount * 0.9);
  const techFitPts = clamp(techFitRaw, 0, 20);

  // Pillar 5: การวิเคราะห์และสร้างสมดุลผลกระทบ 3 ด้าน (max 20)
  const avgCityHealth = (societyNet + economyNet + environmentNet) / 3;
  const maxDim = Math.max(societyNet, economyNet, environmentNet);
  const minDim = Math.min(societyNet, economyNet, environmentNet);
  const spread = maxDim - minDim;
  const balanceQuality = Math.max(0, 1 - spread / 55);
  const costDiscipline =
    totalInvestment <= 48 && totalMaintenance <= 42
      ? 1
      : Math.max(0.45, 1 - Math.max(0, totalInvestment - 48) * 0.02);

  let impactBalanceRaw =
    (avgCityHealth / 100) * 11 +
    balanceQuality * 5 +
    costDiscipline * 2 +
    Math.min(3, synergies.length * 1.0) -
    Math.min(7, conflicts.length * 1.8 + legacyRiskCount * 1.6);

  if (negativeExceedsPositive) {
    impactBalanceRaw = Math.min(impactBalanceRaw, 5);
  }
  const impactBalancePts = clamp(impactBalanceRaw, 0, 20);

  let totalScore = clamp(
    observationPts + factorAnalysisPts + reasoningPts + techFitPts + impactBalancePts,
    0,
    100,
  );

  // If overall negative impacts outweigh positive impacts, cap into 0-40 so score, explosion & crying match 100%
  if (negativeExceedsPositive) {
    totalScore = Math.min(totalScore, 40);
  }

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

  const holisticSummary: HolisticImpactSummary = {
    outcome,
    citizenSatisfaction,
    citizenMood,
    citizenMoodLabel,
    totalPositiveScore,
    totalNegativeScore,
    netBalanceDelta,
    headline:
      citizenMood === 'crying'
        ? 'วิกฤตเมืองล่มสลาย! ผลกระทบเชิงลบสูงกว่าเชิงบวกจนเมืองเกิดความเสียหาย'
        : citizenMood === 'bored'
          ? 'เมืองพออยู่ได้แต่ยังขาดความสมดุล ผู้อยู่อาศัยยังรู้สึกเฉยๆ เบื่อหน่าย'
          : citizenMood === 'smile'
            ? 'เมืองพัฒนาไปในทิศทางที่ดี ผู้อยู่อาศัยยิ้มแย้มพอใจในระดับดี'
            : 'เมืองแห่งอนาคตเติบโตอย่างสมดุล สนุกสนาน และผู้อยู่อาศัยดีใจมากๆ!',
    narrative:
      outcome === 'explosion'
        ? `ผลประเมินแบบองค์รวมได้ ${totalScore}/100 คะแนน (ผลเชิงบวกรวม ${totalPositiveScore} vs ผลเชิงลบรวม ${totalNegativeScore}) แรงกดดันจากมลพิษ ขยะอันตราย หรือความขัดแย้งระหว่างเทคโนโลยีมีมากกว่าประโยชน์ที่ได้รับ เมืองจึงเกิดวิกฤตระเบิด กลุ่มควรทบทวนสาเหตุและปรับเปลี่ยนเทคโนโลยีให้สมดุลมากขึ้น`
        : `ผลประเมินแบบองค์รวมได้ ${totalScore}/100 คะแนน (ผลเชิงบวกรวม ${totalPositiveScore} vs ผลเชิงลบรวม ${totalNegativeScore}) การตัดสินใจของกลุ่มสะท้อนความเข้าใจความสัมพันธ์ระหว่างสาเหตุการเปลี่ยนแปลงเทคโนโลยีกับผลกระทบ 3 ด้าน ผู้อยู่อาศัยอยู่ในระดับ "${citizenMoodLabel}"`,
    systemLinks,
    learningTakeaways: [
      'เทคโนโลยีไม่ได้เกิดขึ้นลอย ๆ แต่เกิดจากแรงผลักดันของความต้องการของสังคม วิทยาการ เศรษฐกิจ วัฒนธรรม และสภาพแวดล้อม',
      'เทคโนโลยีหนึ่งชนิดมักเกิดจากหลายปัจจัยร่วมกัน และไม่มีคำตอบตายตัวเพียงคำตอบเดียวหากมีเหตุผลและหลักฐานสนับสนุนที่เหมาะสม',
      'ต้องแยกให้ชัดเจนระหว่าง “สาเหตุที่ทำให้พัฒนาเทคโนโลยี” “ประโยชน์ที่ได้รับ” และ “ผลกระทบทั้งบวกและลบ” ต่อสังคม เศรษฐกิจ และสิ่งแวดล้อม',
    ],
  };

  const { grade, gradeLabel } =
    outcome === 'explosion'
      ? { grade: 'D', gradeLabel: 'เมืองเกิดวิกฤตล่มสลาย ควรทบทวนสมดุลและผลกระทบเชิงลบ' }
      : totalScore >= 85
        ? { grade: 'A+', gradeLabel: 'นักวิเคราะห์เทคโนโลยีระดับยอดเยี่ยม เมืองยั่งยืนและสมดุล' }
        : totalScore >= 75
          ? { grade: 'A', gradeLabel: 'เข้าใจความสัมพันธ์ของปัจจัยและพัฒนาเมืองได้อย่างรอบด้าน' }
          : totalScore >= 65
            ? { grade: 'B+', gradeLabel: 'วิเคราะห์และเลือกเทคโนโลยีได้ดี แต่อาจเสริมเหตุผลหรือสมดุลเพิ่ม' }
            : totalScore >= 55
              ? { grade: 'B', gradeLabel: 'เริ่มเชื่อมโยงสาเหตุกับเทคโนโลยีได้ ควรทบทวนผลกระทบเชิงลบ' }
              : { grade: 'C', gradeLabel: 'ควรทบทวนหลักฐาน ความสัมพันธ์ของปัจจัย และเหตุผลประกอบเพิ่มเติม' };

  const strengths: string[] = [];
  const issuesToSolve: string[] = [];
  const recommendations: string[] = [];

  if (observationPts >= 12) {
    strengths.push('สำรวจเมืองและระบุหลักฐานการเปลี่ยนแปลงจากสถานการณ์ได้ละเอียดและแม่นยำ');
  }
  if (factorAnalysisPts >= 20) {
    strengths.push('วิเคราะห์ความสัมพันธ์ระหว่างหลักฐานกับปัจจัยการเปลี่ยนแปลงเทคโนโลยีทั้ง 5 ด้านได้ยอดเยี่ยม');
  }
  if (reasoningPts >= 14) {
    strengths.push('อธิบายเหตุผลและเชื่อมโยงหลักฐานประกอบการตัดสินใจได้อย่างมีวิจารณญาณ');
  }
  if (outcome === 'joyful' && impactBalancePts >= 15) {
    strengths.push('สร้างสมดุลระหว่างสังคม เศรษฐกิจ และสิ่งแวดล้อมได้ดี ทำให้เมืองน่าอยู่และมีชีวิตชีวา');
  }
  if (synergies.length >= 2) {
    strengths.push(`เลือกเทคโนโลยีที่ทำงานส่งเสริมกันได้ดี (เกิดพลังร่วม ${synergies.length} คู่)`);
  }
  if (strengths.length === 0) {
    strengths.push('กลุ่มได้ทดลองสำรวจเมืองและเรียนรู้ผลลัพธ์จากการตัดสินใจจริงในระบบจำลอง');
  }

  if (outcome === 'explosion') {
    issuesToSolve.push(
      `ผลกระทบเชิงลบรวม (${totalNegativeScore}) สูงกว่าผลกระทบเชิงบวกรวม (${totalPositiveScore}) จนเมืองเกิดวิกฤต`,
    );
  }
  if (legacyRiskCount > 0) {
    issuesToSolve.push(
      `มีเทคโนโลยีเชื้อเพลิงฟอสซิล/พลาสติกเดิมความเสี่ยงสูง ${legacyRiskCount} รายการ ทำให้มลพิษและขยะอันตรายพุ่งสูง`,
    );
  }
  for (const conf of conflicts) {
    issuesToSolve.push(`${conf.name}: ${conf.summary}`);
  }
  if (factorAnalysisPts < 15) {
    issuesToSolve.push('การเชื่อมโยงสถานการณ์กับปัจจัยทั้ง 5 ด้านยังมีบางภารกิจที่คลาดเคลื่อนหรือยังไม่ครบ');
  }
  if (reasoningPts < 10) {
    issuesToSolve.push('การเขียนเหตุผลและคำตอบสะท้อนการเรียนรู้ยังสั้น สามารถขยายความด้วยหลักฐานจากเมืองเพิ่มได้');
  }
  if (issuesToSolve.length === 0) {
    issuesToSolve.push('ควรติดตามผลกระทบระยะยาว เช่น ขยะอิเล็กทรอนิกส์ ความปลอดภัยไซเบอร์ และสุขภาพสายตาอย่างต่อเนื่อง');
  }

  if (legacyRiskCount > 0) {
    recommendations.push(
      'ลองเปลี่ยนจากเทคโนโลยีเชื้อเพลิงฟอสซิลหรือพลาสติกแบบเดิม มาเป็นพลังงานสะอาดและบรรจุภัณฑ์ย่อยสลายได้เพื่อลดผลลบ',
    );
  }
  if (!selectedSet.has('online-learning') && (selectedSet.has('industrial-robot') || selectedSet.has('factory-ai'))) {
    recommendations.push(
      'เพิ่มระบบการเรียนรู้ออนไลน์เพื่อพัฒนาทักษะใหม่ (Reskill) ลดผลกระทบการว่างงานจากระบบอัตโนมัติ',
    );
  }
  if (observationPts < 12) {
    recommendations.push('สำรวจจุดสำคัญในเมืองให้ครบทั้ง 5 จุดและเปรียบเทียบหลักฐานอดีต-ปัจจุบันก่อนวิเคราะห์ปัจจัย');
  }
  if (reasoningPts < 14) {
    recommendations.push('ฝึกเขียนเหตุผลเชื่อมโยงจาก “หลักฐานที่เห็น → ปัจจัยที่ผลักดัน → เทคโนโลยีที่เลือก → ผลกระทบที่ต้องระวัง”');
  }
  if (recommendations.length === 0) {
    recommendations.push('ยอดเยี่ยมมาก! ลองทดลองปรับชุดเทคโนโลยีอีกแนวทางหนึ่งเพื่อเปรียบเทียบว่าบริบทและผลกระทบเปลี่ยนไปอย่างไร');
  }

  const score: ScoreBreakdown = {
    totalScore,
    grade,
    gradeLabel,
    rubric: {
      observation: observationPts,
      factorAnalysis: factorAnalysisPts,
      reasoning: reasoningPts,
      techFit: techFitPts,
      impactBalance: impactBalancePts,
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
