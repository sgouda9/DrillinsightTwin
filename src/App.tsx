import React, { useEffect, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_FEEDBACK_QUEUE,
  INITIAL_MAINTENANCE_LOGS,
  INITIAL_RIGS,
  SIMULATED_NOW,
} from './data/mockData';
import {
  AlertStatus,
  EquipmentAlert,
  HealthStatus,
  MaintenanceEntry,
  ModelFeedbackEntry,
  NavTab,
  RigSummary,
} from './types';
import { Shell } from './components/Shell';
import { FleetOverviewView } from './views/FleetOverviewView';
import { RigTwinView } from './views/RigTwinView';
import { EquipmentHealthView } from './views/EquipmentHealthView';
import { MaintenanceView } from './views/MaintenanceView';
import { DataQualityView } from './views/DataQualityView';
import { ModelInsightsView } from './views/ModelInsightsView';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('fleet');
  const [rigs, setRigs] = useState<RigSummary[]>(INITIAL_RIGS);
  const [selectedRigId, setSelectedRigId] = useState<string>('rig-falcon-07');
  const [selectedPumpId, setSelectedPumpId] = useState<string>('falcon-mp02');
  const [selectedComponentId, setSelectedComponentId] = useState<string>('mp02-cyl2-valve');
  const [alerts, setAlerts] = useState<EquipmentAlert[]>(INITIAL_ALERTS);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceEntry[]>(
    INITIAL_MAINTENANCE_LOGS
  );
  const [feedbackQueue, setFeedbackQueue] = useState<ModelFeedbackEntry[]>(
    INITIAL_FEEDBACK_QUEUE
  );
  const [replacedComponentIds, setReplacedComponentIds] = useState<Set<string>>(new Set());
  const [userRole, setUserRole] = useState<string>('Reliability Lead');
  const [alertSeverityPrefill, setAlertSeverityPrefill] = useState<'all' | 'urgent' | 'attention'>(
    'all'
  );
  const [maintPrefill, setMaintPrefill] = useState<{ pumpId?: string; componentId?: string }>({});
  const [simRunning, setSimRunning] = useState<boolean>(true);
  const [simTick, setSimTick] = useState<number>(0);

  useEffect(() => {
    if (!simRunning) return;
    const id = window.setInterval(() => {
      setSimTick((t) => (t + 1) % 1000);
    }, 2500);
    return () => window.clearInterval(id);
  }, [simRunning]);

  const baseSelectedRig = rigs.find((r) => r.id === selectedRigId) ?? rigs[0];
  const selectedRig: RigSummary = simRunning
    ? {
        ...baseSelectedRig,
        mudPumps: baseSelectedRig.mudPumps.map((p) => {
          if (p.currentSpm === 0) return p;
          const jitter = Math.sin(simTick * 1.3);
          return {
            ...p,
            dischargePressurePsi: Math.round(p.dischargePressurePsi + jitter * 18),
            motorCurrentA: Math.round(p.motorCurrentA + jitter * 4),
            vibrationMmS: Number((p.vibrationMmS + jitter * 0.1).toFixed(1)),
          };
        }),
      }
    : baseSelectedRig;

  const handleSelectRig = (rigId: string) => {
    setSelectedRigId(rigId);
    const nextRig = rigs.find((r) => r.id === rigId);
    if (nextRig) {
      const targetPump =
        nextRig.mudPumps.find((p) => p.status === 'urgent' || p.status === 'attention') ??
        nextRig.mudPumps[0];
      if (targetPump) {
        setSelectedPumpId(targetPump.id);
        if (targetPump.components[0]) {
          setSelectedComponentId(targetPump.components[0].id);
        }
      }
    }
  };

  const handleOpenRigTwin = (rigId: string) => {
    handleSelectRig(rigId);
    setActiveTab('rig-twin');
  };

  const handleSelectPumpAndComponent = (
    rigId: string,
    pumpId: string,
    componentId?: string
  ) => {
    setSelectedRigId(rigId);
    setSelectedPumpId(pumpId);
    const r = rigs.find((x) => x.id === rigId);
    const p = r?.mudPumps.find((x) => x.id === pumpId);
    if (componentId) {
      setSelectedComponentId(componentId);
    } else if (p?.components[0]) {
      setSelectedComponentId(p.components[0].id);
    }
  };

  const handleUpdateAlertStatus = (
    alertId: string,
    newStatus: AlertStatus,
    owner?: string
  ) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status: newStatus,
              owner: owner ?? a.owner,
              recentEvents: [
                `${SIMULATED_NOW} — Status changed to "${newStatus}" locally`,
                ...a.recentEvents,
              ],
            }
          : a
      )
    );
  };

  const handleAddMaintenanceEntry = (entry: Omit<MaintenanceEntry, 'id' | 'source'>) => {
    const newId = `MNT-${900 + maintenanceLogs.length}`;
    const fullEntry: MaintenanceEntry = {
      ...entry,
      id: newId,
      source: 'Field Log (Prototype)',
    };
    setMaintenanceLogs((prev) => [fullEntry, ...prev]);

    if (entry.isReplacement) {
      setReplacedComponentIds((prev) => {
        const next = new Set(prev);
        next.add(entry.componentId);
        return next;
      });

      setRigs((prevRigs) =>
        prevRigs.map((r) => {
          if (r.id !== entry.rigId) return r;
          const updatedPumps = r.mudPumps.map((p) => {
            if (p.id !== entry.pumpId) return p;
            const updatedComps = p.components.map((c) => {
              if (c.id !== entry.componentId) return c;
              return {
                ...c,
                status: 'normal' as const,
                conditionScore: 96,
                operatingHoursSinceReplacement: 0,
                lastReplacementDate: entry.timestamp.split(' ')[0],
                lastReplacedBy: entry.technician,
                prediction: {
                  ...c.prediction,
                  whatMayHappen:
                    'Newly replaced component logged in field prototype; wear clock reset to 0 op hrs.',
                  remainingLifeMinHrs: Math.round(c.ratedLifeHours * 0.8),
                  remainingLifeMaxHrs: c.ratedLifeHours,
                  horizonRisk72hPct: 2,
                  horizonRisk7dPct: 4,
                  horizonRisk14dPct: 8,
                  confidenceLabel: 'High' as const,
                  confidencePct: 90,
                  suggestedAction: 'Continue routine visual tour checks after break-in.',
                },
              };
            });

            const anyUrgent = updatedComps.some((c) => c.status === 'urgent');
            const anyAttn = updatedComps.some((c) => c.status === 'attention');
            const nextPumpStatus: HealthStatus = anyUrgent
              ? 'urgent'
              : anyAttn
              ? 'attention'
              : 'normal';
            const avgScore = Math.round(
              updatedComps.reduce((acc, c) => acc + c.conditionScore, 0) / updatedComps.length
            );
            return {
              ...p,
              status: nextPumpStatus,
              conditionScore: avgScore,
              vibrationMmS: nextPumpStatus === 'normal' ? 2.5 : p.vibrationMmS,
              components: updatedComps,
            };
          });

          const pumpHasIssue = updatedPumps.some(
            (p) => p.status === 'urgent' || p.status === 'attention'
          );
          return {
            ...r,
            mudPumps: updatedPumps,
            unusualBehaviorFlag: pumpHasIssue && r.unusualBehaviorFlag,
          };
        })
      );
    }
  };

  const handleAddFeedback = (
    entry: Omit<ModelFeedbackEntry, 'id' | 'timestamp' | 'reviewStatus'>
  ) => {
    const nextItem: ModelFeedbackEntry = {
      ...entry,
      id: `FB-${105 + feedbackQueue.length}`,
      timestamp: SIMULATED_NOW,
      reviewStatus: 'Pending Reliability Review',
    };
    setFeedbackQueue((prev) => [nextItem, ...prev]);
  };

  return (
    <Shell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setAlertSeverityPrefill('all');
        setActiveTab(tab);
      }}
      rigs={rigs}
      selectedRig={selectedRig}
      onSelectRig={handleSelectRig}
      onSelectPumpAndComponent={handleSelectPumpAndComponent}
      alerts={alerts}
      userRole={userRole}
      onChangeUserRole={setUserRole}
      simRunning={simRunning}
      onToggleSim={() => setSimRunning((v) => !v)}
    >
      {activeTab === 'fleet' && (
        <FleetOverviewView
          rigs={rigs}
          alerts={alerts}
          maintenanceLogs={maintenanceLogs}
          onOpenRigTwin={handleOpenRigTwin}
          onNavigateTab={(tab, opts) => {
            if (opts?.alertSeverityFilter) {
              setAlertSeverityPrefill(opts.alertSeverityFilter);
            }
            setActiveTab(tab);
          }}
        />
      )}

      {activeTab === 'rig-twin' && (
        <RigTwinView
          rig={selectedRig}
          alerts={alerts}
          onInspectMudPump={(pumpId) => {
            handleSelectPumpAndComponent(selectedRig.id, pumpId);
            setActiveTab('equipment-health');
          }}
          onNavigateAlerts={() => setActiveTab('maintenance')}
        />
      )}

      {activeTab === 'equipment-health' && (
        <EquipmentHealthView
          rig={selectedRig}
          selectedPumpId={selectedPumpId}
          onSelectPumpId={setSelectedPumpId}
          selectedComponentId={selectedComponentId}
          onSelectComponentId={setSelectedComponentId}
          maintenanceLogs={maintenanceLogs}
          replacedComponentIds={replacedComponentIds}
          onOpenMaintenanceEntry={(pumpId, componentId) => {
            setMaintPrefill({ pumpId, componentId });
            setActiveTab('maintenance');
          }}
          onOpenDataQuality={() => setActiveTab('data-quality')}
        />
      )}

      {activeTab === 'maintenance' && (
        <MaintenanceView
          rigs={rigs}
          selectedRig={selectedRig}
          alerts={alerts}
          onUpdateAlertStatus={handleUpdateAlertStatus}
          maintenanceLogs={maintenanceLogs}
          onAddMaintenanceEntry={handleAddMaintenanceEntry}
          prefillPumpId={maintPrefill.pumpId}
          prefillComponentId={maintPrefill.componentId}
          initialSeverityFilter={alertSeverityPrefill}
          onReturnToComponent={(rigId, pumpId, componentId) => {
            handleSelectPumpAndComponent(rigId, pumpId, componentId);
            setActiveTab('equipment-health');
          }}
        />
      )}

      {activeTab === 'data-quality' && (
        <DataQualityView
          rig={selectedRig}
          onInspectComponent={(pumpId, componentId) => {
            handleSelectPumpAndComponent(selectedRig.id, pumpId, componentId);
            setActiveTab('equipment-health');
          }}
        />
      )}

      {activeTab === 'model-insights' && (
        <ModelInsightsView
          rig={selectedRig}
          alerts={alerts}
          feedbackQueue={feedbackQueue}
          onAddFeedback={handleAddFeedback}
          replacedComponentIds={replacedComponentIds}
        />
      )}
    </Shell>
  );
}

export default App;
