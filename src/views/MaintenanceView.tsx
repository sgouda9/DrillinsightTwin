import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Filter,
  PlusCircle,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  AlertSeverity,
  AlertStatus,
  EquipmentAlert,
  MaintenanceEntry,
  MaintenanceEventType,
  RigSummary,
} from '../types';
import { Sparkline } from '../components/Charts';
import { StatusBadge } from '../components/StatusBadge';

interface MaintenanceViewProps {
  rigs: RigSummary[];
  selectedRig: RigSummary;
  alerts: EquipmentAlert[];
  onUpdateAlertStatus: (alertId: string, newStatus: AlertStatus, owner?: string) => void;
  maintenanceLogs: MaintenanceEntry[];
  onAddMaintenanceEntry: (entry: Omit<MaintenanceEntry, 'id' | 'source'>) => void;
  prefillPumpId?: string;
  prefillComponentId?: string;
  initialSeverityFilter?: 'all' | 'urgent' | 'attention';
  onReturnToComponent: (rigId: string, pumpId: string, componentId: string) => void;
}

type MaintSubTab = 'alerts' | 'log-entry' | 'history';

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  rigs,
  selectedRig,
  alerts,
  onUpdateAlertStatus,
  maintenanceLogs,
  onAddMaintenanceEntry,
  prefillPumpId,
  prefillComponentId,
  initialSeverityFilter = 'all',
  onReturnToComponent,
}) => {
  const [subTab, setSubTab] = useState<MaintSubTab>(
    prefillComponentId ? 'log-entry' : 'alerts'
  );
  const [rigFilter, setRigFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>(initialSeverityFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | AlertStatus>('all');
  const [selectedAlertId, setSelectedAlertId] = useState<string>(alerts[0]?.id ?? '');

  // Field Maintenance Form State
  const defaultPump =
    selectedRig.mudPumps.find((p) => p.id === prefillPumpId) ??
    selectedRig.mudPumps.find((p) => p.id === 'falcon-mp02') ??
    selectedRig.mudPumps[0];
  const defaultComp =
    defaultPump?.components.find((c) => c.id === prefillComponentId) ??
    defaultPump?.components[0];

  const [formRigId, setFormRigId] = useState<string>(selectedRig.id);
  const formRig = rigs.find((r) => r.id === formRigId) ?? selectedRig;
  const [formPumpId, setFormPumpId] = useState<string>(defaultPump?.id ?? '');
  const formPump = formRig.mudPumps.find((p) => p.id === formPumpId) ?? formRig.mudPumps[0];
  const [formComponentId, setFormComponentId] = useState<string>(defaultComp?.id ?? '');
  const formComp =
    formPump?.components.find((c) => c.id === formComponentId) ?? formPump?.components[0];

  const [eventType, setEventType] = useState<MaintenanceEventType>('Replacement');
  const [isReplacement, setIsReplacement] = useState<boolean>(true);
  const [opHoursInput, setOpHoursInput] = useState<string>(
    String(formPump?.operatingHoursTotal ?? 14280)
  );
  const [eventTime, setEventTime] = useState<string>('2026-12-01 14:25 CST');
  const [technician, setTechnician] = useState<string>('R. Vance');
  const [notes, setNotes] = useState<string>(
    'Pulled Cyl #2 discharge valve & seat during bit check; elastomer cut found, installed new API-7 kit.'
  );
  const [attachPhoto, setAttachPhoto] = useState<boolean>(true);
  const [savedBanner, setSavedBanner] = useState<{
    rigId: string;
    pumpId: string;
    componentId: string;
    componentName: string;
    resetHrs: boolean;
  } | null>(null);
  const [alertFeedbackMsg, setAlertFeedbackMsg] = useState<string | null>(null);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (rigFilter !== 'all' && a.rigId !== rigFilter) return false;
      if (classFilter !== 'all' && a.equipmentClass !== classFilter) return false;
      if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      return true;
    });
  }, [alerts, rigFilter, classFilter, severityFilter, statusFilter]);

  const selectedAlert =
    filteredAlerts.find((a) => a.id === selectedAlertId) ??
    filteredAlerts[0] ??
    alerts[0];

  const openCount = alerts.filter((a) => a.status === 'Open').length;
  const ackCount = alerts.filter((a) => a.status === 'Acknowledged').length;
  const woCount = alerts.filter((a) => a.status === 'Work Order Drafted').length;

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPump || !formComp) return;

    onAddMaintenanceEntry({
      rigId: formRig.id,
      rigName: formRig.name,
      pumpId: formPump.id,
      pumpName: formPump.name,
      componentId: formComp.id,
      componentName: formComp.name,
      eventType,
      isReplacement,
      operatingHoursAtEvent: Number(opHoursInput) || formPump.operatingHoursTotal,
      timestamp: eventTime,
      technician,
      notes: notes.trim() || `${eventType} logged locally.`,
      photoLabel: attachPhoto ? `${formComp.partCode.toLowerCase()}_field_check.jpg` : undefined,
    });

    setSavedBanner({
      rigId: formRig.id,
      pumpId: formPump.id,
      componentId: formComp.id,
      componentName: formComp.name,
      resetHrs: isReplacement,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header + Modular Sub-Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            Alerts, Triage &amp; Field Maintenance
          </h1>
          <p className="text-xs text-slate-600">
            Local prototype workflow — no live CMMS dispatch or PLC setpoints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-300 bg-white p-1 text-xs shadow-xs">
            <button
              onClick={() => setSubTab('alerts')}
              className={`px-3.5 py-2 rounded-lg font-bold inline-flex items-center gap-1.5 transition-all ${
                subTab === 'alerts'
                  ? 'bg-[#0B2545] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>Alert Queue ({filteredAlerts.length})</span>
            </button>
            <button
              onClick={() => setSubTab('log-entry')}
              className={`px-3.5 py-2 rounded-lg font-bold inline-flex items-center gap-1.5 transition-all ${
                subTab === 'log-entry'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Log Field Work</span>
            </button>
            <button
              onClick={() => setSubTab('history')}
              className={`px-3.5 py-2 rounded-lg font-bold inline-flex items-center gap-1.5 transition-all ${
                subTab === 'history'
                  ? 'bg-[#0B2545] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Service History ({maintenanceLogs.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-slate-600">Open Alerts</span>
          <span className="font-mono-num font-bold text-base text-amber-700">{openCount}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-slate-600">Acknowledged</span>
          <span className="font-mono-num font-bold text-base text-slate-900">{ackCount}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-slate-600">Local Draft WOs</span>
          <span className="font-mono-num font-bold text-base text-blue-700">{woCount}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-slate-600">Logged Events</span>
          <span className="font-mono-num font-bold text-base text-emerald-700">{maintenanceLogs.length}</span>
        </div>
      </div>

      {/* Saved Confirmation Banner */}
      {savedBanner && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Saved locally:</strong> {savedBanner.componentName}.{' '}
              {savedBanner.resetHrs
                ? 'Op hrs reset to 0 · RUL band updated.'
                : 'Added to component timeline.'}
            </span>
          </div>
          <button
            onClick={() =>
              onReturnToComponent(savedBanner.rigId, savedBanner.pumpId, savedBanner.componentId)
            }
            className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>View Updated Component Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* MODULE 1: ALERT QUEUE & TRIAGE INSPECTOR */}
      {subTab === 'alerts' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Alert Queue</h2>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={rigFilter}
                  onChange={(e) => setRigFilter(e.target.value)}
                  className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                  aria-label="Filter alerts by rig"
                >
                  <option value="all">All Rigs</option>
                  {rigs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                  aria-label="Filter alerts by equipment class"
                >
                  <option value="all">All Classes</option>
                  <option value="Mud Pump">Mud Pump</option>
                  <option value="Top Drive">Top Drive</option>
                  <option value="HP Piping">HP Piping</option>
                </select>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value as 'all' | AlertSeverity)}
                  className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                  aria-label="Filter alerts by severity"
                >
                  <option value="all">All Severities</option>
                  <option value="urgent">Urgent</option>
                  <option value="attention">Needs Attention</option>
                  <option value="info">Info</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | AlertStatus)}
                  className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                  aria-label="Filter alerts by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="Work Order Drafted">Work Order Drafted</option>
                  <option value="Deferred">Deferred</option>
                  <option value="False Alarm">False Alarm</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                    <th className="py-2 px-3">Severity</th>
                    <th className="py-2 px-3">Rig / Equipment</th>
                    <th className="py-2 px-3">Suspected Issue</th>
                    <th className="py-2 px-3 text-right">Conf.</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAlerts.map((al) => {
                    const isSel = selectedAlert?.id === al.id;
                    return (
                      <tr
                        key={al.id}
                        onClick={() => {
                          setSelectedAlertId(al.id);
                          setAlertFeedbackMsg(null);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSel ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2.5 px-3">
                          <StatusBadge status={al.severity} size="xs" />
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">{al.rigName}</div>
                          <div className="text-[11px] text-slate-500">
                            {al.equipmentName} · {al.timeRaised.split(' ')[1]}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">{al.suspectedIssue}</div>
                          <div className="text-[10.5px] text-slate-500">{al.owner}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                          {al.confidencePct}%
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700 whitespace-nowrap">
                            {al.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAlerts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No alerts match selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Focused Alert Inspector */}
          <div className="xl:col-span-5">
            {selectedAlert && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono-num font-bold text-slate-500">
                        {selectedAlert.id}
                      </span>
                      <StatusBadge status={selectedAlert.severity} size="xs" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">
                      {selectedAlert.rigName} · {selectedAlert.equipmentName}
                    </h3>
                    <div className="text-xs font-medium text-slate-700">
                      {selectedAlert.suspectedIssue}
                    </div>
                  </div>
                  <div className="text-right text-[11px] font-mono-num text-slate-500 shrink-0">
                    <div>{selectedAlert.timeRaised}</div>
                    <div>Conf: {selectedAlert.confidencePct}%</div>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{selectedAlert.explanation}</p>

                <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      Signal Trend ({selectedAlert.trendUnit})
                    </div>
                    <div className="text-xs font-mono-num font-bold text-slate-900">
                      Latest: {selectedAlert.trendSnippet[selectedAlert.trendSnippet.length - 1]}{' '}
                      {selectedAlert.trendUnit}
                    </div>
                  </div>
                  <Sparkline
                    values={selectedAlert.trendSnippet}
                    color={selectedAlert.severity === 'urgent' ? '#dc2626' : '#d97706'}
                    width={130}
                    height={36}
                  />
                </div>

                <div className="p-2.5 rounded bg-blue-50 border border-blue-200 text-xs text-blue-950">
                  <span className="font-semibold">Next Step: </span>
                  {selectedAlert.suggestedNextStep}
                </div>

                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Recent Context
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {selectedAlert.recentEvents.map((ev) => (
                      <li key={ev}>{ev}</li>
                    ))}
                  </ul>
                </div>

                {/* Triage Actions */}
                <div className="pt-2.5 border-t border-slate-100 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onUpdateAlertStatus(selectedAlert.id, 'Acknowledged', 'K. Alvarez');
                        setAlertFeedbackMsg(`${selectedAlert.id} acknowledged locally.`);
                      }}
                      className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      Acknowledge
                    </button>
                    <button
                      onClick={() => {
                        onUpdateAlertStatus(selectedAlert.id, 'Work Order Drafted', 'R. Vance');
                        setAlertFeedbackMsg(`Local WO draft created for ${selectedAlert.id}.`);
                      }}
                      className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      Create Work Order
                    </button>
                    <button
                      onClick={() => {
                        onUpdateAlertStatus(selectedAlert.id, 'Deferred');
                        setAlertFeedbackMsg(`${selectedAlert.id} deferred.`);
                      }}
                      className="px-3 py-1.5 rounded bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Defer</span>
                    </button>
                    <button
                      onClick={() => {
                        onUpdateAlertStatus(selectedAlert.id, 'False Alarm');
                        setAlertFeedbackMsg(`${selectedAlert.id} marked False Alarm.`);
                      }}
                      className="px-3 py-1.5 rounded bg-white border border-red-200 hover:bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>False Alarm</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {selectedAlert.pumpId && selectedAlert.componentId && (
                      <button
                        onClick={() =>
                          onReturnToComponent(
                            selectedAlert.rigId,
                            selectedAlert.pumpId!,
                            selectedAlert.componentId!
                          )
                        }
                        className="text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Inspect Component →
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (selectedAlert.pumpId && selectedAlert.componentId) {
                          setFormRigId(selectedAlert.rigId);
                          setFormPumpId(selectedAlert.pumpId);
                          setFormComponentId(selectedAlert.componentId);
                        }
                        setSubTab('log-entry');
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:underline ml-auto"
                    >
                      Log Field Repair →
                    </button>
                  </div>
                  {alertFeedbackMsg && (
                    <div className="text-[11px] text-emerald-700 font-medium">{alertFeedbackMsg}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODULE 2: QUICK FIELD MAINTENANCE ENTRY */}
      {subTab === 'log-entry' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleSaveMaintenance}
            className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>Quick Field Maintenance Entry</span>
                </h2>
                <p className="text-[11px] text-slate-500">
                  Designed for <span className="font-semibold">&lt;20s</span> rig-floor logging of fluid-end swaps missed by enterprise CMMS.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-500">Quick Preset:</span>
                <button
                  type="button"
                  onClick={() => {
                    setFormRigId('rig-falcon-07');
                    setFormPumpId('falcon-mp02');
                    setFormComponentId('mp02-cyl2-valve');
                    setEventType('Replacement');
                    setIsReplacement(true);
                    setNotes('Pulled Cyl #2 discharge valve & seat; installed fresh API-7 kit.');
                  }}
                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                >
                  Cyl #2 Valve Swap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormRigId('rig-falcon-07');
                    setFormPumpId('falcon-mp02');
                    setFormComponentId('mp02-cyl3-liner');
                    setEventType('Inspection');
                    setIsReplacement(false);
                    setNotes('Bore gauge check on Cyl #3 chrome-iron liner during connection.');
                  }}
                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                >
                  Liner Gauge Check
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Rig</label>
                <select
                  value={formRigId}
                  onChange={(e) => {
                    const nextRig = rigs.find((r) => r.id === e.target.value);
                    setFormRigId(e.target.value);
                    if (nextRig?.mudPumps[0]) {
                      setFormPumpId(nextRig.mudPumps[0].id);
                      setOpHoursInput(String(nextRig.mudPumps[0].operatingHoursTotal));
                      if (nextRig.mudPumps[0].components[0]) {
                        setFormComponentId(nextRig.mudPumps[0].components[0].id);
                      }
                    }
                  }}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 bg-white"
                >
                  {rigs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Mud Pump</label>
                <select
                  value={formPump?.id ?? ''}
                  onChange={(e) => {
                    const nextP = formRig.mudPumps.find((p) => p.id === e.target.value);
                    setFormPumpId(e.target.value);
                    if (nextP) {
                      setOpHoursInput(String(nextP.operatingHoursTotal));
                      if (nextP.components[0]) setFormComponentId(nextP.components[0].id);
                    }
                  }}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 bg-white"
                >
                  {formRig.mudPumps.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.tag})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Component</label>
                <select
                  value={formComp?.id ?? ''}
                  onChange={(e) => setFormComponentId(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 bg-white"
                >
                  {formPump?.components.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.operatingHoursSinceReplacement}h)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => {
                    const v = e.target.value as MaintenanceEventType;
                    setEventType(v);
                    setIsReplacement(v === 'Replacement');
                  }}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 bg-white"
                >
                  <option value="Replacement">Replacement</option>
                  <option value="Inspection">Inspection</option>
                  <option value="Adjustment">Adjustment</option>
                  <option value="Lube / Fluid Service">Lube / Fluid Service</option>
                  <option value="Washout Repair">Washout Repair</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Component Hour Counter Action
                </label>
                <div className="flex rounded border border-slate-300 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsReplacement(true)}
                    className={`flex-1 py-2 text-xs font-semibold ${
                      isReplacement ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    Replacement (Resets Hrs)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsReplacement(false)}
                    className={`flex-1 py-2 text-xs font-semibold ${
                      !isReplacement ? 'bg-slate-800 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    Adjust / Inspect
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Pump Op Hours
                </label>
                <input
                  type="number"
                  value={opHoursInput}
                  onChange={(e) => setOpHoursInput(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Event Time (Sim)
                </label>
                <input
                  type="text"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2.5 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Crew / Mechanic
                </label>
                <input
                  type="text"
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  className="w-full border border-slate-300 rounded px-2.5 py-2"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Field Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-slate-300 rounded px-2.5 py-2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={attachPhoto}
                  onChange={(e) => setAttachPhoto(e.target.checked)}
                />
                <Camera className="w-3.5 h-3.5 text-slate-500" />
                <span>Attach inspection photo placeholder</span>
                {attachPhoto && (
                  <span className="text-[11px] font-mono-num text-blue-700">
                    ({formComp?.partCode.toLowerCase()}_field_check.jpg)
                  </span>
                )}
              </label>

              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Save Maintenance Entry (Local Prototype)
              </button>
            </div>
          </form>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Prototype Workflow Boundary</span>
            </div>
            <ul className="space-y-2 text-slate-700 list-disc pl-4">
              <li>Updates component operating-hours-since-replacement locally in session memory.</li>
              <li>Appends event marker to the Mud-Pump component timeline &amp; service history.</li>
              <li>Does <strong>not</strong> dispatch live SAP/Maximo work orders or alter PLC setpoints.</li>
            </ul>
          </div>
        </div>
      )}

      {/* MODULE 3: SERVICE HISTORY TABLE */}
      {subTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Component Maintenance &amp; Replacement Records ({maintenanceLogs.length})
            </h2>
            <button
              onClick={() => setSubTab('log-entry')}
              className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              + New Field Entry
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Rig / Pump</th>
                  <th className="py-2.5 px-3">Component</th>
                  <th className="py-2.5 px-3">Event</th>
                  <th className="py-2.5 px-3 text-right">Pump Hrs</th>
                  <th className="py-2.5 px-3">Timestamp / Tech</th>
                  <th className="py-2.5 px-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {maintenanceLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 align-top">
                    <td className="py-2.5 px-3 font-mono-num font-semibold text-slate-600">{log.id}</td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{log.rigName}</div>
                      <div className="text-[11px] text-slate-500">{log.pumpName}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{log.componentName}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                          log.isReplacement
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.eventType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                      {log.operatingHoursAtEvent.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-[11px] text-slate-600">
                      <div>{log.timestamp}</div>
                      <div>{log.technician}</div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 max-w-xs">{log.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
