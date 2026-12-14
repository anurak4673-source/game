import Dexie, { type Table } from 'dexie';
import { CAUSES } from '../data/causes';
import type { CauseId, CauseSelection, GameSession, UserPreferences } from '../types/game';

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

const PREFS_KEY = 'future_city_user_prefs_v1';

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

export function createNewSession(groupName: string, memberCount: number): GameSession {
  const now = Date.now();
  const id = `fc-${now}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    groupName: groupName.trim() || 'ทีมพัฒนาเมืองแห่งอนาคต',
    memberCount: Math.max(1, Math.min(12, memberCount)),
    currentStage: 'mission',
    activeCauseIndex: 0,
    selections: createEmptySelections(),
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
  return db.sessions.get(id);
}

export async function getAllSessions(): Promise<GameSession[]> {
  return db.sessions.orderBy('updatedAt').reverse().toArray();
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
      await db.sessions.put(s);
      count++;
    }
  }
  return count;
}
