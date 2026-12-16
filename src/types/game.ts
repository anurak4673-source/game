export type CauseId =
  | 'social-needs'
  | 'scientific-advancement'
  | 'economic-social'
  | 'culture'
  | 'environment';

export type TechCategoryId =
  | 'transport'
  | 'industry'
  | 'energy'
  | 'agriculture'
  | 'healthcare'
  | 'digital'
  | 'environment';

export type CityZoneId =
  | 'residential'
  | 'transport'
  | 'industrial'
  | 'hospital'
  | 'school'
  | 'park'
  | 'energy'
  | 'community'
  | 'river'
  | 'agriculture';

/**
 * ขั้นตอนการเรียนรู้แบบ Discovery-Based Learning:
 * welcome -> observe -> discover -> think -> select -> confirm -> simulate -> reflect -> summary
 */
export type GameStage =
  | 'welcome'
  | 'observe'
  | 'discover'
  | 'think'
  | 'select'
  | 'confirm'
  | 'simulate'
  | 'reflect'
  | 'summary';

export type CityOutcome = 'joyful' | 'explosion';

export type CitizenMood = 'crying' | 'bored' | 'smile' | 'overjoyed';

export interface TechCategory {
  id: TechCategoryId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
}

export interface CauseDefinition {
  id: CauseId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  slideExample: string;
  scenario: string;
  challengePoints: string[];
  guidingQuestion: string;
  color: string;
  recommendedCategories: TechCategoryId[];
}

export interface MissionEvidenceOption {
  id: string;
  label: string;
  isRelevant: boolean;
  feedback: string;
}

export interface DiscoveryMission {
  id: CauseId;
  order: number;
  /** ชื่อภารกิจที่ไม่เฉลยชื่อปัจจัยตั้งแต่ต้น */
  mysteryTitle: string;
  locationLabel: string;
  zoneId: CityZoneId;
  hotspotPosition: [number, number, number];
  /** ข้อมูลที่นักเรียนสังเกตเห็นได้ในฉากเมือง 3D (Step 1: Observe) */
  observeClue: string;
  citizenQuote: {
    speaker: string;
    role: string;
    text: string;
  };
  /** หลักฐานเปรียบเทียบอดีตกับปัจจุบันและสถิติ (Step 2: Discover) */
  pastVsPresent: {
    pastLabel: string;
    pastDetail: string;
    presentLabel: string;
    presentDetail: string;
  };
  stats: {
    label: string;
    value: string;
    trend: 'up' | 'down' | 'alert';
  }[];
  discoverQuestions: string[];
  evidenceOptions: MissionEvidenceOption[];
  /** คำถามชี้นำเป็นลำดับจากง่ายไปยาก (Step 3: Think) */
  thinkScaffoldQuestions: string[];
  primaryFactor: CauseId;
  relatedFactors: CauseId[];
  /** ข้อความอธิบายองค์ความรู้ที่เปิดเผยหลังนักเรียนวิเคราะห์แล้ว */
  conceptReveal: {
    factorName: string;
    coreConcept: string;
    multiFactorNote: string;
    exampleTechLabel: string;
    exampleTechNote: string;
  };
}

export interface MissionDiscoveryState {
  causeId: CauseId;
  selectedEvidenceIds: string[];
  observationNote: string;
}

export interface MissionAnalysisState {
  causeId: CauseId;
  primaryFactor: CauseId | null;
  secondaryFactors: CauseId[];
  reasoning: string;
  checked: boolean;
}

export interface ReflectionResponses {
  causeSummary: string;
  techResponse: string;
  otherFactors: string;
  tradeOffs: string;
  nextIteration: string;
  submitted: boolean;
}

export interface DimensionImpacts {
  positive: string[];
  negative: string[];
}

export interface TechImpactVector {
  societyPos: number;      // 0..10
  societyNeg: number;      // 0..10
  economyPos: number;      // 0..10
  economyNeg: number;      // 0..10
  environmentPos: number;  // 0..10
  environmentNeg: number;  // 0..10
  techLevel: number;       // 1..10
}

export interface TechCityVisual {
  zone: CityZoneId;
  visualId: string;
  label: string;
  changeDescription: string;
}

export interface Technology {
  id: string;
  code: string;
  name: string;
  englishName: string;
  category: TechCategoryId;
  description: string;
  solvableProblems: string[];
  benefits: string[];
  limitations: string[];
  causeRelevance: Record<CauseId, number>;
  impacts: {
    society: DimensionImpacts;
    economy: DimensionImpacts;
    environment: DimensionImpacts;
  };
  impactVector: TechImpactVector;
  cityVisual: TechCityVisual;
  accentColor: string;
  investmentCost: number;
  maintenanceCost: number;
  energyBalance: number;
  isHighRiskLegacy?: boolean;
}

export interface SynergyRule {
  id: string;
  name: string;
  type: 'synergy' | 'conflict';
  requiredTechs: string[];
  excludedTechs?: string[];
  minMatchCount?: number;
  dimension: 'society' | 'economy' | 'environment';
  deltaPositive: number;
  deltaNegative: number;
  summary: string;
  academicExplanation: string;
}

export interface CauseSelection {
  causeId: CauseId;
  techIds: string[];
  rationale: string;
}

export interface AttributedImpact {
  text: string;
  techIds: string[];
  techNames: string[];
  weight: number;
}

export interface DimensionImpactReport {
  dimension: 'society' | 'economy' | 'environment';
  title: string;
  positiveScore: number;
  negativeScore: number;
  netScore: number;
  positiveItems: AttributedImpact[];
  negativeItems: AttributedImpact[];
  summary: string;
}

export interface HolisticSystemLink {
  title: string;
  chain: string;
  polarity: 'positive' | 'negative' | 'mixed';
}

export interface HolisticImpactSummary {
  outcome: CityOutcome;
  citizenSatisfaction: number;
  citizenMood: CitizenMood;
  citizenMoodLabel: string;
  totalPositiveScore: number;
  totalNegativeScore: number;
  netBalanceDelta: number;
  headline: string;
  narrative: string;
  systemLinks: HolisticSystemLink[];
  learningTakeaways: string[];
}

export interface CityMetrics {
  qualityOfLife: number;
  economicStability: number;
  environmentalSustainability: number;
  techDevelopment: number;
}

export interface CauseScoreItem {
  causeId: CauseId;
  title: string;
  score: number;
  maxScore: number;
  selectedCount: number;
  matchedCount: number;
  feedback: string;
}

/**
 * เกณฑ์ประเมินความเข้าใจ 5 ด้าน รวม 100 คะแนน (PART 5)
 */
export interface RubricScores {
  observation: number;     // 1. การสังเกตและระบุความเปลี่ยนแปลง (max 15)
  factorAnalysis: number;  // 2. การวิเคราะห์ความสัมพันธ์กับปัจจัยทั้ง 5 (max 25)
  reasoning: number;       // 3. การอธิบายเหตุผลและใช้หลักฐานสนับสนุน (max 20)
  techFit: number;         // 4. การเลือกเทคโนโลยีให้เหมาะสมกับบริบท (max 20)
  impactBalance: number;   // 5. การวิเคราะห์และสมดุลผลกระทบ 3 ด้าน (max 20)
}

export interface ScoreBreakdown {
  totalScore: number; // 0..100
  grade: string;
  gradeLabel: string;
  rubric: RubricScores;
  causeScores: CauseScoreItem[];
  dimensionScores: {
    society: number;
    economy: number;
    environment: number;
  };
  strengths: string[];
  issuesToSolve: string[];
  recommendations: string[];
}

export interface SimulationResult {
  selectedTechIds: string[];
  outcome: CityOutcome;
  cityMetrics: CityMetrics;
  holisticSummary: HolisticImpactSummary;
  impacts: {
    society: DimensionImpactReport;
    economy: DimensionImpactReport;
    environment: DimensionImpactReport;
  };
  synergiesTriggered: SynergyRule[];
  conflictsTriggered: SynergyRule[];
  score: ScoreBreakdown;
  overInvestmentPenalty: number;
  generatedAt: number;
}

export interface GameSession {
  id: string;
  groupName: string;
  memberCount: number;
  currentStage: GameStage;
  activeCauseIndex: number;
  observedHotspots: CauseId[];
  discoveries: Record<CauseId, MissionDiscoveryState>;
  analyses: Record<CauseId, MissionAnalysisState>;
  selections: Record<CauseId, CauseSelection>;
  reflections: ReflectionResponses;
  simulationResult: SimulationResult | null;
  elapsedSeconds: number;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  status: 'in-progress' | 'completed';
}

export interface InspectableZoneInfo {
  zoneId: CityZoneId;
  name: string;
  subtitle: string;
  baseDescription: string;
  upgradedDescription: string;
  activeTechs: Technology[];
}

export interface UserPreferences {
  soundEnabled: boolean;
  soundVolume: number;
  activeSessionId: string | null;
  showZoneLabels: boolean;
}
