import React, { useState } from 'react';
import {
  CompletenessTrendPoint,
  FleetTrendPoint,
  OperationMode,
  TelemetryPoint,
} from '../types';

export const Sparkline: React.FC<{
  values: number[];
  color?: string;
  height?: number;
  width?: number;
}> = ({ values, color = '#2563eb', height = 26, width = 92 }) => {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values
    .map((v, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - 3 - ((v - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const last = pts.split(' ').pop()?.split(',');

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" points={pts} />
      {last && <circle cx={last[0]} cy={last[1]} r="2.5" fill={color} />}
    </svg>
  );
};

export const FleetReliabilityChart: React.FC<{ data: FleetTrendPoint[] }> = ({ data }) => {
  const w = 360;
  const h = 150;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const yMin = 70;
  const yMax = 100;
  const xFor = (i: number) => padL + (i / (data.length - 1)) * cw;
  const yFor = (v: number) => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;

  const linePts = data.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.fleetReliabilityScore).toFixed(1)}`).join(' ');
  const areaPts = `${padL},${padT + ch} ${linePts} ${xFor(data.length - 1).toFixed(1)},${padT + ch}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36">
      {[70, 80, 90, 100].map((tick) => (
        <g key={tick}>
          <line x1={padL} y1={yFor(tick)} x2={w - padR} y2={yFor(tick)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 6} y={yFor(tick) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
            {tick}
          </text>
        </g>
      ))}
      <polygon points={areaPts} fill="#2563eb" fillOpacity="0.09" />
      <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={linePts} />
      {data.map((d, i) => (
        <g key={d.weekLabel}>
          <circle cx={xFor(i)} cy={yFor(d.fleetReliabilityScore)} r="3" fill="#2563eb" />
          <text x={xFor(i)} y={h - 8} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {d.weekLabel}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const FleetDowntimeChart: React.FC<{ data: FleetTrendPoint[] }> = ({ data }) => {
  const w = 360;
  const h = 150;
  const padL = 38;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const yMax = 0.05;
  const xFor = (i: number) => padL + (i / (data.length - 1)) * cw;
  const yFor = (v: number) => padT + ch - (v / yMax) * ch;
  const linePts = data.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.downtimePerOpHr).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36">
      {[0, 0.02, 0.04].map((tick) => (
        <g key={tick}>
          <line x1={padL} y1={yFor(tick)} x2={w - padR} y2={yFor(tick)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 5} y={yFor(tick) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
            {tick.toFixed(2)}
          </text>
        </g>
      ))}
      <polyline fill="none" stroke="#d97706" strokeWidth="2" points={linePts} />
      {data.map((d, i) => (
        <g key={d.weekLabel}>
          <circle cx={xFor(i)} cy={yFor(d.downtimePerOpHr)} r="3" fill="#d97706" />
          <text x={xFor(i)} y={h - 8} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {d.weekLabel}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const FleetAlertsBarChart: React.FC<{ data: FleetTrendPoint[] }> = ({ data }) => {
  const w = 360;
  const h = 150;
  const padL = 26;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const maxTotal = 18;
  const barW = 24;
  const step = cw / data.length;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36">
      {[0, 6, 12, 18].map((tick) => {
        const y = padT + ch - (tick / maxTotal) * ch;
        return (
          <g key={tick}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
            <text x={padL - 5} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
              {tick}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const x = padL + i * step + (step - barW) / 2;
        const hInfo = (d.infoAlerts / maxTotal) * ch;
        const hAttn = (d.attentionAlerts / maxTotal) * ch;
        const hUrg = (d.urgentAlerts / maxTotal) * ch;
        const yInfo = padT + ch - hInfo;
        const yAttn = yInfo - hAttn;
        const yUrg = yAttn - hUrg;
        return (
          <g key={d.weekLabel}>
            <rect x={x} y={yInfo} width={barW} height={hInfo} fill="#3b82f6" rx="1" />
            <rect x={x} y={yAttn} width={barW} height={hAttn} fill="#f59e0b" rx="1" />
            <rect x={x} y={yUrg} width={barW} height={hUrg} fill="#dc2626" rx="1" />
            <text x={x + barW / 2} y={h - 8} textAnchor="middle" className="fill-slate-500 text-[9px]">
              {d.weekLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const MODE_BAND_FILL: Record<OperationMode, string> = {
  'Rotary Drilling': '#ecfdf5',
  Sliding: '#eff6ff',
  Circulating: '#f0f9ff',
  Connection: '#fef3c7',
  'Pumps Off': '#f1f5f9',
  Maintenance: '#dbeafe',
};

export const SensorTrendChart: React.FC<{
  points: TelemetryPoint[];
  metric: 'vibration' | 'pressureRipple' | 'motorCurrent';
  title: string;
  unit: string;
  threshold?: number;
}> = ({ points, metric, title, unit, threshold }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 680;
  const h = 185;
  const padL = 44;
  const padR = 16;
  const padT = 26;
  const padB = 28;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const vals = points.map((p) => {
    if (p.dataGap && metric === 'vibration') return null;
    if (metric === 'vibration') return p.vibrationMmS;
    if (metric === 'pressureRipple') return p.pressureRipplePsi;
    return p.motorCurrentA;
  });

  const numericVals = vals.filter((v): v is number => v !== null);
  const rawMin = Math.min(...numericVals, threshold ?? Infinity);
  const rawMax = Math.max(...numericVals, threshold ?? -Infinity);
  const min = Math.floor(rawMin * 0.85);
  const max = Math.ceil(rawMax * 1.12) || 10;

  const xFor = (i: number) => padL + (i / Math.max(1, points.length - 1)) * cw;
  const yFor = (v: number) => padT + ch - ((v - min) / (max - min || 1)) * ch;

  // Build path segments breaking on dataGap
  const segments: string[][] = [[]];
  points.forEach((p, i) => {
    const val = vals[i];
    if (val === null) {
      if (segments[segments.length - 1].length > 0) segments.push([]);
    } else {
      segments[segments.length - 1].push(`${xFor(i).toFixed(1)},${yFor(val).toFixed(1)}`);
    }
  });

  const strokeColor =
    metric === 'vibration' ? '#d97706' : metric === 'pressureRipple' ? '#2563eb' : '#0f766e';

  const hovered = hoverIdx !== null ? points[hoverIdx] : null;
  const hoveredVal = hoverIdx !== null ? vals[hoverIdx] : null;

  return (
    <div className="border border-slate-200 rounded-lg bg-white p-3">
      <div className="flex items-center justify-between mb-1.5">
        <div className="text-xs font-semibold text-slate-800">
          {title} <span className="font-normal text-slate-500">({unit})</span>
        </div>
        {hovered ? (
          <div className="text-[11px] font-mono-num text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
            {hovered.timestampLabel} · {hovered.mode} ·{' '}
            {hoveredVal !== null ? `${hoveredVal} ${unit}` : 'SENSOR GAP'}
          </div>
        ) : (
          <div className="text-[11px] text-slate-500">Hover points for operating context &amp; events</div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-44 select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Operating context background strips */}
        {points.map((p, i) => {
          const sliceW = cw / Math.max(1, points.length - 1);
          const x = Math.max(padL, xFor(i) - sliceW / 2);
          const actualW = Math.min(sliceW, padL + cw - x);
          return (
            <rect
              key={`bg-${i}`}
              x={x}
              y={padT}
              width={Math.max(1, actualW)}
              height={ch}
              fill={p.dataGap ? '#fef2f2' : MODE_BAND_FILL[p.mode]}
              opacity={0.75}
            />
          );
        })}

        {/* Y Grid */}
        {[0, 0.33, 0.66, 1].map((f) => {
          const val = min + f * (max - min);
          const y = yFor(val);
          return (
            <g key={f}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
              <text x={padL - 5} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
                {val.toFixed(metric === 'vibration' ? 1 : 0)}
              </text>
            </g>
          );
        })}

        {/* Threshold line */}
        {threshold !== undefined && (
          <g>
            <line
              x1={padL}
              y1={yFor(threshold)}
              x2={w - padR}
              y2={yFor(threshold)}
              stroke="#dc2626"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <text x={w - padR - 4} y={yFor(threshold) - 3} textAnchor="end" className="fill-red-600 text-[9px] font-medium">
              Advisory threshold ({threshold} {unit})
            </text>
          </g>
        )}

        {/* Line segments */}
        {segments.map(
          (seg, idx) =>
            seg.length > 1 && (
              <polyline
                key={idx}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2"
                strokeLinejoin="round"
                points={seg.join(' ')}
              />
            )
        )}

        {/* Event pins & gap shading */}
        {points.map((p, i) => {
          const x = xFor(i);
          const val = vals[i];
          return (
            <g key={`ev-${i}`}>
              {p.dataGap && (
                <g>
                  <line x1={x} y1={padT} x2={x} y2={padT + ch} stroke="#dc2626" strokeDasharray="2 2" />
                  <rect x={x - 24} y={padT + 2} width={48} height={14} rx={2} fill="#fee2e2" stroke="#fca5a5" />
                  <text x={x} y={padT + 12} textAnchor="middle" className="fill-red-700 text-[8px] font-semibold">
                    3.5h GAP
                  </text>
                </g>
              )}
              {p.eventTag && !p.dataGap && (
                <g>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={padT + ch}
                    stroke={p.eventType === 'maintenance' ? '#2563eb' : p.eventType === 'alert' ? '#dc2626' : '#d97706'}
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx={x}
                    cy={val !== null ? yFor(val) : padT + 10}
                    r="4"
                    fill={p.eventType === 'maintenance' ? '#2563eb' : p.eventType === 'alert' ? '#dc2626' : '#d97706'}
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                  <text
                    x={Math.min(w - padR - 4, Math.max(padL + 4, x))}
                    y={14}
                    textAnchor={i > points.length - 6 ? 'end' : 'middle'}
                    className={`text-[8.5px] font-semibold ${
                      p.eventType === 'maintenance'
                        ? 'fill-blue-700'
                        : p.eventType === 'alert'
                        ? 'fill-red-700'
                        : 'fill-amber-700'
                    }`}
                  >
                    {p.eventTag}
                  </text>
                </g>
              )}
              {hoverIdx === i && val !== null && (
                <circle cx={x} cy={yFor(val)} r="4.5" fill={strokeColor} stroke="#fff" strokeWidth="1.5" />
              )}
              {/* Invisible hover column */}
              <rect
                x={x - cw / (points.length * 2)}
                y={padT}
                width={cw / Math.max(1, points.length - 1)}
                height={ch}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          );
        })}

        {/* X axis ticks */}
        {points.map((p, i) =>
          i % Math.max(1, Math.floor(points.length / 6)) === 0 || i === points.length - 1 ? (
            <text
              key={`xt-${i}`}
              x={xFor(i)}
              y={h - 8}
              textAnchor="middle"
              className="fill-slate-500 text-[9px] font-mono-num"
            >
              {p.timestampLabel.split(' ').slice(0, 2).join(' ')}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
};

export const RiskHorizonChart: React.FC<{
  risk72h: number;
  risk7d: number;
  risk14d: number;
  horizon: '72h' | '7d' | '14d';
}> = ({ risk72h, risk7d, risk14d, horizon }) => {
  const w = 320;
  const h = 118;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const endRisk = horizon === '72h' ? risk72h : horizon === '7d' ? risk7d : risk14d;
  const midRisk = Math.round(endRisk * 0.52);
  const startRisk = 8;

  const pts = [
    { label: 'Now', val: startRisk, low: 4, high: 12 },
    { label: horizon === '72h' ? '36h' : horizon === '7d' ? '3.5d' : '7d', val: midRisk, low: Math.max(5, midRisk - 12), high: Math.min(99, midRisk + 12) },
    { label: horizon, val: endRisk, low: Math.max(8, endRisk - 14), high: Math.min(99, endRisk + 14) },
  ];

  const xFor = (i: number) => padL + (i / 2) * cw;
  const yFor = (v: number) => padT + ch - (v / 100) * ch;

  const bandPoly = [
    ...pts.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.high).toFixed(1)}`),
    ...pts.slice().reverse().map((p, i) => `${xFor(2 - i).toFixed(1)},${yFor(p.low).toFixed(1)}`),
  ].join(' ');

  const linePts = pts.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.val).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28">
      {[0, 50, 100].map((t) => (
        <g key={t}>
          <line x1={padL} y1={yFor(t)} x2={w - padR} y2={yFor(t)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 5} y={yFor(t) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
            {t}%
          </text>
        </g>
      ))}
      <polygon points={bandPoly} fill="#f59e0b" fillOpacity="0.18" />
      <polyline fill="none" stroke="#d97706" strokeWidth="2" points={linePts} />
      {pts.map((p, i) => (
        <g key={p.label}>
          <circle cx={xFor(i)} cy={yFor(p.val)} r="3.5" fill="#d97706" />
          <text x={xFor(i)} y={yFor(p.val) - 7} textAnchor="middle" className="fill-slate-800 text-[9px] font-semibold font-mono-num">
            {p.val}%
          </text>
          <text x={xFor(i)} y={h - 6} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const PredictedVsObservedChart: React.FC<{ points: TelemetryPoint[] }> = ({ points }) => {
  const w = 540;
  const h = 180;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const xFor = (i: number) => padL + (i / Math.max(1, points.length - 1)) * cw;
  const yFor = (v: number) => padT + ch - (v / 100) * ch;

  const bandPoly = [
    ...points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.healthBandHigh).toFixed(1)}`),
    ...points.slice().reverse().map((p, i) => `${xFor(points.length - 1 - i).toFixed(1)},${yFor(p.healthBandLow).toFixed(1)}`),
  ].join(' ');
  const predLine = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.predictedHealth).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
      {[25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={padL} y1={yFor(t)} x2={w - padR} y2={yFor(t)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 5} y={yFor(t) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
            {t}
          </text>
        </g>
      ))}
      <polygon points={bandPoly} fill="#2563eb" fillOpacity="0.14" />
      <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={predLine} />
      {points.map((p, i) =>
        p.observedHealth !== undefined ? (
          <g key={`obs-${i}`}>
            <circle cx={xFor(i)} cy={yFor(p.observedHealth)} r="4" fill="#0f172a" stroke="#ffffff" strokeWidth="1.2" />
          </g>
        ) : null
      )}
      {points.map((p, i) =>
        i % 7 === 0 || i === points.length - 1 ? (
          <text key={`x-${i}`} x={xFor(i)} y={h - 7} textAnchor="middle" className="fill-slate-500 text-[9px] font-mono-num">
            {p.timestampLabel.split(' ').slice(0, 2).join(' ')}
          </text>
        ) : null
      )}
    </svg>
  );
};

export const CompletenessChart: React.FC<{ data: CompletenessTrendPoint[] }> = ({ data }) => {
  const w = 660;
  const h = 168;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  const yMin = 75;
  const yMax = 100;
  const xFor = (i: number) => padL + (i / (data.length - 1)) * cw;
  const yFor = (v: number) => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;

  const mkLine = (key: 'edr' | 'plc' | 'vibration' | 'maintLogs') =>
    data.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d[key]).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
      {[75, 85, 95, 100].map((t) => (
        <g key={t}>
          <line x1={padL} y1={yFor(t)} x2={w - padR} y2={yFor(t)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 5} y={yFor(t) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-num">
            {t}%
          </text>
        </g>
      ))}
      <polyline fill="none" stroke="#16a34a" strokeWidth="1.8" points={mkLine('edr')} />
      <polyline fill="none" stroke="#2563eb" strokeWidth="1.8" points={mkLine('plc')} />
      <polyline fill="none" stroke="#d97706" strokeWidth="2.2" points={mkLine('vibration')} />
      <polyline fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" points={mkLine('maintLogs')} />
      {data.map((d, i) => (
        <g key={d.dateLabel}>
          {d.note && (
            <g>
              <circle cx={xFor(i)} cy={yFor(d.vibration)} r="4.5" fill="#dc2626" stroke="#fff" strokeWidth="1.4" />
              <text x={xFor(i)} y={yFor(d.vibration) + 14} textAnchor="middle" className="fill-red-700 text-[8.5px] font-semibold">
                {d.note}
              </text>
            </g>
          )}
          <text x={xFor(i)} y={h - 7} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {d.dateLabel}
          </text>
        </g>
      ))}
    </svg>
  );
};
