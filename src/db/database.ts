import Dexie, { type Table } from 'dexie';
import { CAUSES } from '../data/causes';
import type {
  CauseId,
  CauseSelection,
  GameSession,
  MissionAnalysisState,
  MissionDiscoveryState,
  ReflectionResponses,
  UserPreferences,
} from '../types/game';

class FutureCityDB extends Dexie {
  sessions!: Table<GameSession, string>;

  constructor() {
    super('FutureCityTechEvolutionDB');
    this.version(1).stores({
      sessions: 'id, groupName, status, updatedAt, createdAt',
    });
  }
}

export const db = new FutureCityDB();

const PREFS_KEY = 'future_city_user_prefs_v2';

const DEFAULT_PREFS: UserPreferences = {
  soundEnabled: true,
  soundVolume: 0.45,
  activeSessionId: null,
  showZoneLabels: true,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePreferences(prefs: Partial<UserPreferences>): UserPreferences {
  const next = { ...loadPreferences(), ...prefs };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return next;
}

export function createEmptySelections(): Record<CauseId, CauseSelection> {
  const map = {} as Record<CauseId, CauseSelection>;
  for (const c of CAUSES) {
    map[c.id] = {
      causeId: c.id,
      techIds: [],
      rationale: '',
    };
  }
  return map;
}

export function createEmptyDiscoveries(): Record<CauseId, MissionDiscoveryState> {
  const map = {} as Record<CauseId, MissionDiscoveryState>;
  for (const c of CAUSES) {
    map[c.id] = {
      causeId: c.id,
      selectedEvidenceIds: [],
      observationNote: '',
    };
  }
  return map;
}

export function createEmptyAnalyses(): Record<CauseId, MissionAnalysisState> {
  const map = {} as Record<CauseId, MissionAnalysisState>;
  for (const c of CAUSES) {
    map[c.id] = {
      causeId: c.id,
      primaryFactor: null,
      secondaryFactors: [],
      reasoning: '',
      checked: false,
    };
  }
  return map;
}

export function createEmptyReflections(): ReflectionResponses {
  return {
    causeSummary: '',
    techResponse: '',
    otherFactors: '',
    tradeOffs: '',
    nextIteration: '',
    submitted: false,
  };
}

/**
 * รองรับการเปิดข้อมูลเก่าที่บันทึกไว้ก่อนปรับปรุงระบบ (Backward Compatibility)
 */
export function hydrateSession(raw: Partial<GameSession>): GameSession {
  const selections = { ...createEmptySelections(), ...(raw.selections ?? {}) };
  const discoveries = { ...createEmptyDiscoveries(), ...(raw.discoveries ?? {}) };
  const analyses = { ...createEmptyAnalyses(), ...(raw.analyses ?? {}) };
  const reflections = { ...createEmptyReflections(), ...(raw.reflections ?? {}) };

  const legacyStage = raw.currentStage as string | undefined;
  let stage: GameSession['currentStage'] = 'observe';
  if (legacyStage === 'mission') {
    stage = 'observe';
  } else if (legacyStage === 'analysis') {
    stage = 'reflect';
  } else if (
    legacyStage === 'welcome' ||
    legacyStage === 'observe' ||
    legacyStage === 'discover' ||
    legacyStage === 'think' ||
    legacyStage === 'select' ||
    legacyStage === 'confirm' ||
    legacyStage === 'simulate' ||
    legacyStage === 'reflect' ||
    legacyStage === 'summary'
  ) {
    stage = legacyStage;
  }

  return {
    id: raw.id ?? `fc-${Date.now()}`,
    groupName: raw.groupName ?? 'ทีมพัฒนาเมืองแห่งอนาคต',
    memberCount: raw.memberCount ?? 4,
    currentStage: stage,
    activeCauseIndex: raw.activeCauseIndex ?? 0,
    observedHotspots: Array.isArray(raw.observedHotspots) ? raw.observedHotspots : [],
    discoveries,
    analyses,
    selections,
    reflections,
    simulationResult: raw.simulationResult ?? null,
    elapsedSeconds: raw.elapsedSeconds ?? 0,
    createdAt: raw.createdAt ?? Date.now(),
    updatedAt: raw.updatedAt ?? Date.now(),
    completedAt: raw.completedAt ?? null,
    status: raw.status ?? 'in-progress',
  };
}

export function createNewSession(groupName: string, memberCount: number): GameSession {
  const now = Date.now();
  const id = `fc-${now}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    groupName: groupName.trim() || 'ทีมพัฒนาเมืองแห่งอนาคต',
    memberCount: Math.max(1, Math.min(12, memberCount)),
    currentStage: 'observe',
    activeCauseIndex: 0,
    observedHotspots: [],
    discoveries: createEmptyDiscoveries(),
    analyses: createEmptyAnalyses(),
    selections: createEmptySelections(),
    reflections: createEmptyReflections(),
    simulationResult: null,
    elapsedSeconds: 0,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    status: 'in-progress',
  };
}

export async function saveSession(session: GameSession): Promise<void> {
  const toSave: GameSession = {
    ...session,
    updatedAt: Date.now(),
  };
  await db.sessions.put(toSave);
  savePreferences({ activeSessionId: toSave.id });
}

export async function getSessionById(id: string): Promise<GameSession | undefined> {
  const found = await db.sessions.get(id);
  return found ? hydrateSession(found) : undefined;
}

export async function getAllSessions(): Promise<GameSession[]> {
  const list = await db.sessions.orderBy('updatedAt').reverse().toArray();
  return list.map((s) => hydrateSession(s));
}

export async function deleteSessionById(id: string): Promise<void> {
  await db.sessions.delete(id);
  const prefs = loadPreferences();
  if (prefs.activeSessionId === id) {
    savePreferences({ activeSessionId: null });
  }
}

export async function importBackupSessions(sessions: GameSession[]): Promise<number> {
  let count = 0;
  for (const s of sessions) {
    if (s && typeof s.id === 'string' && typeof s.groupName === 'string' && s.selections) {
      await db.sessions.put(hydrateSession(s));
      count++;
    }
  }
  return count;
}
