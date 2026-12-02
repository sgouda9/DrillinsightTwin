import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  DatabaseZap,
  Info,
  ShieldAlert,
} from 'lucide-react';
import {
  COMPLETENESS_TREND,
  DATA_SOURCES,
  DATA_WARNINGS,
} from '../data/mockData';
import { CompletenessChart } from '../components/Charts';
import { StatusBadge } from '../components/StatusBadge';
import { RigSummary } from '../types';

interface DataQualityViewProps {
  rig: RigSummary;
  onInspectComponent: (pumpId: string, componentId: string) => void;
}

export const DataQualityView: React.FC<DataQualityViewProps> = ({
  rig,
  onInspectComponent,
}) => {
  const [selectedWarningId, setSelectedWarningId] = useState<string>(DATA_WARNINGS[0].id);
  const selectedWarning =
    DATA_WARNINGS.find((w) => w.id === selectedWarningId) ?? DATA_WARNINGS[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            Telemetry &amp; Log Data Quality — {rig.name}
          </h1>
          <p className="text-xs text-slate-600">
            WITSML / Modbus / Vibration / Tour Log completeness &amp; confidence penalties.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-amber-50 border border-amber-300 text-xs font-medium text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>1 active confidence cap: MP-02 vibration gap (-18% confidence)</span>
        </div>
      </div>

      {/* Telemetry-to-RUL Confidence Pipeline Infographic */}
      <div className="metallic-card border rounded-xl p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
          Data Trust Pipeline: How Feed Completeness Controls RUL Uncertainty
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="font-bold text-emerald-950">1. EDR &amp; PLC Feeds (99%)</div>
            <div className="text-emerald-900 mt-0.5">Classifies Drilling vs. Connection &amp; tracks SPM/SPP load</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-300">
            <div className="font-bold text-amber-950">2. Tri-Axial Vibration (91.8%)</div>
            <div className="text-amber-900 mt-0.5">Nov 29 3.5h wireless gap detected on MP-02 Fluid-End</div>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="font-bold text-blue-950">3. Tour &amp; Field Logs (94%)</div>
            <div className="text-blue-900 mt-0.5">Resets wear clock immediately upon valve/liner swap</div>
          </div>
          <div className="p-3 rounded-lg bg-[#0B2545] text-white border border-blue-800">
            <div className="font-bold text-amber-300">4. Confidence Gate (68%)</div>
            <div className="text-blue-100 mt-0.5">Widens RUL band to 45–95 op hrs instead of hiding gap</div>
          </div>
        </div>
      </div>

      {/* Source Status Table */}
      <div className="metallic-card border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <DatabaseZap className="w-4 h-4 text-blue-600" />
            <span>Simulated Data Source Status &amp; Health-Estimate Impact</span>
          </h2>
          <span className="text-[11px] font-mono-num text-slate-500">4 primary feeds tracked</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3">Source / Protocol</th>
                <th className="py-2.5 px-3">Status &amp; Update</th>
                <th className="py-2.5 px-3 text-right">Compl.</th>
                <th className="py-2.5 px-3">Missing / Stale &amp; Schema</th>
                <th className="py-2.5 px-3">Effect on Health Estimate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DATA_SOURCES.map((src) => (
                <tr key={src.id} className="align-top hover:bg-slate-50">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{src.sourceName}</div>
                    <div className="text-[10.5px] font-mono-num text-slate-500">{src.protocol}</div>
                  </td>
                  <td className="py-3 px-3 space-y-1">
                    <StatusBadge status={src.status} label={src.statusText} size="xs" />
                    <div className="font-mono-num text-[10.5px] text-slate-600">{src.lastUpdate}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-slate-900">
                    {src.completenessPct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-3 text-slate-700 space-y-1">
                    <div>
                      <span className="font-semibold text-slate-800">Gaps: </span>
                      {src.missingOrStaleSummary}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Schema / Anom.: </span>
                      {src.unitOrSchemaWarnings} · {src.sensorAnomalies}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    {src.impactOnEstimate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completeness Over Time Chart + Clickable Warnings Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Completeness Chart */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Data Completeness Over Time (14-Day Window)
              </h3>
              <p className="text-[11px] text-slate-500">
                Nov 29 dip on vibration feed corresponds to the 3.5-hour MP-02 accelerometer outage.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-emerald-600 inline-block" /> EDR
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-blue-600 inline-block" /> PLC
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-amber-600 inline-block" /> Vibration
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-slate-500 inline-block" /> Maint Logs
              </span>
            </div>
          </div>
          <CompletenessChart data={COMPLETENESS_TREND} />
        </div>

        {/* Interactive Warnings & Affected Signals/Components */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Active Data Warnings (Click to Inspect)
            </h3>
            {DATA_WARNINGS.map((w) => {
              const isSel = w.id === selectedWarning.id;
              return (
                <button
                  key={w.id}
                  onClick={() => setSelectedWarningId(w.id)}
                  className={`w-full text-left p-2.5 rounded border transition-colors ${
                    isSel
                      ? 'bg-blue-50 border-blue-400'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10.5px] font-mono-num font-semibold text-slate-500">
                      {w.id}
                    </span>
                    <StatusBadge status={w.severity} size="xs" />
                  </div>
                  <div className="text-xs font-semibold text-slate-900 leading-snug">{w.title}</div>
                  <div className="text-[10.5px] text-slate-500 mt-1">{w.sourceName}</div>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 p-3 rounded-md bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{selectedWarning.title}</span>
              </div>
              <div className="text-[11px] font-mono-num text-slate-500">
                Window: {selectedWarning.windowLabel} · Confidence penalty: -
                {selectedWarning.confidencePenaltyPct}%
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-700 mb-1">
                  Affected Signals:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedWarning.affectedSignals.map((sig) => (
                    <span
                      key={sig}
                      className="px-2 py-0.5 rounded bg-white border border-slate-300 text-[11px] font-medium text-slate-700"
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-700 mb-1">
                  Affected Components:
                </div>
                <div className="space-y-1.5">
                  {selectedWarning.affectedComponents.map((c) => (
                    <button
                      key={c.componentId}
                      onClick={() => onInspectComponent(c.pumpId, c.componentId)}
                      className="w-full px-2.5 py-1.5 rounded bg-white border border-blue-200 hover:border-blue-400 text-left text-xs font-semibold text-blue-800 flex items-center justify-between"
                    >
                      <span>{c.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-[11.5px] text-amber-950">
                <div className="font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
                  <span>Prediction Limitation Explanation</span>
                </div>
                <p className="mt-0.5 text-amber-900">{selectedWarning.healthImpactExplanation}</p>
              </div>
            </div>

            <div className="text-[10.5px] text-slate-500 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Uncertainty bands widen automatically whenever feed completeness drops below 95%.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
