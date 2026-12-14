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

export type GameStage =
  | 'welcome'
  | 'mission'
  | 'select'
  | 'confirm'
  | 'simulate'
  | 'analysis'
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
  causeRelevance: Record<CauseId, number>; // 0 = low, 1 = partial, 2 = strong, 3 = primary
  impacts: {
    society: DimensionImpacts;
    economy: DimensionImpacts;
    environment: DimensionImpacts;
  };
  impactVector: TechImpactVector;
  cityVisual: TechCityVisual;
  accentColor: string;
  investmentCost: number;   // 1..5
  maintenanceCost: number;  // 1..5
  energyBalance: number;    // -5 (consumes heavily) .. +5 (generates clean energy)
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
  positiveScore: number;   // 0..100
  negativeScore: number;   // 0..100
  netScore: number;        // 0..100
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
  citizenSatisfaction: number; // 0..100
  citizenMood: CitizenMood;
  citizenMoodLabel: string;
  totalPositiveScore: number; // average 0..100 across 3 dimensions
  totalNegativeScore: number; // average 0..100 across 3 dimensions
  netBalanceDelta: number;    // positive - negative
  headline: string;
  narrative: string;
  systemLinks: HolisticSystemLink[];
  learningTakeaways: string[];
}

export interface CityMetrics {
  qualityOfLife: number;               // 0..100
  economicStability: number;           // 0..100
  environmentalSustainability: number; // 0..100
  techDevelopment: number;             // 0..100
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

export interface RubricScores {
  alignment: number;       // max 30
  diversity: number;       // max 15
  problemSolving: number;  // max 20
  reflection: number;      // max 15
  balance: number;         // max 20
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
  selections: Record<CauseId, CauseSelection>;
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
