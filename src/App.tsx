import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Cpu } from 'lucide-react';
import { CAUSES } from './data/causes';
import { DISCOVERY_MISSIONS } from './data/discoveryMissions';
import { TECH_MAP } from './data/technologies';
import {
  createNewSession,
  deleteSessionById,
  getAllSessions,
  getSessionById,
  importBackupSessions,
  loadPreferences,
  savePreferences,
  saveSession,
} from './db/database';
import {
  getUniqueSelectedTechIds,
  runCitySimulation,
  type SimulationLearningContext,
} from './engine/simulationEngine';
import type {
  CauseId,
  CityZoneId,
  GameSession,
  GameStage,
  MissionAnalysisState,
  ReflectionResponses,
  Technology,
} from './types/game';
import { sound } from './utils/soundEffects';
import { FutureCityCanvas } from './components/city3d/FutureCityCanvas';
import { TopBar } from './components/TopBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ObserveCityPanel } from './components/ObserveCityPanel';
import { DiscoverEvidencePanel } from './components/DiscoverEvidencePanel';
import { ThinkCausePanel } from './components/ThinkCausePanel';
import { TechSelectionWorkspace } from './components/TechSelectionWorkspace';
import { ConfirmReviewPanel } from './components/ConfirmReviewPanel';
import { SimulationStageOverlay } from './components/SimulationStageOverlay';
import { ReflectLearningPanel } from './components/ReflectLearningPanel';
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

function buildLearningContext(s: GameSession): SimulationLearningContext {
  return {
    observedHotspots: s.observedHotspots,
    discoveries: s.discoveries,
    analyses: s.analyses,
    reflections: s.reflections,
  };
}

export const App: React.FC = () => {
  const [bootLoading, setBootLoading] = useState(true);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [session, setSession] = useState<GameSession | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [inspectedTech, setInspectedTech] = useState<Technology | null>(null);
  const [inspectedZone, setInspectedZone] = useState<CityZoneId | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<CauseId | null>(null);
  const [showImpactDetail, setShowImpactDetail] = useState(false);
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

  const refreshHistory = useCallback(async () => {
    const list = await getAllSessions();
    setSessions(list);
    return list;
  }, []);

  // Initial local-first boot load + automatic Resume on Page Refresh (PART 6.5)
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

      if (prefs.activeSessionId) {
        try {
          const active = await getSessionById(prefs.activeSessionId);
          if (mounted && active) {
            const needsRecompute =
              active.simulationResult &&
              (active.simulationResult.score.rubric.observation === undefined ||
                !active.simulationResult.holisticSummary?.citizenMood);
            const restored: GameSession = {
              ...active,
              simulationResult: needsRecompute
                ? runCitySimulation(active.selections, buildLearningContext(active))
                : active.simulationResult,
            };
            setSession(restored);
            if (restored.observedHotspots.length > 0) {
              setActiveHotspotId(restored.observedHotspots[restored.observedHotspots.length - 1]);
            }
          }
        } catch {
          // Ignore corrupted activeSessionId cleanly
        }
      }

      window.setTimeout(() => {
        if (mounted) setBootLoading(false);
      }, 380);
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Autosave session whenever it changes
  const persistSession = useCallback(async (next: GameSession) => {
    setSession(next);
    try {
      await saveSession(next);
      setLastSavedAt(Date.now());
      const list = await getAllSessions();
      setSessions(list);
    } catch {
      // Keep UI responsive even if IndexedDB is restricted
    }
  }, []);

  // Elapsed gameplay timer
  const sessionRef = useRef<GameSession | null>(null);
  sessionRef.current = session;

  useEffect(() => {
    const interval = window.setInterval(() => {
      const curr = sessionRef.current;
      if (!curr || curr.currentStage === 'welcome' || curr.currentStage === 'summary') {
        return;
      }
      const nextSeconds = curr.elapsedSeconds + 1;
      const updated = { ...curr, elapsedSeconds: nextSeconds };
      setSession(updated);
      if (nextSeconds % 15 === 0) {
        saveSession(updated).catch(() => {});
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const uniqueSelectedTechIds = useMemo(() => {
    if (!session) return [];
    return getUniqueSelectedTechIds(session.selections);
  }, [session]);

  const liveSimulation = useMemo(() => {
    if (!session) return null;
    return runCitySimulation(session.selections, buildLearningContext(session));
  }, [session]);

  const activeCanvasTechIds = useMemo(() => {
    if (!session || session.currentStage === 'welcome') {
      return DEMO_WELCOME_TECHS;
    }
    return uniqueSelectedTechIds;
  }, [session, uniqueSelectedTechIds]);

  const activeEnvScore = useMemo(() => {
    if (!session || session.currentStage === 'welcome') return 82;
    if (session.currentStage === 'observe') return 42;
    return liveSimulation?.cityMetrics.environmentalSustainability ?? 40;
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

  // ==================== HANDLERS ====================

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
    setShowImpactDetail(false);
    setActiveHotspotId(DISCOVERY_MISSIONS[0].id);
    setCitySnapshotUrl(null);
    await persistSession(fresh);
    showToast(`เริ่มภารกิจสำรวจเมืองสำหรับกลุ่ม "${fresh.groupName}"`);
  };

  const handleContinueSession = (saved: GameSession) => {
    sound.click();
    setInspectedZone(null);
    setShowImpactDetail(false);
    const needsRecompute =
      saved.simulationResult &&
      (saved.simulationResult.score.rubric.observation === undefined ||
        !saved.simulationResult.holisticSummary?.citizenMood);
    const hydratedResult = needsRecompute
      ? runCitySimulation(saved.selections, buildLearningContext(saved))
      : saved.simulationResult;
    const restored: GameSession = {
      ...saved,
      simulationResult: hydratedResult,
      currentStage: saved.currentStage === 'welcome' ? 'observe' : saved.currentStage,
    };
    setSession(restored);
    setActiveHotspotId(
      restored.observedHotspots[restored.observedHotspots.length - 1] ?? DISCOVERY_MISSIONS[0].id,
    );
    savePreferences({ activeSessionId: saved.id });
    setHistoryOpen(false);
    showToast(`โหลดข้อมูลกลุ่ม "${saved.groupName}" สำเร็จ`);
  };

  const handleDeleteSession = async (id: string) => {
    sound.deselectTech();
    await deleteSessionById(id);
    if (session?.id === id) {
      setSession(null);
      setShowImpactDetail(false);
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
    if (stage === 'reflect' || stage === 'summary') {
      captureCitySnapshot();
    }
    setInspectedZone(null);
    setShowImpactDetail(false);
    await persistSession({ ...session, currentStage: stage });
  };

  const handleGoHome = () => {
    sound.click();
    savePreferences({ activeSessionId: null });
    setSession(null);
    setInspectedZone(null);
    setShowImpactDetail(false);
  };

  // STEP 1: OBSERVE — Click hotspot on 3D city or side panel
  const handleSelectHotspot = async (causeId: CauseId) => {
    if (!session) return;
    sound.inspectBuilding();
    setActiveHotspotId(causeId);
    if (!session.observedHotspots.includes(causeId)) {
      const nextObserved = [...session.observedHotspots, causeId];
      await persistSession({ ...session, observedHotspots: nextObserved });
      const mission = DISCOVERY_MISSIONS.find((m) => m.id === causeId);
      if (mission) {
        showToast(`บันทึกการสังเกตจุดที่ ${mission.order} แล้ว (${nextObserved.length}/5)`);
      }
    }
  };

  // STEP 2: DISCOVER — Toggle evidence checkbox or update observation note
  const handleToggleEvidence = async (causeId: CauseId, evidenceId: string) => {
    if (!session) return;
    const prev = session.discoveries[causeId] ?? {
      causeId,
      selectedEvidenceIds: [],
      observationNote: '',
    };
    const exists = prev.selectedEvidenceIds.includes(evidenceId);
    const nextIds = exists
      ? prev.selectedEvidenceIds.filter((id) => id !== evidenceId)
      : [...prev.selectedEvidenceIds, evidenceId];

    if (exists) sound.deselectTech();
    else sound.selectTech();

    await persistSession({
      ...session,
      discoveries: {
        ...session.discoveries,
        [causeId]: {
          ...prev,
          selectedEvidenceIds: nextIds,
        },
      },
    });
  };

  const handleUpdateObservationNote = async (causeId: CauseId, observationNote: string) => {
    if (!session) return;
    const prev = session.discoveries[causeId] ?? {
      causeId,
      selectedEvidenceIds: [],
      observationNote: '',
    };
    await persistSession({
      ...session,
      discoveries: {
        ...session.discoveries,
        [causeId]: {
          ...prev,
          observationNote,
        },
      },
    });
  };

  // STEP 3: THINK — Update factor analysis & reasoning
  const handleUpdateAnalysis = async (
    causeId: CauseId,
    patch: Partial<MissionAnalysisState>,
  ) => {
    if (!session) return;
    const prev = session.analyses[causeId] ?? {
      causeId,
      primaryFactor: null,
      secondaryFactors: [],
      reasoning: '',
      checked: false,
    };
    const nextAnalysis = { ...prev, ...patch };
    if (patch.checked && !prev.checked) {
      sound.selectTech();
      showToast('บันทึกการวิเคราะห์และเปิดสรุปแนวคิดแล้ว');
    }
    await persistSession({
      ...session,
      analyses: {
        ...session.analyses,
        [causeId]: nextAnalysis,
      },
    });
  };

  // STEP 4: SELECT — Toggle technology & rationale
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
      showToast(`ยกเลิก "${tech?.name ?? techId}"`);
    } else {
      sound.selectTech();
      showToast(`เลือก "${tech?.name ?? techId}" สำเร็จ`);
    }

    await persistSession({
      ...session,
      selections: {
        ...session.selections,
        [causeId]: {
          ...prev,
          techIds: nextIds,
        },
      },
    });
  };

  const handleUpdateRationale = async (causeId: CauseId, rationale: string) => {
    if (!session) return;
    const prev = session.selections[causeId] ?? { causeId, techIds: [], rationale: '' };
    await persistSession({
      ...session,
      selections: {
        ...session.selections,
        [causeId]: {
          ...prev,
          rationale,
        },
      },
    });
  };

  // STEP 5: SIMULATE — Confirm & run 3D City Simulation
  const handleConfirmAndSimulate = async () => {
    if (!session) return;
    const result = runCitySimulation(session.selections, buildLearningContext(session));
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
    setShowImpactDetail(false);
    setBuildTrigger((v) => v + 1);
    await persistSession(updated);
    showToast(
      result.outcome === 'explosion'
        ? 'วิกฤตเมืองระเบิด! ผลกระทบเชิงลบมากกว่าเชิงบวก'
        : 'จำลองเมืองสำเร็จ! ผลกระทบเชิงบวกมากกว่าเชิงลบ เมืองพัฒนาอย่างสมดุลและน่าอยู่',
    );
  };

  // STEP 6: REFLECT — Update reflections & recalculate score on submit
  const handleUpdateReflections = async (patch: Partial<ReflectionResponses>) => {
    if (!session) return;
    const nextReflections: ReflectionResponses = {
      ...session.reflections,
      ...patch,
    };
    await persistSession({
      ...session,
      reflections: nextReflections,
    });
  };

  const handleSubmitReflections = async () => {
    if (!session) return;
    sound.completeFanfare();
    const nextReflections: ReflectionResponses = {
      ...session.reflections,
      submitted: true,
    };
    const nextSessionBase: GameSession = {
      ...session,
      reflections: nextReflections,
    };
    const recomputed = runCitySimulation(
      nextSessionBase.selections,
      buildLearningContext(nextSessionBase),
    );
    await persistSession({
      ...nextSessionBase,
      simulationResult: recomputed,
    });
    showToast('บันทึกคำตอบสะท้อนคิดและอัปเดตคะแนนเรียบร้อยแล้ว');
  };

  const handleProceedToSummary = async () => {
    if (!session) return;
    captureCitySnapshot();
    sound.completeFanfare();
    setShowImpactDetail(false);
    const recomputed = runCitySimulation(session.selections, buildLearningContext(session));
    await persistSession({
      ...session,
      currentStage: 'summary',
      simulationResult: recomputed,
    });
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
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#F6F8FC] text-[#1E293B]">
      {/* Initial Light Loading Screen */}
      {bootLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F6F8FC]">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-200 bg-white shadow-md animate-pulse">
            <Cpu className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="mt-4 font-display text-xl font-extrabold tracking-wide text-slate-800">
            FUTURE CITY: TECHNOLOGY EVOLUTION
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            กำลังเตรียมฉากเมือง 3 มิติและฐานข้อมูลการเรียนรู้ภายในเครื่อง...
          </p>
        </div>
      )}

      {/* Clean Light Top Navigation & 6-Step Progress Bar */}
      <TopBar
        session={session}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenHistory={() => {
          sound.click();
          setHistoryOpen(true);
        }}
        onGoHome={handleGoHome}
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
            observeMode={currentStage === 'observe'}
            observedHotspots={session?.observedHotspots ?? []}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={handleSelectHotspot}
            interactiveControls={
              currentStage === 'observe' ||
              currentStage === 'select' ||
              currentStage === 'simulate'
            }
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

          {/* Welcome Screen */}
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

          {/* STEP 2: DISCOVER — Study Past vs Present Evidence */}
          {session && currentStage === 'discover' && (
            <div className="absolute inset-0 z-20">
              <DiscoverEvidencePanel
                activeMissionIndex={session.activeCauseIndex}
                discoveries={session.discoveries}
                onChangeMissionIndex={(idx) => {
                  sound.click();
                  persistSession({ ...session, activeCauseIndex: idx });
                }}
                onToggleEvidence={handleToggleEvidence}
                onUpdateObservationNote={handleUpdateObservationNote}
                onBackToObserve={() => handleNavigateStage('observe')}
                onProceedToThink={() => {
                  sound.click();
                  persistSession({ ...session, currentStage: 'think', activeCauseIndex: 0 });
                }}
              />
            </div>
          )}

          {/* STEP 3: THINK — Analyze Causes & Multi-Factor Connections */}
          {session && currentStage === 'think' && (
            <div className="absolute inset-0 z-20">
              <ThinkCausePanel
                activeMissionIndex={session.activeCauseIndex}
                discoveries={session.discoveries}
                analyses={session.analyses}
                onChangeMissionIndex={(idx) => {
                  sound.click();
                  persistSession({ ...session, activeCauseIndex: idx });
                }}
                onUpdateAnalysis={handleUpdateAnalysis}
                onBackToDiscover={() => handleNavigateStage('discover')}
                onProceedToSelect={() => {
                  sound.click();
                  persistSession({ ...session, currentStage: 'select', activeCauseIndex: 0 });
                }}
              />
            </div>
          )}

          {/* STEP 4B: CONFIRM — Pre-Simulation Review */}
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

          {/* STEP 5: SIMULATE — 3D City Simulation Overlay + 4 Residents Post-Confirmation */}
          {session && currentStage === 'simulate' && session.simulationResult && (
            <SimulationStageOverlay
              result={session.simulationResult}
              buildTrigger={buildTrigger}
              hideCitizenCard={Boolean(inspectedZone)}
              onProceedToReflect={() => handleNavigateStage('reflect')}
              onEditChoices={() => handleNavigateStage('select')}
            />
          )}

          {/* STEP 6: REFLECT — Reflection Questions & Knowledge Summary */}
          {session && currentStage === 'reflect' && session.simulationResult && !showImpactDetail && (
            <div className="absolute inset-0 z-20">
              <ReflectLearningPanel
                groupName={session.groupName}
                reflections={session.reflections}
                result={session.simulationResult}
                onUpdateReflections={handleUpdateReflections}
                onSubmitReflections={handleSubmitReflections}
                onBackToCity={() => handleNavigateStage('simulate')}
                onOpenImpactDetail={() => {
                  sound.click();
                  setShowImpactDetail(true);
                }}
                onProceedToSummary={handleProceedToSummary}
              />
            </div>
          )}

          {/* Detailed Holistic Impact Analysis View (accessible from Reflect & Summary) */}
          {session &&
            (currentStage === 'reflect' || currentStage === 'summary') &&
            session.simulationResult &&
            showImpactDetail && (
              <div className="absolute inset-0 z-20">
                <ImpactAnalysisPanel
                  groupName={session.groupName}
                  result={session.simulationResult}
                  backLabel={
                    currentStage === 'summary'
                      ? 'กลับแดชบอร์ดสรุปผล'
                      : 'กลับหน้าสะท้อนการเรียนรู้'
                  }
                  onBack={() => {
                    sound.click();
                    setShowImpactDetail(false);
                  }}
                  onProceedToSummary={handleProceedToSummary}
                />
              </div>
            )}

          {/* STEP 6B: SUMMARY DASHBOARD */}
          {session && currentStage === 'summary' && session.simulationResult && !showImpactDetail && (
            <div className="absolute inset-0 z-20">
              <SummaryDashboard
                session={session}
                citySnapshotUrl={citySnapshotUrl}
                onBackToCity={() => handleNavigateStage('simulate')}
                onBackToReflect={() => handleNavigateStage('reflect')}
                onOpenImpactDetail={() => {
                  sound.click();
                  setShowImpactDetail(true);
                }}
                onStartNewGame={() => {
                  sound.click();
                  savePreferences({ activeSessionId: null });
                  setSession(null);
                  setInspectedZone(null);
                  setShowImpactDetail(false);
                  setCitySnapshotUrl(null);
                }}
              />
            </div>
          )}
        </div>

        {/* STEP 1: OBSERVE — Side Observation Panel paired live with 3D City Hotspots */}
        {session && currentStage === 'observe' && (
          <ObserveCityPanel
            groupName={session.groupName}
            observedHotspots={session.observedHotspots}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={handleSelectHotspot}
            onProceedToDiscover={() => {
              sound.click();
              persistSession({ ...session, currentStage: 'discover', activeCauseIndex: 0 });
            }}
          />
        )}

        {/* STEP 4: SELECT — Side Technology Selection Drawer paired live with 3D City */}
        {session && currentStage === 'select' && (
          <TechSelectionWorkspace
            activeCauseIndex={session.activeCauseIndex}
            selections={session.selections}
            analyses={session.analyses}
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

      {/* Light Theme Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className="no-print pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-slide-up"
        >
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-xs font-semibold text-slate-800 shadow-lg backdrop-blur-md">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
