import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { HealthStatus, MudPump, PumpComponent } from '../types';

interface MudPumpSchematicSvgProps {
  pump: MudPump;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

const COLOR_MAP: Record<HealthStatus, { fill: string; stroke: string; glow: string }> = {
  normal: { fill: '#ecfdf5', stroke: '#16a34a', glow: '#22c55e' },
  attention: { fill: '#fffbeb', stroke: '#d97706', glow: '#f59e0b' },
  urgent: { fill: '#fef2f2', stroke: '#dc2626', glow: '#ef4444' },
  info: { fill: '#eff6ff', stroke: '#2563eb', glow: '#3b82f6' },
};

export const MudPumpSchematicSvg: React.FC<MudPumpSchematicSvgProps> = ({
  pump,
  selectedComponentId,
  onSelectComponent,
}) => {
  const [animateStroke, setAnimateStroke] = useState(pump.currentSpm > 0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!animateStroke || pump.currentSpm === 0) return;
    const id = window.setInterval(() => {
      setPhase((p) => (p + 0.14) % (Math.PI * 2));
    }, 50);
    return () => window.clearInterval(id);
  }, [animateStroke, pump.currentSpm]);

  const findByRegion = (region: PumpComponent['schematicRegion']) =>
    pump.components.find((c) => c.schematicRegion === region) ?? pump.components[0];

  const getComp = (id: string, fallbackRegion: PumpComponent['schematicRegion']) =>
    pump.components.find((c) => c.id === id) ?? findByRegion(fallbackRegion);

  const valveCyl2 = getComp('mp02-cyl2-valve', 'valves');
  const valveCyl1 = getComp('mp02-cyl1-valve', 'valves');
  const linerCyl3 = getComp('mp02-cyl3-liner', 'liners');
  const pistonCyl2 = getComp('mp02-cyl2-piston', 'pistons');
  const fluidEnd = getComp('mp02-fe-mod2', 'fluid-end');
  const powerEnd = getComp('mp02-pe-brg', 'power-end');

  const st = (c: PumpComponent) => COLOR_MAP[c.status];
  const isSel = (c: PumpComponent) => c.id === selectedComponentId;

  // 120-deg triplex crank offsets for Cylinders #1, #2, #3
  const cylOffsets = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  const strokeShift = (idx: number) =>
    pump.currentSpm > 0 ? Math.sin(phase + cylOffsets[idx]) * 18 : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
            3D Cutaway Triplex Mud Pump — {pump.name} ({pump.tag})
          </div>
          <p className="text-[11px] text-slate-500">
            Click any sub-assembly (Power-End, Pistons, Liners, Fluid-End, Valves &amp; Seats) to inspect RUL &amp; telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {pump.currentSpm > 0 && (
            <button
              onClick={() => setAnimateStroke((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
            >
              {animateStroke ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{animateStroke ? 'Pause Stroke' : 'Animate Stroke'}</span>
            </button>
          )}
          <span className="text-[11px] font-mono-num text-slate-600 bg-slate-100 border border-slate-200 px-2 py-1 rounded">
            {pump.model}
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 860 335"
        className="w-full h-auto rounded-md border border-slate-200 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900"
      >
        <defs>
          <linearGradient id="steelBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="chromeRod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="fluidBlue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.7" />
          </linearGradient>
        </defs>

        {/* Heavy I-Beam Skid Frame */}
        <polygon points="32,292 818,292 838,274 52,274" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
        <rect x="32" y="292" width="786" height="16" fill="#1e293b" stroke="#475569" />
        <text x="425" y="303.5" textAnchor="middle" className="fill-slate-300 text-[9px] font-mono-num">
          1600 HP TRIPLEX SKID · {pump.currentSpm} SPM · {pump.motorCurrentA} A · {pump.flowRateGpm} GPM
        </text>

        {/* 1. 3D POWER-END HOUSING (Cutaway Crankshaft, Bull Gear & Crosshead) */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectComponent(powerEnd.id)}
          role="button"
          aria-label={`Select ${powerEnd.name}`}
        >
          {/* 3D Top bevel & side perspective */}
          <polygon
            points="48,74 282,74 308,52 74,52"
            fill="#475569"
            stroke={isSel(powerEnd) ? '#60a5fa' : st(powerEnd).stroke}
            strokeWidth={isSel(powerEnd) ? 2.4 : 1.4}
          />
          <rect
            x="48"
            y="74"
            width="234"
            height="202"
            rx="4"
            fill="url(#steelBody)"
            stroke={isSel(powerEnd) ? '#60a5fa' : st(powerEnd).stroke}
            strokeWidth={isSel(powerEnd) ? 2.6 : 1.6}
          />
          {/* Cutaway crankcase window */}
          <rect x="64" y="98" width="202" height="148" rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />

          {/* Bull Gear (rotating with phase) */}
          <circle cx="122" cy="172" r="46" fill="#334155" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="7 4" />
          <circle cx="122" cy="172" r="28" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Crankpin orbiting */}
          <line
            x1={122 + Math.cos(phase) * 20}
            y1={172 + Math.sin(phase) * 20}
            x2={224 + strokeShift(1)}
            y2={172}
            stroke="#cbd5e1"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle
            cx={122 + Math.cos(phase) * 20}
            cy={172 + Math.sin(phase) * 20}
            r="6"
            fill="#f59e0b"
          />
          {/* Crosshead Slide Guide */}
          <rect x="195" y="148" width="66" height="48" rx="2" fill="#1e293b" stroke="#475569" />
          <rect
            x={210 + strokeShift(1)}
            y="156"
            width="30"
            height="32"
            rx="3"
            fill="#94a3b8"
            stroke="#e2e8f0"
          />

          <text x="165" y="67" textAnchor="middle" className="fill-slate-100 text-[10px] font-bold">
            POWER-END (CRANKCASE &amp; GEARS)
          </text>
          <text x="165" y="264" textAnchor="middle" className="fill-emerald-300 text-[9.5px] font-mono-num font-semibold">
            {powerEnd.operatingHoursSinceReplacement.toLocaleString()} hrs · Score {powerEnd.conditionScore}/100
          </text>
        </g>

        {/* PONY ROD BAY (3 Reciprocating Chrome Rods) */}
        <rect x="282" y="102" width="76" height="150" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        {[0, 1, 2].map((idx) => {
          const cy = 128 + idx * 46;
          const dx = strokeShift(idx);
          return (
            <g key={`pony-${idx}`}>
              <rect x={262 + dx} y={cy - 5} width={118} height={10} rx="2" fill="url(#chromeRod)" />
              <rect x="282" y={cy - 9} width="10" height="18" fill="#64748b" />
            </g>
          );
        })}
        <text x="320" y="94" textAnchor="middle" className="fill-slate-300 text-[8.5px] font-semibold">
          PONY RODS
        </text>

        {/* 2. 3D FLUID-END MODULE HOUSING */}
        <g
          className="cursor-pointer"
          onClick={() => onSelectComponent(fluidEnd.id)}
          role="button"
          aria-label={`Select ${fluidEnd.name}`}
        >
          {/* 3D Perspective Top */}
          <polygon
            points="358,64 736,64 762,42 384,42"
            fill="#475569"
            stroke={isSel(fluidEnd) ? '#60a5fa' : st(fluidEnd).stroke}
            strokeWidth={isSel(fluidEnd) ? 2.2 : 1.3}
          />
          {/* Right 3D Side Face */}
          <polygon
            points="736,64 762,42 762,254 736,276"
            fill="#1e293b"
            stroke={st(fluidEnd).stroke}
            strokeWidth="1.2"
          />
          <rect
            x="358"
            y="64"
            width="378"
            height="212"
            rx="4"
            fill="url(#steelBody)"
            stroke={isSel(fluidEnd) ? '#60a5fa' : st(fluidEnd).stroke}
            strokeWidth={isSel(fluidEnd) ? 2.6 : 1.6}
          />
          <text x="547" y="57" textAnchor="middle" className="fill-slate-100 text-[10px] font-bold">
            FLUID-END FORGED MODULES (CUTAWAY: CYLINDERS #1 – #3)
          </text>
        </g>

        {/* 3. THREE CUTAWAY CYLINDERS SHOWING LINER + MOVING PISTON + SUCTION/DISCHARGE VALVES */}
        {[0, 1, 2].map((idx) => {
          const rowY = 104 + idx * 54;
          const dx = strokeShift(idx);
          const isCyl2 = idx === 1;
          const isCyl3 = idx === 2;
          const valveTarget = idx === 0 ? valveCyl1 : isCyl2 ? valveCyl2 : valveCyl1;
          const valveColor = isCyl2 ? st(valveCyl2) : st(valveCyl1);

          return (
            <g key={`cyl-${idx}`}>
              {/* Cylinder Label */}
              <text x="366" y={rowY + 24} className="fill-slate-200 text-[9.5px] font-bold font-mono-num">
                CYL #{idx + 1}
              </text>

              {/* LINER SLEEVE (Clickable -> Cyl #3 Liner highlighted) */}
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent(linerCyl3.id);
                }}
              >
                <rect
                  x="404"
                  y={rowY + 2}
                  width="174"
                  height="36"
                  rx="3"
                  fill="#0f172a"
                  stroke={isCyl3 ? st(linerCyl3).stroke : '#94a3b8'}
                  strokeWidth={isCyl3 && isSel(linerCyl3) ? 2.6 : isCyl3 ? 2 : 1.2}
                />
                {/* Mud fluid inside bore */}
                <rect x={470 + dx} y={rowY + 5} width={104 - dx} height="30" fill="url(#fluidBlue)" rx="1" />
                <text x="410" y={rowY - 2} className="fill-slate-300 text-[7.5px] font-semibold">
                  {isCyl3 ? 'LINER #3 (742h)' : 'LINER'}
                </text>
              </g>

              {/* MOVING PISTON HEAD INSIDE LINER (Clickable -> Piston) */}
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent(pistonCyl2.id);
                }}
              >
                {/* Piston Rod */}
                <rect x="358" y={rowY + 16} width={96 + dx} height="8" fill="url(#chromeRod)" />
                {/* Urethane Piston Head */}
                <rect
                  x={448 + dx}
                  y={rowY + 5}
                  width="24"
                  height="30"
                  rx="2"
                  fill="#f59e0b"
                  stroke={isSel(pistonCyl2) ? '#ffffff' : '#78350f'}
                  strokeWidth={isSel(pistonCyl2) ? 2 : 1.3}
                />
                {/* Seal Lip Rings */}
                <line x1={454 + dx} y1={rowY + 6} x2={454 + dx} y2={rowY + 34} stroke="#451a03" strokeWidth="2" />
                <line x1={466 + dx} y1={rowY + 6} x2={466 + dx} y2={rowY + 34} stroke="#451a03" strokeWidth="2" />
                <text x={460 + dx} y={rowY + 23} textAnchor="middle" className="fill-slate-950 text-[7px] font-extrabold">
                  PST
                </text>
              </g>

              {/* FLUID-END VALVE POT (Suction bottom + Discharge top) */}
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectComponent(valveTarget.id);
                }}
              >
                <rect
                  x="588"
                  y={rowY - 2}
                  width="126"
                  height="44"
                  rx="4"
                  fill={isCyl2 ? '#451a03' : '#0f172a'}
                  stroke={valveColor.stroke}
                  strokeWidth={isSel(valveTarget) ? 2.6 : isCyl2 ? 2.2 : 1.3}
                />
                {/* Valve Seat + Poppet visual */}
                <polygon
                  points={`612,${rowY + 18} 636,${rowY + 18} 624,${rowY + 8 - Math.max(0, dx * 0.25)}`}
                  fill={valveColor.glow}
                  stroke="#fff"
                  strokeWidth="0.9"
                />
                <rect x="610" y={rowY + 20} width="28" height="5" fill="#94a3b8" rx="1" />
                <text x="646" y={rowY + 15} className="fill-white text-[8.5px] font-bold">
                  {isCyl2 ? 'Cyl #2 Disch. Valve' : `Cyl #${idx + 1} Valve/Seat`}
                </text>
                <text
                  x="646"
                  y={rowY + 29}
                  className={`text-[8px] font-mono-num font-bold ${
                    isCyl2 && valveCyl2.status !== 'normal' ? 'fill-amber-300' : 'fill-emerald-300'
                  }`}
                >
                  {isCyl2
                    ? `${valveCyl2.operatingHoursSinceReplacement}h · ${valveCyl2.status === 'normal' ? 'OK' : 'ELEVATED RISK'}`
                    : idx === 0
                    ? `${valveCyl1.operatingHoursSinceReplacement}h · OK`
                    : 'Nominal · OK'}
                </text>
              </g>
            </g>
          );
        })}

        {/* DISCHARGE MANIFOLD & PULSATION DAMPENER ON TOP/RIGHT */}
        <path
          d="M 736 120 L 792 120 L 792 84"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Spherical Pulsation Dampener */}
        <circle cx="792" cy="70" r="22" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
        <text x="792" y="68" textAnchor="middle" className="fill-white text-[7.5px] font-bold">
          DAMPENER
        </text>
        <text x="792" y="78" textAnchor="middle" className="fill-blue-200 text-[7.5px] font-mono-num">
          {pump.dischargePressurePsi} psi
        </text>

        {/* Discharge Outlet Arrow */}
        <path d="M 792 120 L 836 120" stroke="#60a5fa" strokeWidth="5" />
        <polygon points="834,113 848,120 834,127" fill="#60a5fa" />
        <text x="816" y="140" textAnchor="middle" className="fill-sky-300 text-[8.5px] font-bold">
          TO STANDPIPE
        </text>

        {/* Easy-to-Read Bottom Legend inside SVG */}
        <g>
          <rect x="362" y="246" width="368" height="22" rx="3" fill="#0f172a" fillOpacity="0.8" />
          <circle cx="378" cy="257" r="4" fill="#f59e0b" />
          <text x="387" y="260" className="fill-slate-200 text-[8px]">
            Moving Piston (PST)
          </text>
          <rect x="478" y="253" width="10" height="8" fill="#0284c7" />
          <text x="493" y="260" className="fill-slate-200 text-[8px]">
            Mud Chamber / Liner
          </text>
          <circle cx="595" cy="257" r="4" fill={st(valveCyl2).glow} />
          <text x="604" y="260" className="fill-slate-200 text-[8px]">
            Valve &amp; Seat Status
          </text>
        </g>
      </svg>
    </div>
  );
};
