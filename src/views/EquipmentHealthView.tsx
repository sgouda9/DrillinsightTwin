import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Database,
  FileCheck2,
  Gauge,
  History,
  Info,
  ShieldCheck,
  TrendingDown,
  Wrench,
} from 'lucide-react';
import { generateComponentTelemetry } from '../data/mockData';
import {
  MaintenanceEntry,
  MudPump,
  PumpComponent,
  RigSummary,
} from '../types';
import { MudPumpSchematicSvg } from '../components/MudPumpSchematicSvg';
import { RiskHorizonChart, SensorTrendChart } from '../components/Charts';
import { StatusBadge } from '../components/StatusBadge';

interface EquipmentHealthViewProps {
  rig: RigSummary;
  selectedPumpId: string;
  onSelectPumpId: (pumpId: string) => void;
  selectedComponentId: string;
  onSelectComponentId: (componentId: string) => void;
  maintenanceLogs: MaintenanceEntry[];
  replacedComponentIds: Set<string>;
  onOpenMaintenanceEntry: (pumpId: string, componentId: string) => void;
  onOpenDataQuality: () => void;
}

export const EquipmentHealthView: React.FC<EquipmentHealthViewProps> = ({
  rig,
  selectedPumpId,
  onSelectPumpId,
  selectedComponentId,
  onSelectComponentId,
  maintenanceLogs,
  replacedComponentIds,
  onOpenMaintenanceEntry,
  onOpenDataQuality,
}) => {
  const [timeRange, setTimeRange] = useState<'48h' | '7d' | '14d' | '21d'>('21d');
  const [horizon, setHorizon] = useState<'72h' | '7d' | '14d'>('7d');

  const selectedPump: MudPump =
    rig.mudPumps.find((p) => p.id === selectedPumpId) ?? rig.mudPumps[0];

  const selectedComponent: PumpComponent =
    selectedPump.components.find((c) => c.id === selectedComponentId) ??
    selectedPump.components[0];

  const fullTelemetry = useMemo(
    () =>
      generateComponentTelemetry(
        selectedPump.id,
        selectedComponent.id,
        replacedComponentIds.has(selectedComponent.id)
      ),
    [selectedPump.id, selectedComponent.id, replacedComponentIds]
  );

  const slicedTelemetry = useMemo(() => {
    const cutoff =
      timeRange === '48h' ? -2 : timeRange === '7d' ? -7 : timeRange === '14d' ? -14 : -21;
    return fullTelemetry.filter((pt) => pt.dayOffset >= cutoff);
  }, [fullTelemetry, timeRange]);

  const componentLogs = useMemo(
    () =>
      maintenanceLogs.filter(
        (m) =>
          m.rigId === rig.id &&
          (m.componentId === selectedComponent.id || m.pumpId === selectedPump.id)
      ),
    [maintenanceLogs, rig.id, selectedComponent.id, selectedPump.id]
  );

  return (
    <div className="space-y-4">
      {/* Top Pump Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            Mud-Pump Health &amp; Component RUL — {rig.name}
          </h1>
          <p className="text-xs text-slate-600">
            Mode-conditioned rule-physics demo model · Advisory RUL bands &amp; vibration/pressure diagnostics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {rig.mudPumps.map((pump) => {
            const active = pump.id === selectedPump.id;
            return (
              <button
                key={pump.id}
                onClick={() => {
                  onSelectPumpId(pump.id);
                  if (pump.components[0]) onSelectComponentId(pump.components[0].id);
                }}
                className={`px-3 py-2 rounded-md border text-left transition-colors flex items-center gap-3 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>{pump.name}</span>
                    <span className={`text-[10px] font-mono-num ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                      ({pump.role})
                    </span>
                  </div>
                  <div className={`text-[11px] font-mono-num ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    Score {pump.conditionScore}/100 · {pump.currentSpm} SPM
                  </div>
                </div>
                <StatusBadge status={pump.status} size="xs" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Pump Summary Bar + Contributing Data Sources */}
      <div className="metallic-card border rounded-xl p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 min-w-0">
            <div className="text-xs text-slate-600 font-medium">Pump Condition Score</div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-bold font-mono-num text-slate-900">
                {selectedPump.conditionScore}
              </span>
              <span className="text-xs text-slate-500">/ 100</span>
            </div>
            <div className="mt-1 overflow-hidden">
              <StatusBadge status={selectedPump.status} size="xs" />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-600 font-medium">Pump Op Hours</div>
            <div className="text-base font-bold font-mono-num text-slate-900 mt-0.5">
              {selectedPump.operatingHoursTotal.toLocaleString()} hrs
            </div>
            <div className="text-[11px] text-slate-600 font-mono-num">
              {selectedPump.operatingHoursSinceOverhaul.toLocaleString()} since overhaul
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-600 font-medium">Load &amp; Duty</div>
            <div className="text-base font-bold font-mono-num text-slate-900 mt-0.5">
              {selectedPump.dischargePressurePsi.toLocaleString()} psi
            </div>
            <div className="text-[11px] text-slate-600 font-mono-num">
              {selectedPump.currentSpm} SPM · {selectedPump.flowRateGpm} gpm
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-600 font-medium">Vibration / Current</div>
            <div className="text-base font-bold font-mono-num text-slate-900 mt-0.5">
              {selectedPump.vibrationMmS.toFixed(1)} mm/s
            </div>
            <div className="text-[11px] text-slate-600 font-mono-num">
              {selectedPump.motorCurrentA} A · {selectedPump.linerSizeIn}&quot; liner
            </div>
          </div>
        </div>

        {/* Contributing Data Sources & Timestamps */}
        <div className="xl:col-span-5 border-t xl:border-t-0 xl:border-l border-slate-200 pt-3 xl:pt-0 xl:pl-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-600" />
              <span>Contributing Sources &amp; Timestamps</span>
            </span>
            <button
              onClick={onOpenDataQuality}
              className="text-[11px] font-semibold text-blue-700 hover:underline"
            >
              Inspect Data Quality →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {selectedPump.contributingSources.map((src) => (
              <div
                key={src.source}
                className="px-2 py-1.5 rounded bg-slate-50 border border-slate-200 text-[11px] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-800 truncate">{src.source}</div>
                  <div className="text-[10px] font-mono-num text-slate-500">{src.lastTimestamp}</div>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                    src.freshness === 'Degraded'
                      ? 'bg-amber-100 text-amber-800'
                      : src.freshness === 'Delayed'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {src.freshness}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Mud-Pump Assembly Schematic */}
      <MudPumpSchematicSvg
        pump={selectedPump}
        selectedComponentId={selectedComponent.id}
        onSelectComponent={onSelectComponentId}
      />

      {/* NPT Reduction Decision Infographic Strip */}
      <div className="metallic-card border rounded-xl p-3.5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
            <Gauge className="w-4 h-4 text-amber-800" />
          </div>
          <div>
            <div className="text-slate-600 font-medium">1. Early RUL Window</div>
            <div className="text-sm font-bold font-mono-num text-slate-900">
              {selectedComponent.prediction.remainingLifeMinHrs}–{selectedComponent.prediction.remainingLifeMaxHrs} op hrs
            </div>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-100 border border-blue-300 flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4 text-blue-800" />
          </div>
          <div>
            <div className="text-slate-600 font-medium">2. Planned Execution Window</div>
            <div className="text-sm font-bold text-slate-900">Next Bit Trip / Connection</div>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
            <TrendingDown className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-emerald-900 font-medium">3. Illustrative NPT Avoided</div>
            <div className="text-sm font-bold text-emerald-950">~6–12 hrs vs. unplanned washout</div>
          </div>
        </div>
      </div>

      {/* Component Hierarchy Table + Selected Component Risk Prediction Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Component Hierarchy & Uncertainty RUL Table */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Component Hierarchy &amp; Remaining-Life Bands
              </h2>
              <p className="text-[11px] text-slate-500">
                Select a component to view evidence, trends, and maintenance timeline.
              </p>
            </div>
            <span className="text-[10.5px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              Simulated Ranges
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                  <th className="py-2 px-3 font-semibold">Component</th>
                  <th className="py-2 px-3 font-semibold">Status</th>
                  <th className="py-2 px-3 font-semibold text-right">Op Hrs</th>
                  <th className="py-2 px-3 font-semibold">Last Repl.</th>
                  <th className="py-2 px-3 font-semibold">Est. Remaining Life (Sim)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedPump.components.map((comp) => {
                  const isSel = comp.id === selectedComponent.id;
                  const maxScale = Math.max(comp.ratedLifeHours, 400);
                  const minPct = Math.min(100, (comp.prediction.remainingLifeMinHrs / maxScale) * 100);
                  const maxPct = Math.min(100, (comp.prediction.remainingLifeMaxHrs / maxScale) * 100);
                  return (
                    <tr
                      key={comp.id}
                      onClick={() => onSelectComponentId(comp.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{comp.name}</div>
                        <div className="text-[10.5px] text-slate-500">
                          {comp.category} · <span className="font-mono-num">{comp.partCode}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={comp.status} size="xs" />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-800">
                        {comp.operatingHoursSinceReplacement}
                        <div className="text-[10px] font-normal text-slate-400">
                          / {comp.ratedLifeHours}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-[11px] text-slate-600">
                        {comp.lastReplacementDate}
                      </td>
                      <td className="py-2.5 px-3 min-w-[140px]">
                        <div className="text-[11px] font-mono-num font-semibold text-slate-900">
                          {comp.prediction.remainingLifeMinHrs}–{comp.prediction.remainingLifeMaxHrs} op hrs
                        </div>
                        {/* Uncertainty band bar */}
                        <div className="w-full h-1.5 bg-slate-200 rounded-full mt-1 relative overflow-hidden">
                          <div
                            className={`h-full rounded-full absolute ${
                              comp.status === 'urgent'
                                ? 'bg-red-500'
                                : comp.status === 'attention'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{
                              left: `${Math.max(0, minPct * 0.4)}%`,
                              width: `${Math.max(12, maxPct - minPct * 0.4)}%`,
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Component Risk Prediction Detail Card */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono-num text-slate-500">{selectedComponent.partCode}</span>
                <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                  Simulated Advisory Estimate
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                {selectedComponent.name}
              </h2>
            </div>
            <button
              onClick={() => onOpenMaintenanceEntry(selectedPump.id, selectedComponent.id)}
              className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Log Maintenance / Replacement</span>
            </button>
          </div>

          {/* What may happen & Remaining life range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                What May Happen
              </div>
              <p className="text-xs text-slate-800 mt-1 leading-relaxed">
                {selectedComponent.prediction.whatMayHappen}
              </p>
            </div>
            <div className="p-3 rounded bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Predicted Remaining Life Range
              </div>
              <div className="text-lg font-bold font-mono-num text-slate-900">
                {selectedComponent.prediction.remainingLifeMinHrs} –{' '}
                {selectedComponent.prediction.remainingLifeMaxHrs} op hrs
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600">
                  Confidence:{' '}
                  <strong
                    className={
                      selectedComponent.prediction.confidenceLabel === 'Moderate'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }
                  >
                    {selectedComponent.prediction.confidenceLabel} ({selectedComponent.prediction.confidencePct}%)
                  </strong>
                </span>
                <span className="font-mono-num text-slate-500">
                  Age: {selectedComponent.operatingHoursSinceReplacement} hrs
                </span>
              </div>
            </div>
          </div>

          {/* Leading Evidence */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Leading Engineering Evidence
            </div>
            <div className="space-y-1.5">
              {selectedComponent.prediction.leadingEvidence.map((ev) => (
                <div
                  key={ev.signal}
                  className="px-2.5 py-1.5 rounded border border-slate-200 bg-white flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{ev.signal}: </span>
                    <span className="text-slate-700">{ev.observation}</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                      ev.impact === 'primary'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {ev.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Data limitations + Failure Risk Horizon Chart */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6 space-y-2">
              <div className="p-2.5 rounded bg-amber-50/80 border border-amber-200 text-[11.5px] text-amber-950">
                <div className="font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                  <span>Data Limitations</span>
                </div>
                <p className="mt-0.5 text-amber-900">{selectedComponent.prediction.dataLimitations}</p>
              </div>
              <div className="p-2.5 rounded bg-blue-50/80 border border-blue-200 text-[11.5px] text-blue-950">
                <div className="font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                  <span>Suggested Action (For Qualified Review)</span>
                </div>
                <p className="mt-0.5 text-blue-900">{selectedComponent.prediction.suggestedAction}</p>
              </div>
            </div>

            <div className="md:col-span-6 border border-slate-200 rounded-md p-2.5 bg-slate-50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-slate-700">
                  Est. Failure Risk (Illustrative)
                </span>
                <div className="flex gap-1">
                  {(['72h', '7d', '14d'] as const).map((h) => (
                    <button
                      key={h}
                      onClick={() => setHorizon(h)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num font-semibold ${
                        horizon === h
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
              <RiskHorizonChart
                risk72h={selectedComponent.prediction.horizonRisk72hPct}
                risk7d={selectedComponent.prediction.horizonRisk7dPct}
                risk14d={selectedComponent.prediction.horizonRisk14dPct}
                horizon={horizon}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Key Sensor Trends with Operating Context & Event Annotations */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-blue-600" />
              <span>
                Sensor Trends, Operating Context &amp; Event Annotations — {selectedComponent.name}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Background bands show operating mode (Green: Rotary Drilling · Amber: Connection · Blue: Maintenance · Red hatch: Telemetry Gap).
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(['48h', '7d', '14d', '21d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-2.5 py-1 rounded text-xs font-mono-num font-semibold border ${
                  timeRange === range
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <SensorTrendChart
            points={slicedTelemetry}
            metric="vibration"
            title="Fluid-End Vibration (2–6 kHz RMS)"
            unit="mm/s"
            threshold={4.2}
          />
          <SensorTrendChart
            points={slicedTelemetry}
            metric="pressureRipple"
            title="Discharge Pressure Pulsation Ripple (Peak-to-Peak)"
            unit="psi"
            threshold={95}
          />
        </div>
        <SensorTrendChart
          points={slicedTelemetry}
          metric="motorCurrent"
          title="Drive Motor Phase Current Draw"
          unit="A"
        />
      </div>

      {/* Component & Pump Maintenance Timeline / History */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <History className="w-4 h-4 text-blue-600" />
              <span>Recent Maintenance &amp; Replacement History ({selectedPump.name})</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Field entries saved in the Maintenance tab immediately appear here and reset component operating hours when marked as replacement.
            </p>
          </div>
          <button
            onClick={() => onOpenMaintenanceEntry(selectedPump.id, selectedComponent.id)}
            className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
          >
            <span>+ Record Field Event</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {componentLogs.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 rounded border border-slate-200">
            No maintenance records logged yet for this pump in the demo dataset.
          </div>
        ) : (
          <div className="space-y-2">
            {componentLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-md border border-slate-200 bg-slate-50 flex flex-wrap items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-[11px] font-semibold text-slate-500">
                      {log.id}
                    </span>
                    <span className="font-bold text-slate-900">{log.componentName}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        log.isReplacement
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {log.eventType}
                    </span>
                    {log.source === 'Field Log (Prototype)' && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Field Log
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700">{log.notes}</p>
                  {log.photoLabel && (
                    <div className="inline-flex items-center gap-1 text-[11px] text-blue-700 font-mono-num">
                      <FileCheck2 className="w-3 h-3" />
                      <span>Photo tag: {log.photoLabel}</span>
                    </div>
                  )}
                </div>
                <div className="text-right font-mono-num text-[11px] text-slate-600 shrink-0">
                  <div className="flex items-center justify-end gap-1">
                    <CalendarClock className="w-3 h-3 text-slate-400" />
                    <span>{log.timestamp}</span>
                  </div>
                  <div>
                    Pump hrs: {log.operatingHoursAtEvent.toLocaleString()} · Tech: {log.technician}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            Predictions are generated by a transparent rule-based + threshold demo model ({`MP-Health-RulePhysics v0.9.4-demo`}), not an LLM or live rig controller.
          </span>
        </div>
      </div>
    </div>
  );
};
