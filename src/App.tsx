import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Cpu } from 'lucide-react';
import { CAUSES } from './data/causes';
import { TECH_MAP } from './data/technologies';
import {
  createNewSession,
  deleteSessionById,
  getAllSessions,
  importBackupSessions,
  loadPreferences,
  savePreferences,
  saveSession,
} from './db/database';
import { getUniqueSelectedTechIds, runCitySimulation } from './engine/simulationEngine';
import type {
  CauseId,
  CityZoneId,
  GameSession,
  GameStage,
  Technology,
} from './types/game';
import { sound } from './utils/soundEffects';
import { FutureCityCanvas } from './components/city3d/FutureCityCanvas';
import { TopBar } from './components/TopBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MissionBriefingPanel } from './components/MissionBriefingPanel';
import { TechSelectionWorkspace } from './components/TechSelectionWorkspace';
import { ConfirmReviewPanel } from './components/ConfirmReviewPanel';
import { SimulationStageOverlay } from './components/SimulationStageOverlay';
import { ImpactAnalysisPanel } from './components/ImpactAnalysisPanel';
import { SummaryDashboard } from './components/SummaryDashboard';
import { TechDetailModal } from './components/TechDetailModal';
import { ZoneInspectorCard } from './components/ZoneInspectorCard';
import { HistoryModal } from './components/HistoryModal';

const DEMO_WELCOME_TECHS = [
  'ev-car',
  'electric-rail',
  'solar-energy',
  'wind-energy',
  'smart-greenhouse',
  'network-5g',
  'general-ai',
  'wastewater-treatment',
  'delivery-drone',
  'online-learning',
];

interface ToastState {
  id: number;
  message: string;
}

export const App: React.FC = () => {
  const [bootLoading, setBootLoading] = useState(true);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [session, setSession] = useState<GameSession | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [inspectedTech, setInspectedTech] = useState<Technology | null>(null);
  const [inspectedZone, setInspectedZone] = useState<CityZoneId | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [buildTrigger, setBuildTrigger] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [citySnapshotUrl, setCitySnapshotUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  // Refresh sessions list from IndexedDB
  const refreshHistory = useCallback(async () => {
    const list = await getAllSessions();
    setSessions(list);
    return list;
  }, []);

  // Initial local-first boot load
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const prefs = loadPreferences();
      setSoundEnabled(prefs.soundEnabled);
      setShowZoneLabels(prefs.showZoneLabels);
      sound.configure(prefs.soundEnabled, prefs.soundVolume);

      const list = await getAllSessions();
      if (!mounted) return;
      setSessions(list);

      // Brief smooth splash so fonts and 3D canvas initialize cleanly
      window.setTimeout(() => {
        if (mounted) setBootLoading(false);
      }, 450);
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Autosave session whenever it changes
  const persistSession = useCallback(
    async (next: GameSession) => {
      setSession(next);
      try {
        await saveSession(next);
        setLastSavedAt(Date.now());
        const list = await getAllSessions();
        setSessions(list);
      } catch {
        // Keep UI responsive even if IndexedDB is restricted
      }
    },
    [],
  );

  // Elapsed gameplay timer (increments while playing)
  const sessionRef = useRef<GameSession | null>(null);
  sessionRef.current = session;

  useEffect(() => {
    const interval = window.setInterval(() => {
      const curr = sessionRef.current;
      if (
        !curr ||
        curr.currentStage === 'welcome' ||
        curr.currentStage === 'summary'
      ) {
        return;
      }
      const nextSeconds = curr.elapsedSeconds + 1;
      const updated = { ...curr, elapsedSeconds: nextSeconds };
      setSession(updated);
      // Save elapsed time to IndexedDB every 15 seconds automatically
      if (nextSeconds % 15 === 0) {
        saveSession(updated).catch(() => {});
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Live computed unique selected technologies & real-time city simulation preview
  const uniqueSelectedTechIds = useMemo(() => {
    if (!session) return [];
    return getUniqueSelectedTechIds(session.selections);
  }, [session]);

  const liveSimulation = useMemo(() => {
    if (!session) return null;
    return runCitySimulation(session.selections);
  }, [session]);

  const activeCanvasTechIds = useMemo(() => {
    if (!session || session.currentStage === 'welcome') {
      return DEMO_WELCOME_TECHS;
    }
    return uniqueSelectedTechIds;
  }, [session, uniqueSelectedTechIds]);

  const activeEnvScore = useMemo(() => {
    if (!session || session.currentStage === 'welcome') return 82;
    return liveSimulation?.cityMetrics.environmentalSustainability ?? 35;
  }, [session, liveSimulation]);

  // Capture 3D Canvas screenshot for Summary Dashboard & Print Report
  const captureCitySnapshot = useCallback(() => {
    try {
      const container = document.getElementById('future-city-3d-canvas');
      const canvas = container?.querySelector('canvas');
      if (canvas) {
        const dataUrl = canvas.toDataURL('image/png');
        if (dataUrl && dataUrl.length > 200) {
          setCitySnapshotUrl(dataUrl);
        }
      }
    } catch {
      // Ignore WebGL readback issues cleanly
    }
  }, []);

  // Handlers
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.configure(next, 0.45);
    savePreferences({ soundEnabled: next });
    if (next) sound.click();
  };

  const handleToggleZoneLabels = () => {
    const next = !showZoneLabels;
    setShowZoneLabels(next);
    savePreferences({ showZoneLabels: next });
    sound.click();
  };

  const handleStartNewGame = async (groupName: string, memberCount: number) => {
    sound.confirmBuild();
    const fresh = createNewSession(groupName, memberCount);
    setInspectedZone(null);
    setCitySnapshotUrl(null);
    await persistSession(fresh);
    showToast(`สร้างภารกิจใหม่สำหรับกลุ่ม "${fresh.groupName}" แล้ว`);
  };

  const handleContinueSession = (saved: GameSession) => {
    sound.click();
    setInspectedZone(null);
    const hydratedResult =
      saved.simulationResult &&
      (!saved.simulationResult.holisticSummary ||
        !saved.simulationResult.holisticSummary.citizenMood)
        ? runCitySimulation(saved.selections)
        : saved.simulationResult;
    setSession({
      ...saved,
      simulationResult: hydratedResult,
      currentStage: saved.currentStage === 'welcome' ? 'mission' : saved.currentStage,
    });
    savePreferences({ activeSessionId: saved.id });
    setHistoryOpen(false);
    showToast(`โหลดข้อมูลกลุ่ม "${saved.groupName}" สำเร็จ`);
  };

  const handleDeleteSession = async (id: string) => {
    sound.deselectTech();
    await deleteSessionById(id);
    if (session?.id === id) {
      setSession(null);
    }
    await refreshHistory();
    showToast('ลบประวัติการเล่นออกจากเครื่องแล้ว');
  };

  const handleImportBackup = async (imported: GameSession[]) => {
    const count = await importBackupSessions(imported);
    await refreshHistory();
    sound.selectTech();
    showToast(`นำเข้าข้อมูลสำรองสำเร็จ ${count} รายการ`);
  };

  const handleNavigateStage = async (stage: GameStage) => {
    if (!session) return;
    sound.click();
    if (stage === 'analysis' || stage === 'summary') {
      captureCitySnapshot();
    }
    setInspectedZone(null);
    await persistSession({ ...session, currentStage: stage });
  };

  const handleToggleTech = async (causeId: CauseId, techId: string) => {
    if (!session) return;
    const prev = session.selections[causeId] ?? { causeId, techIds: [], rationale: '' };
    const exists = prev.techIds.includes(techId);
    const nextIds = exists
      ? prev.techIds.filter((id) => id !== techId)
      : [...prev.techIds, techId];

    const tech = TECH_MAP[techId];
    if (exists) {
      sound.deselectTech();
      showToast(`ยกเลิกการเลือก "${tech?.name ?? techId}"`);
    } else {
      sound.selectTech();
      showToast(`เลือก "${tech?.name ?? techId}" สำเร็จ`);
    }

    const updated: GameSession = {
      ...session,
      selections: {
        ...session.selections,
        [causeId]: {
          ...prev,
          techIds: nextIds,
        },
      },
    };
    await persistSession(updated);
  };

  const handleUpdateRationale = async (causeId: CauseId, rationale: string) => {
    if (!session) return;
    const prev = session.selections[causeId] ?? { causeId, techIds: [], rationale: '' };
    const updated: GameSession = {
      ...session,
      selections: {
        ...session.selections,
        [causeId]: {
          ...prev,
          rationale,
        },
      },
    };
    await persistSession(updated);
  };

  const handleConfirmAndSimulate = async () => {
    if (!session) return;
    const result = runCitySimulation(session.selections);
    if (result.outcome === 'explosion') {
      sound.cityExplosion();
    } else {
      sound.cityCelebration();
    }
    const updated: GameSession = {
      ...session,
      currentStage: 'simulate',
      simulationResult: result,
      status: 'completed',
      completedAt: session.completedAt ?? Date.now(),
    };
    setInspectedZone(null);
    setBuildTrigger((v) => v + 1);
    await persistSession(updated);
    showToast(
      result.outcome === 'explosion'
        ? 'เตือนภัยวิกฤต! ผลกระทบเชิงลบมากกว่าเชิงบวก เมืองกำลังระเบิด!'
        : 'ยินดีด้วย! เมืองแห่งอนาคตพัฒนาอย่างสมดุล สนุกสนาน และน่าอยู่!',
    );
  };

  const handleProceedToSummary = async () => {
    if (!session) return;
    captureCitySnapshot();
    sound.completeFanfare();
    await persistSession({ ...session, currentStage: 'summary' });
  };

  const currentStage: GameStage = session?.currentStage ?? 'welcome';
  const latestSession = sessions.length > 0 ? sessions[0] : null;
  const currentCauseForModal = session ? CAUSES[session.activeCauseIndex] : undefined;
  const isInspectedTechSelected = Boolean(
    inspectedTech &&
      session &&
      currentCauseForModal &&
      session.selections[currentCauseForModal.id]?.techIds.includes(inspectedTech.id),
  );

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Initial Loading Screen */}
      {bootLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/15 shadow-lg shadow-cyan-500/20 animate-pulse">
            <Cpu className="h-8 w-8 text-cyan-300" />
          </div>
          <h1 className="mt-4 font-display text-xl font-extrabold tracking-widest text-white">
            FUTURE CITY: TECHNOLOGY EVOLUTION
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            กำลังโหลดระบบจำลองเมือง 3 มิติและฐานข้อมูลภายในเครื่อง...
          </p>
        </div>
      )}

      {/* Top Simulation HUD */}
      <TopBar
        session={session}
        metrics={
          liveSimulation?.cityMetrics ?? {
            qualityOfLife: 38,
            economicStability: 36,
            environmentalSustainability: 30,
            techDevelopment: 18,
          }
        }
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenHistory={() => {
          sound.click();
          setHistoryOpen(true);
        }}
        onGoHome={() => {
          sound.click();
          setSession(null);
          setInspectedZone(null);
        }}
        onNavigateStage={handleNavigateStage}
        lastSavedAt={lastSavedAt}
      />

      {/* Main Content Area */}
      <main className="relative flex flex-1 overflow-hidden">
        {/* Persistent 3D Future City Viewport */}
        <div className="relative flex-1 overflow-hidden">
          <FutureCityCanvas
            selectedTechIds={activeCanvasTechIds}
            envScore={activeEnvScore}
            outcomeMode={
              currentStage === 'simulate'
                ? (session?.simulationResult?.outcome ?? null)
                : currentStage === 'welcome'
                  ? 'joyful'
                  : null
            }
            citizenMood={
              currentStage === 'simulate'
                ? (session?.simulationResult?.holisticSummary.citizenMood ?? null)
                : currentStage === 'welcome'
                  ? 'overjoyed'
                  : null
            }
            buildTrigger={buildTrigger}
            showZoneLabels={showZoneLabels}
            onToggleZoneLabels={handleToggleZoneLabels}
            inspectedZone={inspectedZone}
            onSelectZone={(z) => {
              sound.inspectBuilding();
              setInspectedZone(z);
            }}
            interactiveControls={currentStage === 'select' || currentStage === 'simulate'}
            autoRotateDefault={currentStage === 'welcome'}
            showReplayButton={currentStage === 'simulate'}
            onReplayBuild={() => {
              if (session?.simulationResult?.outcome === 'explosion') {
                sound.cityExplosion();
              } else {
                sound.cityCelebration();
              }
              setBuildTrigger((v) => v + 1);
            }}
          />

          {/* Clickable 3D Building / Zone Inspector */}
          {(currentStage === 'select' || currentStage === 'simulate') && (
            <ZoneInspectorCard
              zoneId={inspectedZone}
              selectedTechIds={activeCanvasTechIds}
              onClose={() => setInspectedZone(null)}
              onInspectTech={(t) => {
                sound.click();
                setInspectedTech(t);
              }}
            />
          )}

          {/* Stage 1: Welcome Overlay */}
          {currentStage === 'welcome' && (
            <div className="pointer-events-none absolute inset-0 z-20">
              <WelcomeScreen
                latestSession={latestSession}
                historyCount={sessions.length}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onStartNewGame={handleStartNewGame}
                onContinueSession={handleContinueSession}
                onOpenHistory={() => {
                  sound.click();
                  setHistoryOpen(true);
                }}
              />
            </div>
          )}

          {/* Stage 2: Mission Briefing Overlay */}
          {session && currentStage === 'mission' && (
            <div className="absolute inset-0 z-20">
              <MissionBriefingPanel
                groupName={session.groupName}
                selections={session.selections}
                onStartSelecting={(idx) => {
                  sound.click();
                  persistSession({
                    ...session,
                    currentStage: 'select',
                    activeCauseIndex: idx,
                  });
                }}
              />
            </div>
          )}

          {/* Stage 4: Confirm Review Overlay */}
          {session && currentStage === 'confirm' && (
            <div className="absolute inset-0 z-20">
              <ConfirmReviewPanel
                groupName={session.groupName}
                selections={session.selections}
                uniqueSelectedTechIds={uniqueSelectedTechIds}
                onEditCause={(idx) => {
                  sound.click();
                  persistSession({
                    ...session,
                    currentStage: 'select',
                    activeCauseIndex: idx,
                  });
                }}
                onConfirmAndSimulate={handleConfirmAndSimulate}
              />
            </div>
          )}

          {/* Stage 5: 3D City Simulation Overlay */}
          {session && currentStage === 'simulate' && session.simulationResult && (
            <SimulationStageOverlay
              result={session.simulationResult}
              buildTrigger={buildTrigger}
              hideCitizenCard={Boolean(inspectedZone)}
              onProceedToAnalysis={() => handleNavigateStage('analysis')}
              onEditChoices={() => handleNavigateStage('select')}
            />
          )}

          {/* Stage 6: Impact Analysis Overlay */}
          {session && currentStage === 'analysis' && session.simulationResult && (
            <div className="absolute inset-0 z-20">
              <ImpactAnalysisPanel
                groupName={session.groupName}
                result={session.simulationResult}
                onBackToCity={() => handleNavigateStage('simulate')}
                onProceedToSummary={handleProceedToSummary}
              />
            </div>
          )}

          {/* Stage 7: Summary Dashboard Overlay */}
          {session && currentStage === 'summary' && session.simulationResult && (
            <div className="absolute inset-0 z-20">
              <SummaryDashboard
                session={session}
                citySnapshotUrl={citySnapshotUrl}
                onBackToCity={() => handleNavigateStage('simulate')}
                onBackToAnalysis={() => handleNavigateStage('analysis')}
                onStartNewGame={() => {
                  sound.click();
                  setSession(null);
                  setInspectedZone(null);
                  setCitySnapshotUrl(null);
                }}
              />
            </div>
          )}
        </div>

        {/* Stage 3: Side Technology Selection Drawer (paired live with 3D City!) */}
        {session && currentStage === 'select' && (
          <TechSelectionWorkspace
            activeCauseIndex={session.activeCauseIndex}
            selections={session.selections}
            uniqueSelectedTechIds={uniqueSelectedTechIds}
            onChangeCauseIndex={(idx) => {
              sound.click();
              persistSession({ ...session, activeCauseIndex: idx });
            }}
            onToggleTech={handleToggleTech}
            onUpdateRationale={handleUpdateRationale}
            onInspectTech={(t) => {
              sound.click();
              setInspectedTech(t);
            }}
            onProceedToConfirm={() => handleNavigateStage('confirm')}
          />
        )}
      </main>

      {/* Modals */}
      <TechDetailModal
        tech={inspectedTech}
        isSelectedInCurrentCause={isInspectedTechSelected}
        currentCauseId={currentCauseForModal?.id}
        onToggleSelect={
          session && currentStage === 'select' && currentCauseForModal
            ? (techId) => handleToggleTech(currentCauseForModal.id, techId)
            : undefined
        }
        onClose={() => setInspectedTech(null)}
      />

      <HistoryModal
        open={historyOpen}
        sessions={sessions}
        activeSessionId={session?.id ?? null}
        onClose={() => setHistoryOpen(false)}
        onLoadSession={handleContinueSession}
        onDeleteSession={handleDeleteSession}
        onImportBackup={handleImportBackup}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className="no-print pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-slide-up"
        >
          <div className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-slate-950/92 px-4 py-2 text-xs font-semibold text-cyan-100 shadow-2xl backdrop-blur-md">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
