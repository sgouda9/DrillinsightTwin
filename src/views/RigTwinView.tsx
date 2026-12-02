import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Cpu,
  ExternalLink,
  Gauge,
  Layers,
  Radio,
  TrendingDown,
} from 'lucide-react';
import { RigSchematicSvg } from '../components/RigSchematicSvg';
import { Sparkline } from '../components/Charts';
import { ModeBadge, StatusBadge } from '../components/StatusBadge';
import { EquipmentAlert, OperationMode, RigSummary, RigSystemId } from '../types';

interface RigTwinViewProps {
  rig: RigSummary;
  alerts: EquipmentAlert[];
  onInspectMudPump: (pumpId: string) => void;
  onNavigateAlerts: () => void;
}

const TIMELINE_COLORS: Record<OperationMode, string> = {
  'Rotary Drilling': 'bg-emerald-600 text-white',
  Sliding: 'bg-sky-600 text-white',
  Circulating: 'bg-blue-500 text-white',
  Connection: 'bg-amber-400 text-slate-950',
  'Pumps Off': 'bg-slate-300 text-slate-800',
  Maintenance: 'bg-indigo-600 text-white',
};

const TRIPLEX_GIF_URL =
  'https://smkst-petro.com/wp-content/uploads/2024/11/How-Three-Cylinder-Mud-Pump-Work.gif';

export const RigTwinView: React.FC<RigTwinViewProps> = ({
  rig,
  alerts,
  onInspectMudPump,
  onNavigateAlerts,
}) => {
  const [selectedSystemId, setSelectedSystemId] = useState<RigSystemId>('mud-pumps');
  const [hoveredSegId, setHoveredSegId] = useState<string | null>(null);
  const [gifLoadError, setGifLoadError] = useState(false);

  const selectedSystem =
    rig.systems.find((s) => s.id === selectedSystemId) ?? rig.systems[0];

  const primaryPump =
    rig.mudPumps.find((p) => p.status === 'urgent' || p.status === 'attention') ??
    rig.mudPumps[0];

  const rigOpenAlerts = alerts.filter(
    (a) => a.rigId === rig.id && (a.status === 'Open' || a.status === 'Acknowledged')
  );

  const hoveredSeg = rig.timeline24h.find((s) => s.id === hoveredSegId);

  return (
    <div className="space-y-4">
      {/* Unusual Behavior Operating-Mode Banner */}
      {rig.unusualBehaviorFlag && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                Mud-Pump MVP Early Warning ({rig.currentMode}) — Planned Swap Opportunity
              </div>
              <p className="text-[13px] text-amber-900 mt-0.5">{rig.unusualBehaviorReason}</p>
            </div>
          </div>
          <button
            onClick={() => onInspectMudPump(primaryPump.id)}
            className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-xs"
          >
            <span>Inspect {primaryPump.name}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Rig At A Glance Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="metallic-card border rounded-xl p-3.5">
          <div className="text-xs text-slate-600 font-medium">Rig &amp; Current Well</div>
          <div className="text-sm font-bold text-slate-900 mt-0.5">{rig.name}</div>
          <div className="text-xs text-slate-600 truncate">{rig.wellName}</div>
        </div>

        <div className="metallic-card border rounded-xl p-3.5">
          <div className="text-xs text-slate-600 font-medium mb-1">Operation Mode</div>
          <ModeBadge mode={rig.currentMode} />
          <div className="text-xs text-slate-600 mt-1 font-mono-num">
            MW {rig.mudWeightPpg} ppg · {rig.wellDepthFt.toLocaleString()} ft MD
          </div>
        </div>

        <div className="metallic-card border rounded-xl p-3.5">
          <div className="text-xs text-slate-600 font-medium">Last Simulated Update</div>
          <div className="text-xs font-bold font-mono-num text-slate-900 mt-1 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-600" />
            <span>{rig.lastDataUpdate}</span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Read-only demo telemetry</div>
        </div>

        <button
          onClick={onNavigateAlerts}
          className="text-left metallic-card border hover:border-blue-500 rounded-xl p-3.5 transition-colors"
        >
          <div className="text-xs text-slate-600 font-medium">Active Rig Alerts</div>
          <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
            {rigOpenAlerts.length} open
          </div>
          <div className="text-xs text-blue-700 font-semibold">Open Alert Queue →</div>
        </button>

        <div className="metallic-card border rounded-xl p-3.5">
          <div className="text-xs text-slate-600 font-medium">30-Day Operating Hrs</div>
          <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
            {rig.operatingHours30d} hrs
          </div>
          <div className="text-xs text-slate-600">Availability {rig.availabilityPct}%</div>
        </div>
      </div>

      {/* Live-Looking Signal Strip */}
      <div className="metallic-card border rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-600" />
            <span>Simulated Telemetry Strip — {primaryPump.name}</span>
          </div>
          <span className="text-xs font-mono-num text-slate-600">
            1 Hz EDR / PLC Sim Snapshot · Advisory Only
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            {
              label: 'Pump Pressure',
              value: `${primaryPump.dischargePressurePsi.toLocaleString()} psi`,
              delta: rig.unusualBehaviorFlag ? '±135 psi ripple' : '±42 psi steady',
              color: rig.unusualBehaviorFlag ? '#d97706' : '#2563eb',
              series: [3580, 3605, 3620, 3590, 3645, 3570, 3660, primaryPump.dischargePressurePsi],
            },
            {
              label: 'Strokes / Min',
              value: `${primaryPump.currentSpm} SPM`,
              delta: 'Target 140 SPM',
              color: '#16a34a',
              series: [139, 140, 140, 141, 140, 140, 141, primaryPump.currentSpm],
            },
            {
              label: 'Fluid-End Vibration',
              value: `${primaryPump.vibrationMmS.toFixed(1)} mm/s`,
              delta: rig.unusualBehaviorFlag ? '+41% vs baseline' : 'Baseline 2.5 mm/s',
              color: rig.unusualBehaviorFlag ? '#d97706' : '#16a34a',
              series: rig.unusualBehaviorFlag
                ? [3.0, 3.3, 3.7, 4.1, 4.5, 4.9, 5.2, primaryPump.vibrationMmS]
                : [2.4, 2.5, 2.4, 2.6, 2.5, 2.4, 2.5, primaryPump.vibrationMmS],
            },
            {
              label: 'Motor Current',
              value: `${primaryPump.motorCurrentA} A`,
              delta: rig.unusualBehaviorFlag ? '+4.8% cyclic variance' : 'Balanced phase',
              color: '#0f766e',
              series: [615, 620, 622, 628, 631, 636, 640, primaryPump.motorCurrentA],
            },
            {
              label: 'Flow Rate',
              value: `${primaryPump.flowRateGpm} gpm`,
              delta: '96.2% vol. eff.',
              color: '#2563eb',
              series: [592, 591, 590, 588, 587, 586, 585, primaryPump.flowRateGpm],
            },
          ].map((sig) => (
            <div
              key={sig.label}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs text-slate-600 font-medium">{sig.label}</div>
                <div className="text-[15px] font-bold font-mono-num text-slate-900">{sig.value}</div>
                <div className="text-[11px] text-slate-600 truncate">{sig.delta}</div>
              </div>
              <Sparkline values={sig.series} color={sig.color} width={64} height={24} />
            </div>
          ))}
        </div>
      </div>

      {/* Main Split: 3D Full Rig Pad Layout + System Detail & Triplex Pump Working Principle */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 space-y-3">
          {/* Modular System Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {rig.systems.map((sys) => {
              const active = sys.id === selectedSystemId;
              return (
                <button
                  key={sys.id}
                  onClick={() => setSelectedSystemId(sys.id)}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-all ${
                    active
                      ? 'bg-[#0B2545] text-white border-blue-800 shadow-xs'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{sys.name.split(' (')[0]}</span>
                  <StatusBadge status={sys.status} size="xs" />
                </button>
              );
            })}
          </div>

          <RigSchematicSvg
            systems={rig.systems}
            selectedSystemId={selectedSystemId}
            onSelectSystem={setSelectedSystemId}
          />

          {/* Triplex Mud-Pump Working Principle Panel (GIF + Infographic) */}
          <div className="metallic-card border rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Triplex Mud-Pump Working Principle (Suction · Discharge · Valve Wear Context)
                </h3>
                <p className="text-xs text-slate-600">
                  Visualizes 3-cylinder staggered pumping cycle so crews see why suction/discharge valves fail first.
                </p>
              </div>
              <a
                href="https://smkst-petro.com/mud-pump-working-principle/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold hover:bg-blue-100"
              >
                <span>Source: SMKST Petro</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-6 bg-slate-900 rounded-lg border border-slate-300 overflow-hidden flex items-center justify-center min-h-[195px] p-2">
                {!gifLoadError ? (
                  <img
                    src={TRIPLEX_GIF_URL}
                    alt="Triplex Mud Pump Working Principle Animation"
                    onError={() => setGifLoadError(true)}
                    className="max-h-52 w-auto rounded object-contain bg-white"
                  />
                ) : (
                  <div className="text-center text-xs text-slate-200 p-4 space-y-2">
                    <div className="font-bold text-amber-300">
                      External GIF unavailable offline — Interactive Triplex Cycle Summary
                    </div>
                    <p className="text-slate-300">
                      View live animation directly on{' '}
                      <a
                        href="https://smkst-petro.com/mud-pump-working-principle/"
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-sky-300"
                      >
                        smkst-petro.com/mud-pump-working-principle/
                      </a>
                      , or inspect our interactive animated 3D piston cutaway inside Equipment Health.
                    </p>
                  </div>
                )}
              </div>

              <div className="md:col-span-6 space-y-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="font-bold text-slate-900">1. Power-End Rotary → Linear Stroke</div>
                  <div className="text-slate-600 mt-0.5">
                    Bull gear &amp; eccentric crankshaft drive 3 crossheads 120° apart for smooth continuous mud flow.
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="font-bold text-slate-900">2. Suction &amp; Discharge Check Valves</div>
                  <div className="text-slate-600 mt-0.5">
                    Piston retraction draws mud via suction valve; forward stroke slams suction shut &amp; forces mud at 3,600+ psi past discharge valve.
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300">
                  <div className="font-bold text-amber-950 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 text-amber-700" />
                    <span>Why DrillSightTwin Targets Valves First (MVP)</span>
                  </div>
                  <div className="text-amber-900 mt-0.5">
                    Elastomer seat cuts create 2–6 kHz vibration &amp; ±psi ripple hours before catastrophic washout NPT.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Selected System Detail Panel */}
        <div className="xl:col-span-4 metallic-card border rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono-num text-slate-500 font-semibold">{selectedSystem.tag}</div>
                <h2 className="text-base font-bold text-slate-900">{selectedSystem.name}</h2>
              </div>
              <StatusBadge status={selectedSystem.status} size="md" />
            </div>

            <p className="text-[13px] text-slate-700 leading-relaxed">{selectedSystem.summary}</p>

            {/* MVP Scope Badge for Top Drive / Power Generators */}
            {(selectedSystem.id === 'top-drive' || selectedSystem.id === 'engines') && (
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950">
                <span className="font-bold">
                  {selectedSystem.id === 'top-drive' ? 'Phase 2 Roadmap Asset:' : 'Phase 3 Roadmap Asset:'}{' '}
                </span>
                Following Phase 1 Mud-Pump MVP validation, predictive RUL models expand here using existing VFD/EDR &amp; genset telemetry.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-slate-500 font-medium">{selectedSystem.keyMetricLabel}</div>
                <div className="font-bold font-mono-num text-slate-900 mt-0.5 text-sm">
                  {selectedSystem.keyMetricValue}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-slate-500 font-medium">Operating Hours</div>
                <div className="font-bold font-mono-num text-slate-900 mt-0.5 text-sm">
                  {selectedSystem.operatingHours.toLocaleString()} hrs
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Sub-Assemblies</span>
              </div>
              <div className="space-y-2">
                {selectedSystem.subItems.map((sub) => (
                  <div
                    key={sub.label}
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{sub.label}</div>
                      <div className="font-mono-num text-slate-600">{sub.value}</div>
                    </div>
                    <StatusBadge status={sub.status} size="xs" />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-blue-50/80 border border-blue-200 text-xs text-slate-800">
              <span className="font-bold text-slate-900">Engineering Context: </span>
              {selectedSystem.notes}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            {selectedSystem.id === 'mud-pumps' ? (
              <div className="space-y-2">
                {rig.mudPumps.map((pump) => (
                  <button
                    key={pump.id}
                    onClick={() => onInspectMudPump(pump.id)}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-xs font-bold flex items-center justify-between transition-all ${
                      pump.status === 'attention' || pump.status === 'urgent'
                        ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700 shadow-xs'
                        : 'bg-[#0B2545] hover:bg-blue-900 text-white border-blue-900'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Gauge className="w-4 h-4" />
                      Inspect {pump.name} (Score {pump.conditionScore}/100)
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ))}
              </div>
            ) : (
              <button
                onClick={() => onInspectMudPump(primaryPump.id)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Cpu className="w-4 h-4" />
                <span>Open Phase 1 Mud-Pump MVP ({primaryPump.name})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 24-Hour Operating-Mode & Event Timeline */}
      <div className="metallic-card border rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>24-Hour Rig Operating-Mode &amp; Maintenance Timeline</span>
            </h3>
            <p className="text-xs text-slate-600">
              Separates Drilling, Sliding, Circulation, Connections, Pumps-Off, and Maintenance. Amber ring = mode-anomalous behavior.
            </p>
          </div>
          {hoveredSeg ? (
            <div className="text-xs font-mono-num bg-slate-100 border border-slate-300 px-3 py-1 rounded-md text-slate-900 font-semibold">
              {hoveredSeg.startLabel} → {hoveredSeg.endLabel} · {hoveredSeg.mode}
              {hoveredSeg.note ? ` — ${hoveredSeg.note}` : ''}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {(['Rotary Drilling', 'Sliding', 'Circulating', 'Connection', 'Pumps Off', 'Maintenance'] as OperationMode[]).map(
                (m) => (
                  <span key={m} className="inline-flex items-center gap-1 text-slate-700 font-medium">
                    <span className={`w-3 h-3 rounded-sm ${TIMELINE_COLORS[m].split(' ')[0]}`} />
                    {m}
                  </span>
                )
              )}
            </div>
          )}
        </div>

        <div className="flex w-full h-11 rounded-lg overflow-hidden border border-slate-300">
          {rig.timeline24h.map((seg) => {
            const widthPct = ((seg.hoursAgoStart - seg.hoursAgoEnd) / 24) * 100;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredSegId(seg.id)}
                onMouseLeave={() => setHoveredSegId(null)}
                style={{ width: `${widthPct}%` }}
                className={`relative flex items-center justify-center text-xs font-bold px-1 truncate border-r border-white/40 cursor-default ${
                  TIMELINE_COLORS[seg.mode]
                } ${seg.unusualBehavior ? 'ring-2 ring-inset ring-amber-300' : ''}`}
                title={`${seg.startLabel}–${seg.endLabel}: ${seg.mode}${seg.note ? ' · ' + seg.note : ''}`}
              >
                {widthPct > 8 ? seg.mode.split(' ')[0] : ''}
                {seg.unusualBehavior && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-300 border border-slate-900" />
                )}
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-xs font-mono-num text-slate-600 mt-1.5">
          <span>-24h (Nov 30 14:30)</span>
          <span>-18h</span>
          <span>-12h (02:30)</span>
          <span>-6h (08:30)</span>
          <span>Now (14:30 CST)</span>
        </div>
      </div>
    </div>
  );
};
