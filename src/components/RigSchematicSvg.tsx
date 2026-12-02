import React, { useRef, useState } from 'react';
import { Rotate3d, ZoomIn, ZoomOut } from 'lucide-react';
import { HealthStatus, RigSystemId, RigSystemSummary } from '../types';

interface RigSchematicSvgProps {
  systems: RigSystemSummary[];
  selectedSystemId: RigSystemId;
  onSelectSystem: (id: RigSystemId) => void;
}

type Vec3 = [number, number, number];

const STATUS_STYLE: Record<
  HealthStatus,
  { stroke: string; badgeBg: string; pillBg: string; label: string }
> = {
  normal: { stroke: '#16a34a', badgeBg: '#16a34a', pillBg: '#dcfce7', label: 'OK' },
  attention: { stroke: '#d97706', badgeBg: '#d97706', pillBg: '#fef3c7', label: 'ATTN' },
  urgent: { stroke: '#dc2626', badgeBg: '#dc2626', pillBg: '#fee2e2', label: 'RISK' },
  info: { stroke: '#2563eb', badgeBg: '#2563eb', pillBg: '#dbeafe', label: 'INFO' },
};

export const RigSchematicSvg: React.FC<RigSchematicSvgProps> = ({
  systems,
  selectedSystemId,
  onSelectSystem,
}) => {
  const [yawDeg, setYawDeg] = useState<number>(-26);
  const [pitchDeg, setPitchDeg] = useState<number>(21);
  const [zoom, setZoom] = useState<number>(1.0);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const byId = Object.fromEntries(systems.map((s) => [s.id, s])) as Record<
    RigSystemId,
    RigSystemSummary
  >;
  const sysStyle = (id: RigSystemId) => STATUS_STYLE[byId[id]?.status ?? 'normal'];
  const isSel = (id: RigSystemId) => selectedSystemId === id;

  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const cx = 445;
  const cy = 300;
  const scale = 1.0 * zoom;

  const proj = ([x, y, z]: Vec3): [number, number] => {
    const rx = x * Math.cos(yaw) - z * Math.sin(yaw);
    const rz = x * Math.sin(yaw) + z * Math.cos(yaw);
    const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
    const depth = y * Math.sin(pitch) + rz * Math.cos(pitch);
    const persp = 960 / (960 + depth * 0.45);
    return [cx + rx * scale * persp, cy - ry * scale * persp];
  };

  const ptsStr = (arr: Vec3[]) =>
    arr.map((v) => proj(v).map((n) => n.toFixed(1)).join(',')).join(' ');

  const renderBox = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    colors: { front: string; side: string; top: string; stroke: string; strokeWidth?: number }
  ) => {
    const frontFace: Vec3[] = [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ];
    const rightFace: Vec3[] = [
      [x1, y0, z1],
      [x1, y0, z0],
      [x1, y1, z0],
      [x1, y1, z1],
    ];
    const leftFace: Vec3[] = [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ];
    const topFace: Vec3[] = [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ];
    const showRight = yawDeg <= 0;
    const sw = colors.strokeWidth ?? 1.05;

    return (
      <g>
        <polygon points={ptsStr(frontFace)} fill={colors.front} stroke={colors.stroke} strokeWidth={sw} strokeLinejoin="round" />
        <polygon
          points={ptsStr(showRight ? rightFace : leftFace)}
          fill={colors.side}
          stroke={colors.stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <polygon points={ptsStr(topFace)} fill={colors.top} stroke={colors.stroke} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    );
  };

  // Mast geometry
  const mastBaseY = 66;
  const mastTopY = 285;
  const mastCX = 58;
  const mastCZ = -12;
  const baseHalf = 33;
  const topHalf = 11;

  const legAt = (dx: number, dz: number, t: number): Vec3 => {
    const half = baseHalf + (topHalf - baseHalf) * t;
    const y = mastBaseY + (mastTopY - mastBaseY) * t;
    return [mastCX + dx * half, y, mastCZ + dz * half];
  };

  const mastLevels = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const corners: [number, number][] = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = { x: e.clientX, y: e.clientY, yaw: yawDeg, pitch: pitchDeg };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setYawDeg(Math.max(-55, Math.min(55, dragRef.current.yaw + dx * 0.35)));
    setPitchDeg(Math.max(8, Math.min(36, dragRef.current.pitch + dy * 0.2)));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  // Clean non-numbered system callout tag (no yellow numbered dots)
  const calloutTag = (
    id: RigSystemId,
    anchor: Vec3,
    title: string,
    sub: string,
    dx: number,
    dy: number,
    phaseTag?: string
  ) => {
    const [ax, ay] = proj(anchor);
    const bx = ax + dx;
    const by = ay + dy;
    const st = sysStyle(id);
    const sel = isSel(id);

    return (
      <g
        key={id}
        className="cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onSelectSystem(id);
        }}
        role="button"
        aria-label={`Select ${title}`}
      >
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={st.stroke} strokeWidth={sel ? 2.2 : 1.4} strokeDasharray="3 2" />
        <circle cx={ax} cy={ay} r="3.8" fill={st.badgeBg} stroke="#ffffff" strokeWidth="1.2" />
        <rect
          x={bx - 66}
          y={by - 19}
          width="132"
          height="36"
          rx="5"
          fill={sel ? '#0B2545' : '#ffffff'}
          stroke={st.stroke}
          strokeWidth={sel ? 2.4 : 1.5}
        />
        <rect x={bx - 61} y={by - 14} width="32" height="14" rx="3" fill={st.badgeBg} />
        <text x={bx - 45} y={by - 4} textAnchor="middle" className="fill-white text-[8px] font-bold">
          {st.label}
        </text>
        <text
          x={bx - 24}
          y={by - 4}
          className={`text-[9.5px] font-bold ${sel ? 'fill-white' : 'fill-slate-900'}`}
        >
          {title}
        </text>
        <text
          x={bx - 60}
          y={by + 11}
          className={`text-[8.5px] font-mono-num ${sel ? 'fill-blue-200' : 'fill-slate-600'}`}
        >
          {phaseTag ? `${phaseTag} · ${sub}` : sub}
        </text>
      </g>
    );
  };

  return (
    <div className="metallic-card border rounded-xl p-3.5">
      {/* Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Rotate3d className="w-4 h-4 text-blue-700" />
            <span>Full Drilling Rig Pad Layout — Interactive 3D Twin (Drag to Orbit)</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => {
              setYawDeg(-26);
              setPitchDeg(21);
              setZoom(1.0);
            }}
            className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-800"
          >
            Full Rig Pad 3D
          </button>
          <button
            onClick={() => {
              setYawDeg(0);
              setPitchDeg(10);
              setZoom(1.08);
            }}
            className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-800"
          >
            Derrick &amp; Top Drive
          </button>
          <button
            onClick={() => {
              setYawDeg(-38);
              setPitchDeg(28);
              setZoom(1.16);
            }}
            className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-800"
          >
            Gensets &amp; Mud Pumps
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.82, Number((z - 0.1).toFixed(2))))}
            aria-label="Zoom out"
            className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            aria-label="Zoom in"
            className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 890 445"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-auto rounded-lg border border-slate-400 bg-gradient-to-b from-[#0B223E] via-[#132F52] to-[#1A3B63] cursor-grab active:cursor-grabbing select-none touch-none"
      >
        {/* Pad Perimeter Ground Plane */}
        <polygon
          points={ptsStr([
            [-365, 0, -185],
            [365, 0, -185],
            [365, 0, 185],
            [-365, 0, 185],
          ])}
          fill="#263345"
          stroke="#475569"
          strokeWidth="1.4"
        />
        {[-280, -180, -80, 20, 120, 220, 320].map((gx) => (
          <line
            key={`gx-${gx}`}
            x1={proj([gx, 0, -175])[0]}
            y1={proj([gx, 0, -175])[1]}
            x2={proj([gx, 0, 175])[0]}
            y2={proj([gx, 0, 175])[1]}
            stroke="#334155"
            strokeWidth="0.7"
          />
        ))}
        {[-120, -60, 0, 60, 120].map((gz) => (
          <line
            key={`gz-${gz}`}
            x1={proj([-355, 0, gz])[0]}
            y1={proj([-355, 0, gz])[1]}
            x2={proj([355, 0, gz])[0]}
            y2={proj([355, 0, gz])[1]}
            stroke="#334155"
            strokeWidth="0.7"
          />
        ))}

        {/* 1. PIPE RACK & DRILLPIPE STACK (Front-Right Pad) */}
        {renderBox(-48, 0, 96, 32, 10, 152, {
          front: '#475569',
          side: '#334155',
          top: '#64748b',
          stroke: '#1e293b',
        })}
        {[106, 118, 130, 142].map((pz) => (
          <line
            key={`pipe-${pz}`}
            x1={proj([-44, 12, pz])[0]}
            y1={proj([-44, 12, pz])[1]}
            x2={proj([28, 12, pz])[0]}
            y2={proj([28, 12, pz])[1]}
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />
        ))}

        {/* 2. SHALE SHAKER SKID + ACTIVE MUD TANKS (Back-Left) */}
        {renderBox(-330, 0, -115, -195, 38, -28, {
          front: '#334155',
          side: '#1e293b',
          top: '#0284c7',
          stroke: '#64748b',
        })}
        {/* Mud fluid inside pits */}
        <polygon
          points={ptsStr([
            [-320, 38.5, -36],
            [-205, 38.5, -36],
            [-205, 38.5, -106],
            [-320, 38.5, -106],
          ])}
          fill="#0ea5e9"
          fillOpacity="0.45"
        />
        {/* Shale Shakers on tank roof */}
        {renderBox(-322, 38, -105, -282, 52, -72, {
          front: '#d97706',
          side: '#b45309',
          top: '#fbbf24',
          stroke: '#78350f',
        })}
        {/* Suction Line from Tanks to Mud Pump Skid */}
        <polyline
          points={ptsStr([
            [-245, 16, -28],
            [-245, 16, 20],
            [-215, 16, 20],
          ])}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* 3. TRIPLEX MUD PUMP HOUSE SKID (MP-01, MP-02, MP-03) */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onSelectSystem('mud-pumps');
          }}
        >
          {/* Steel skid pad */}
          {renderBox(-242, 0, 12, -62, 7, 132, {
            front: '#475569',
            side: '#334155',
            top: '#64748b',
            stroke: isSel('mud-pumps') ? '#f59e0b' : '#94a3b8',
            strokeWidth: isSel('mud-pumps') ? 2.2 : 1.1,
          })}
          {/* Three Realistic Triplex Mud Pumps (Power-End + Fluid-End + Dampener) */}
          {[
            { id: 'MP-01', x0: -230, x1: -186, colorFront: '#16a34a', colorSide: '#15803d', colorTop: '#4ade80' },
            {
              id: 'MP-02',
              x0: -172,
              x1: -128,
              colorFront: sysStyle('mud-pumps').badgeBg,
              colorSide: sysStyle('mud-pumps').stroke,
              colorTop: '#fcd34d',
            },
            { id: 'MP-03', x0: -114, x1: -72, colorFront: '#64748b', colorSide: '#475569', colorTop: '#94a3b8' },
          ].map((p) => (
            <g key={p.id}>
              {/* Power-End Motor & Crankcase */}
              {renderBox(p.x0, 7, 24, p.x1, 34, 82, {
                front: p.colorFront,
                side: p.colorSide,
                top: p.colorTop,
                stroke: '#0f172a',
              })}
              {/* Fluid-End Forged Manifold */}
              {renderBox(p.x0 + 4, 7, 82, p.x1 - 4, 28, 114, {
                front: '#cbd5e1',
                side: '#94a3b8',
                top: '#e2e8f0',
                stroke: '#1e293b',
              })}
              {/* Spherical Pulsation Dampener */}
              <circle
                cx={proj([(p.x0 + p.x1) / 2, 34, 98])[0]}
                cy={proj([(p.x0 + p.x1) / 2, 34, 98])[1]}
                r="5.5"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="1"
              />
            </g>
          ))}
        </g>

        {/* 4. POWER GENERATORS & SCR CONTROL HOUSE (Right Side of Pad) */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onSelectSystem('engines');
          }}
        >
          {/* SCR Switchgear House */}
          {renderBox(182, 0, 26, 315, 36, 78, {
            front: '#334155',
            side: '#1e293b',
            top: '#64748b',
            stroke: isSel('engines') ? '#60a5fa' : '#0f172a',
          })}
          {/* 3x Diesel-Electric Power Generators */}
          {[0, 1, 2].map((idx) => (
            <g key={`gen-${idx}`}>
              {renderBox(186 + idx * 45, 0, -95, 222 + idx * 45, 40, 8, {
                front: idx === 2 ? '#0f766e' : '#0d9488',
                side: '#115e59',
                top: '#5eead4',
                stroke: isSel('engines') ? '#ffffff' : '#042f2e',
                strokeWidth: isSel('engines') ? 1.8 : 1,
              })}
              {/* Exhaust stack */}
              <line
                x1={proj([204 + idx * 45, 40, -72])[0]}
                y1={proj([204 + idx * 45, 40, -72])[1]}
                x2={proj([204 + idx * 45, 58, -72])[0]}
                y2={proj([204 + idx * 45, 58, -72])[1]}
                stroke="#cbd5e1"
                strokeWidth="3.2"
              />
            </g>
          ))}
        </g>

        {/* 5. RIG SUBSTRUCTURE, BOP, DOGHOUSE & RIG FLOOR */}
        {/* BOP Stack at Wellhead */}
        {renderBox(46, 0, -24, 70, 56, 0, {
          front: '#dc2626',
          side: '#991b1b',
          top: '#ef4444',
          stroke: '#450a0a',
        })}
        {/* Substructure Beams */}
        {renderBox(-2, 0, -64, 18, 60, 42, {
          front: '#475569',
          side: '#334155',
          top: '#64748b',
          stroke: '#1e293b',
        })}
        {renderBox(102, 0, -64, 122, 60, 42, {
          front: '#475569',
          side: '#334155',
          top: '#64748b',
          stroke: '#1e293b',
        })}
        {/* Rig Floor Deck */}
        {renderBox(-8, 58, -68, 128, 66, 48, {
          front: '#64748b',
          side: '#475569',
          top: '#94a3b8',
          stroke: '#e2e8f0',
        })}
        {/* Driller's Doghouse */}
        {renderBox(-42, 58, -56, -8, 92, -10, {
          front: '#1d4ed8',
          side: '#1e3a8a',
          top: '#60a5fa',
          stroke: '#0f172a',
        })}
        {/* V-Door Pipe Ramp */}
        <polygon
          points={ptsStr([
            [-32, 0, 88],
            [18, 60, 48],
            [42, 60, 48],
            [-8, 0, 88],
          ])}
          fill="#475569"
          stroke="#94a3b8"
          strokeWidth="1.2"
        />

        {/* 6. DRAWWORKS WINCH HOUSING */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onSelectSystem('drawworks');
          }}
        >
          {renderBox(88, 66, -34, 122, 92, 12, {
            front: '#2563eb',
            side: '#1d4ed8',
            top: '#60a5fa',
            stroke: isSel('drawworks') ? '#fef08a' : '#1e3a8a',
            strokeWidth: isSel('drawworks') ? 2 : 1.1,
          })}
          <line
            x1={proj([102, 92, -12])[0]}
            y1={proj([102, 92, -12])[1]}
            x2={proj([68, 285, -12])[0]}
            y2={proj([68, 285, -12])[1]}
            stroke="#e2e8f0"
            strokeWidth="1.4"
            strokeDasharray="4 2"
          />
        </g>

        {/* 7. 3D TAPERED STEEL DERRICK / MAST + TOP DRIVE */}
        <g>
          {mastLevels.slice(0, -1).map((t0, idx) => {
            const t1 = mastLevels[idx + 1];
            return (
              <g key={`bay-${idx}`}>
                {corners.map(([dx, dz], cIdx) => {
                  const [nx, nz] = corners[(cIdx + 1) % 4];
                  const p00 = proj(legAt(dx, dz, t0));
                  const p01 = proj(legAt(nx, nz, t0));
                  const p10 = proj(legAt(dx, dz, t1));
                  const p11 = proj(legAt(nx, nz, t1));
                  const isBack = dz < 0 && nz < 0;
                  return (
                    <g key={`f-${idx}-${cIdx}`} opacity={isBack ? 0.45 : 0.94}>
                      <line x1={p00[0]} y1={p00[1]} x2={p01[0]} y2={p01[1]} stroke="#94a3b8" strokeWidth="1.4" />
                      <line x1={p00[0]} y1={p00[1]} x2={p11[0]} y2={p11[1]} stroke="#64748b" strokeWidth="1" />
                      <line x1={p01[0]} y1={p01[1]} x2={p10[0]} y2={p10[1]} stroke="#64748b" strokeWidth="1" />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {corners.map(([dx, dz], idx) => {
            const b = proj(legAt(dx, dz, 0));
            const t = proj(legAt(dx, dz, 1));
            return (
              <line
                key={`col-${idx}`}
                x1={b[0]}
                y1={b[1]}
                x2={t[0]}
                y2={t[1]}
                stroke="#e2e8f0"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}

          {/* Monkeyboard / Racking Platform */}
          {renderBox(36, 186, -34, 80, 191, 10, {
            front: '#f59e0b',
            side: '#d97706',
            top: '#fcd34d',
            stroke: '#78350f',
          })}

          {/* Crown Block */}
          {renderBox(44, 285, -26, 72, 297, 2, {
            front: '#f59e0b',
            side: '#b45309',
            top: '#fde68a',
            stroke: '#451a03',
          })}

          {/* Drillstring */}
          <line
            x1={proj([58, 285, -12])[0]}
            y1={proj([58, 285, -12])[1]}
            x2={proj([58, 0, -12])[0]}
            y2={proj([58, 0, -12])[1]}
            stroke="#f8fafc"
            strokeWidth="2.4"
          />

          {/* TOP DRIVE SYSTEM */}
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSystem('top-drive');
            }}
          >
            {renderBox(46, 206, -23, 70, 238, -1, {
              front: '#eab308',
              side: '#ca8a04',
              top: '#fef08a',
              stroke: isSel('top-drive') ? '#ffffff' : '#713f12',
              strokeWidth: isSel('top-drive') ? 2.4 : 1.4,
            })}
          </g>
        </g>

        {/* 8. HIGH-PRESSURE STANDPIPE & ROTARY HOSE */}
        <g
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onSelectSystem('piping');
          }}
        >
          <polyline
            points={ptsStr([
              [-150, 28, 102],
              [-150, 44, 102],
              [24, 44, 24],
              [24, 242, 4],
              [58, 238, -12],
            ])}
            fill="none"
            stroke={sysStyle('piping').badgeBg}
            strokeWidth={isSel('piping') ? 5.5 : 4}
            strokeLinejoin="round"
          />
          <polyline
            points={ptsStr([
              [-150, 28, 102],
              [-150, 44, 102],
              [24, 44, 24],
              [24, 242, 4],
              [58, 238, -12],
            ])}
            fill="none"
            stroke="#93c5fd"
            strokeWidth="1.6"
            strokeDasharray="6 6"
            strokeLinejoin="round"
          />
        </g>

        {/* 9. CLEAN NON-NUMBERED CALLOUT PINS */}
        {calloutTag(
          'mud-pumps',
          [-150, 36, 68],
          'Triplex Mud Pumps',
          byId['mud-pumps']?.keyMetricValue ?? '',
          -62,
          -62,
          'MVP'
        )}
        {calloutTag(
          'piping',
          [24, 140, 14],
          'HP Standpipe',
          byId['piping']?.keyMetricValue ?? '',
          -98,
          -10
        )}
        {calloutTag(
          'top-drive',
          [58, 222, -12],
          'Top Drive',
          byId['top-drive']?.keyMetricValue ?? '',
          118,
          -26,
          'Phase 2'
        )}
        {calloutTag(
          'drawworks',
          [105, 84, -10],
          'Drawworks',
          byId['drawworks']?.keyMetricValue ?? '',
          122,
          -26
        )}
        {calloutTag(
          'engines',
          [245, 42, -45],
          'Power Generators',
          byId['engines']?.keyMetricValue ?? '',
          14,
          -62,
          'Phase 3'
        )}
      </svg>
    </div>
  );
};
