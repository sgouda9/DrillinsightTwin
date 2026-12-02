import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Cpu,
  Info,
  MessageSquarePlus,
  ShieldCheck,
} from 'lucide-react';
import {
  MODEL_LAST_REFRESH,
  MODEL_VERSION,
  generateComponentTelemetry,
} from '../data/mockData';
import {
  EquipmentAlert,
  FeedbackVerdict,
  ModelFeedbackEntry,
  RigSummary,
} from '../types';
import { PredictedVsObservedChart } from '../components/Charts';

interface ModelInsightsViewProps {
  rig: RigSummary;
  alerts: EquipmentAlert[];
  feedbackQueue: ModelFeedbackEntry[];
  onAddFeedback: (entry: Omit<ModelFeedbackEntry, 'id' | 'timestamp' | 'reviewStatus'>) => void;
  replacedComponentIds: Set<string>;
}

export const ModelInsightsView: React.FC<ModelInsightsViewProps> = ({
  rig,
  alerts,
  feedbackQueue,
  onAddFeedback,
  replacedComponentIds,
}) => {
  const defaultPump = rig.mudPumps.find((p) => p.id === 'falcon-mp02') ?? rig.mudPumps[0];
  const [selectedPumpId, setSelectedPumpId] = useState<string>(defaultPump.id);
  const pump = rig.mudPumps.find((p) => p.id === selectedPumpId) ?? defaultPump;
  const [selectedCompId, setSelectedCompId] = useState<string>(pump.components[0]?.id ?? '');
  const component =
    pump.components.find((c) => c.id === selectedCompId) ?? pump.components[0];

  const telemetry = useMemo(
    () =>
      generateComponentTelemetry(
        pump.id,
        component.id,
        replacedComponentIds.has(component.id)
      ),
    [pump.id, component.id, replacedComponentIds]
  );

  // Human Feedback Loop State
  const [alertRef, setAlertRef] = useState<string>(alerts[0]?.id ?? 'ALT-2026-418');
  const [verdict, setVerdict] = useState<FeedbackVerdict>('Useful');
  const [submittedBy, setSubmittedBy] = useState<string>('K. Alvarez (Reliability Lead)');
  const [note, setNote] = useState<string>('');
  const [submittedNotice, setSubmittedNotice] = useState<boolean>(false);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    onAddFeedback({
      rigName: rig.name,
      componentLabel: `${pump.name} · ${component.name}`,
      alertRef,
      verdict,
      submittedBy,
      note: note.trim() || `Operator rated prediction ${alertRef} as ${verdict}.`,
    });
    setNote('');
    setSubmittedNotice(true);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            Model Logic, Validation &amp; Field Feedback
          </h1>
          <p className="text-xs text-slate-600">
            Deterministic mode-conditioned wear rules &amp; crew calibration loop (non-LLM).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-num bg-white border border-slate-200 px-3 py-1.5 rounded">
          <Cpu className="w-4 h-4 text-blue-600" />
          <span>{MODEL_VERSION}</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-600">Refreshed: {MODEL_LAST_REFRESH}</span>
        </div>
      </div>

      {/* Production Rollout Path Infographic */}
      <div className="metallic-card border rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-sm font-bold text-slate-900">
            MVP-to-Production Scaling Architecture (Mud Pumps → Top Drive → Power Generators)
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-semibold">
            Phased Field Deployment
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#0B2545] text-white border border-blue-800">
            <div className="text-emerald-300 font-bold">PHASE 1 · ACTIVE MVP</div>
            <div className="text-sm font-bold mt-0.5">Mud Pumps (Valves, Liners, Pistons)</div>
            <div className="text-blue-100 mt-1">Highest recurring fluid-end NPT driver; proved with 2–6 kHz vibration + pressure ripple.</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-300">
            <div className="text-blue-700 font-bold">PHASE 2 · NEXT EXPANSION</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Top Drive (Quill, Gearbox, VFD)</div>
            <div className="text-slate-600 mt-1">Reuses same mode-conditioned ingestion for bearing temp &amp; torque-oscillation RUL.</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-300">
            <div className="text-amber-700 font-bold">PHASE 3 · FLEET SCALE</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Power Generators &amp; SCR Bus</div>
            <div className="text-slate-600 mt-1">Adds cylinder EGT balance, excitation stability, and load-sharing health prediction.</div>
          </div>
        </div>
      </div>

      {/* Component Selector + Logic Summary */}
      <div className="metallic-card border rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700">Inspect Component Model:</span>
            <select
              value={pump.id}
              onChange={(e) => {
                const p = rig.mudPumps.find((x) => x.id === e.target.value);
                setSelectedPumpId(e.target.value);
                if (p?.components[0]) setSelectedCompId(p.components[0].id);
              }}
              className="border border-slate-300 rounded px-2.5 py-1 bg-white font-medium"
            >
              {rig.mudPumps.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={component.id}
              onChange={(e) => setSelectedCompId(e.target.value)}
              className="border border-slate-300 rounded px-2.5 py-1 bg-white font-medium"
            >
              {pump.components.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-800 font-semibold">
            Mode-Conditioned Thresholds + Wear Curve (Mock)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Inputs, Operating Context, Limitations */}
          <div className="lg:col-span-5 space-y-3 text-xs">
            <div className="p-3 rounded bg-slate-50 border border-slate-200">
              <div className="font-semibold text-slate-900 mb-1">1. Inputs Used for {component.name}</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                <li>Fluid-end tri-axial vibration (2–6 kHz RMS &amp; kurtosis impact)</li>
                <li>Discharge standpipe pressure pulsation amplitude (±psi vs SPM)</li>
                <li>Drive motor phase current cyclic asymmetry (%)</li>
                <li>Cumulative operating hours since last logged replacement ({component.operatingHoursSinceReplacement} hrs)</li>
              </ul>
            </div>

            <div className="p-3 rounded bg-slate-50 border border-slate-200">
              <div className="font-semibold text-slate-900 mb-1">2. Historical Operating Context Filtering</div>
              <p className="text-slate-700 leading-relaxed">
                Signals are segmented by rig operating mode (EDR hookload, RPM, SPM). Transient spikes during{' '}
                <strong>Connection</strong>, <strong>Pumps-Off</strong>, or pump startup are excluded so idle/ramp-up transients do not inflate wear scores.
              </p>
            </div>

            <div className="p-3 rounded bg-amber-50 border border-amber-200">
              <div className="font-semibold text-amber-950 mb-1">3. Confidence &amp; Known Limitations</div>
              <p className="text-amber-900 leading-relaxed">
                Confidence: <strong>{component.prediction.confidenceLabel} ({component.prediction.confidencePct}%)</strong>.{' '}
                {component.prediction.dataLimitations}
              </p>
            </div>
          </div>

          {/* Right: Predicted vs Observed Health Comparison Chart */}
          <div className="lg:col-span-7 border border-slate-200 rounded-lg p-3.5 bg-slate-50 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <h3 className="text-xs font-semibold text-slate-900">
                  Sample Comparison: Model Health Trajectory vs. Observed Checkpoints (Simulated)
                </h3>
                <div className="flex items-center gap-3 text-[10.5px] text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-blue-600 inline-block" /> Predicted + Uncertainty Band
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-900 inline-block" /> Observed Checkpoint
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Shaded band reflects telemetry completeness and operating-mode variance; dark dots represent periodic inspection / tour checkpoints.
              </p>
              <div className="bg-white rounded border border-slate-200 p-2">
                <PredictedVsObservedChart points={telemetry} />
              </div>
            </div>

            <div className="mt-2.5 text-[11px] text-slate-600 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                Deterministic rule-based + physics-aware mock curve for prototype demonstration; not trained on live customer well data.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Illustrative Demo Validation Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Prototype Validation Summary</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Benchmark metrics on synthetic multi-week test scenarios (not measured field performance).
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-bold">
            Illustrative demo values
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded bg-slate-50 border border-slate-200">
            <div className="text-slate-500 text-[11px]">Alert Precision (Demo)</div>
            <div className="text-xl font-bold font-mono-num text-slate-900 mt-0.5">82%</div>
            <div className="text-[10.5px] text-slate-500 mt-0.5">Illustrative · 11 true / 14 total</div>
          </div>
          <div className="p-3 rounded bg-slate-50 border border-slate-200">
            <div className="text-slate-500 text-[11px]">Missed-Event Count (Demo)</div>
            <div className="text-xl font-bold font-mono-num text-slate-900 mt-0.5">1 / 14</div>
            <div className="text-[10.5px] text-slate-500 mt-0.5">Illustrative · 1 rapid seat tear</div>
          </div>
          <div className="p-3 rounded bg-slate-50 border border-slate-200">
            <div className="text-slate-500 text-[11px]">Remaining-Life Error (MAE)</div>
            <div className="text-xl font-bold font-mono-num text-slate-900 mt-0.5">±18 op hrs</div>
            <div className="text-[10.5px] text-slate-500 mt-0.5">Illustrative · Valves &amp; liners</div>
          </div>
          <div className="p-3 rounded bg-slate-50 border border-slate-200">
            <div className="text-slate-500 text-[11px]">Mean Warning-to-Action</div>
            <div className="text-xl font-bold font-mono-num text-slate-900 mt-0.5">6.4 hrs</div>
            <div className="text-[10.5px] text-slate-500 mt-0.5">Illustrative · Crew triage time</div>
          </div>
        </div>
      </div>

      {/* Human Feedback Loop & Review Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Submit Rig Feedback */}
        <form
          onSubmit={handleSubmitFeedback}
          className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-3"
        >
          <div className="border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-blue-600" />
              <span>Operator / Engineer Alert Feedback</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Record whether an alert or remaining-life estimate was useful, incorrect, early, or late.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Alert Reference
              </label>
              <select
                value={alertRef}
                onChange={(e) => setAlertRef(e.target.value)}
                className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white font-mono-num"
              >
                {alerts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} ({a.rigName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Submitted By
              </label>
              <input
                type="text"
                value={submittedBy}
                onChange={(e) => setSubmittedBy(e.target.value)}
                className="w-full border border-slate-300 rounded px-2.5 py-1.5"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
              Assessment Verdict
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Useful', 'Incorrect', 'Early', 'Late'] as FeedbackVerdict[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVerdict(v)}
                  className={`py-1.5 rounded border text-xs font-semibold transition-colors ${
                    verdict === v
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Short Field Note
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Pulled Cyl #2 seat during connection; confirmed elastomer cut..."
              className="w-full border border-slate-300 rounded px-2.5 py-1.5"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Submit Feedback to Reliability Review Queue
          </button>

          {submittedNotice && (
            <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Feedback added to the Reliability &amp; Product Team Review Queue.</span>
            </div>
          )}
        </form>

        {/* Review Queue for Reliability / Product Teams */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Reliability &amp; Product Team Review Queue ({feedbackQueue.length})</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Closed-loop field feedback captured locally to calibrate rules and mode-debounce thresholds.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {feedbackQueue.map((fb) => (
              <div
                key={fb.id}
                className="p-3 rounded-md border border-slate-200 bg-slate-50 text-xs space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-[11px] font-semibold text-slate-500">
                      {fb.id}
                    </span>
                    <span className="font-bold text-slate-900">{fb.componentLabel}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                        fb.verdict === 'Useful'
                          ? 'bg-emerald-100 text-emerald-800'
                          : fb.verdict === 'Incorrect'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {fb.verdict}
                    </span>
                    <span className="font-mono-num text-[11px] text-blue-700">{fb.alertRef}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10.5px] font-medium text-slate-600">
                    {fb.reviewStatus}
                  </span>
                </div>
                <p className="text-slate-700">{fb.note}</p>
                <div className="text-[10.5px] text-slate-500 font-mono-num">
                  {fb.rigName} · Submitted by {fb.submittedBy} · {fb.timestamp}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
