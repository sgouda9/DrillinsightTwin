import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  Filter,
  Gauge,
  Layers,
  MapPin,
  TrendingDown,
  Wrench,
  Zap,
} from 'lucide-react';
import { BASINS, FLEET_TRENDS } from '../data/mockData';
import { BasinId, EquipmentAlert, MaintenanceEntry, NavTab, RigSummary } from '../types';
import { FleetAlertsBarChart, FleetDowntimeChart, FleetReliabilityChart } from '../components/Charts';
import { ModeBadge, StatusBadge } from '../components/StatusBadge';

interface FleetOverviewViewProps {
  rigs: RigSummary[];
  alerts: EquipmentAlert[];
  maintenanceLogs: MaintenanceEntry[];
  onOpenRigTwin: (rigId: string) => void;
  onNavigateTab: (tab: NavTab, opts?: { alertSeverityFilter?: 'all' | 'urgent' | 'attention' }) => void;
}

const BASIN_GEO_COORDS: Record<
  BasinId,
  { cx: number; cy: number; rx: number; ry: number; rot: number; labelX: number; labelY: number }
> = {
  williston: { cx: 148, cy: 48, rx: 22, ry: 13, rot: -12, labelX: 148, labelY: 27 },
  'permian-delaware': { cx: 128, cy: 175, rx: 14, ry: 17, rot: -15, labelX: 90, labelY: 162 },
  'permian-midland': { cx: 152, cy: 172, rx: 13, ry: 15, rot: 8, labelX: 192, labelY: 160 },
  'eagle-ford': { cx: 174, cy: 208, rx: 24, ry: 9, rot: -32, labelX: 214, labelY: 216 },
};

export const FleetOverviewView: React.FC<FleetOverviewViewProps> = ({
  rigs,
  alerts,
  maintenanceLogs,
  onOpenRigTwin,
  onNavigateTab,
}) => {
  const [selectedBasin, setSelectedBasin] = useState<BasinId | 'all'>('all');
  const [onlyHighRisk, setOnlyHighRisk] = useState(false);

  const filteredRigs = useMemo(() => {
    return rigs
      .filter((r) => (selectedBasin === 'all' ? true : r.basinId === selectedBasin))
      .filter((r) => (onlyHighRisk ? r.reliabilityRiskScore >= 50 : true))
      .slice()
      .sort((a, b) => b.reliabilityRiskScore - a.reliabilityRiskScore);
  }, [rigs, selectedBasin, onlyHighRisk]);

  const activeCount = rigs.filter((r) => r.active).length;
  const avgAvailability = (
    rigs.reduce((acc, r) => acc + r.availabilityPct, 0) / rigs.length
  ).toFixed(1);
  const avgDowntimePerHr = (
    rigs.reduce((acc, r) => acc + r.downtimePerOpHr, 0) / rigs.length
  ).toFixed(3);
  const highPriorityAlerts = alerts.filter(
    (a) =>
      (a.severity === 'urgent' || a.severity === 'attention') &&
      (a.status === 'Open' || a.status === 'Acknowledged')
  ).length;
  const componentsNearingService = rigs.reduce(
    (acc, r) =>
      acc +
      r.mudPumps.reduce(
        (pAcc, p) =>
          pAcc +
          p.components.filter(
            (c) =>
              c.status === 'attention' ||
              c.status === 'urgent' ||
              c.prediction.remainingLifeMinHrs < 120
          ).length,
        0
      ),
    0
  );
  const recentMaintCount = maintenanceLogs.length;

  const totalPumpOpHrs = rigs.reduce(
    (acc, r) => acc + r.mudPumps.reduce((pa, p) => pa + p.operatingHoursTotal, 0),
    0
  );
  const avgRepairCost = (
    rigs.reduce((acc, r) => acc + r.repairCostPerOpHr, 0) / rigs.length
  ).toFixed(2);
  const avgReplacementRate = (
    rigs.reduce((acc, r) => acc + r.componentReplacementRate30d, 0) / rigs.length
  ).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Fleet Reliability &amp; Mud-Pump MVP Operations
          </h1>
          <p className="text-[13px] text-slate-700 mt-0.5">
            10 rigs · 4 US basins · Focused on cutting mud-pump Non-Productive Time (NPT) via early component warnings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setOnlyHighRisk((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold shadow-xs transition-all ${
              onlyHighRisk
                ? 'bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{onlyHighRisk ? 'Risk >= 50 Active' : 'Filter: Elevated Risk Only'}</span>
          </button>
          {selectedBasin !== 'all' && (
            <button
              onClick={() => setSelectedBasin('all')}
              className="px-3.5 py-2 rounded-lg bg-[#0B2545] hover:bg-blue-900 text-xs font-semibold text-white shadow-xs"
            >
              Show All Basins
            </button>
          )}
        </div>
      </div>

      {/* Mud-Pump MVP NPT Reduction Infographic + Production Rollout Roadmap */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* NPT Reduction Infographic */}
        <div className="xl:col-span-6 metallic-card border rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Mud-Pump MVP Value: Avoiding Unplanned NPT
                </h2>
                <p className="text-xs text-slate-600">
                  Early valve/liner warning shifts failures into scheduled bit trips
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-bold">
              Illustrative Demo Scenario
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Reactive Bar */}
            <div className="p-2.5 rounded-lg bg-red-50/70 border border-red-200">
              <div className="flex items-center justify-between font-semibold text-red-900 mb-1.5">
                <span>Reactive: Unplanned Mid-Stand Valve Washout</span>
                <span className="font-mono-num">~8 – 14 hrs NPT</span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-red-100 overflow-hidden flex">
                <div className="bg-red-600 h-full w-[78%]" />
              </div>
              <div className="text-[11.5px] text-red-800 mt-1">
                Emergency pump drop · pressure loss · unscheduled fluid-end teardown
              </div>
            </div>

            {/* Predictive MVP Bar */}
            <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200">
              <div className="flex items-center justify-between font-semibold text-emerald-950 mb-1.5">
                <span>DrillSightTwin MVP: 45–95 Op Hrs Lead Warning (MP-02)</span>
                <span className="font-mono-num text-emerald-800">~1.5 hrs Planned PM</span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-emerald-100 overflow-hidden flex">
                <div className="bg-emerald-600 h-full w-[16%]" />
              </div>
              <div className="text-[11.5px] text-emerald-900 mt-1">
                Bundle seat swap into scheduled bit trip / connection · Illustrative 6–12 hrs NPT avoided
              </div>
            </div>
          </div>
        </div>

        {/* MVP Production Rollout Roadmap Infographic */}
        <div className="xl:col-span-6 metallic-card border rounded-xl p-4 flex flex-col justify-between space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 border border-blue-300 flex items-center justify-center">
                <Layers className="w-4 h-4 text-blue-700" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Production Rollout Roadmap (MVP → Full Rig)
                </h2>
                <p className="text-xs text-slate-600">
                  Prove value on high-wear Mud Pumps first, then scale across critical rotating &amp; power assets
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <button
              onClick={() => onNavigateTab('equipment-health')}
              className="text-left p-3 rounded-lg bg-[#0B2545] text-white border border-blue-700 hover:bg-blue-950 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10.5px] font-extrabold">
                  PHASE 1 · MVP
                </span>
                <Gauge className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="font-bold text-sm mt-1">Mud Pumps</div>
              <div className="text-[11.5px] text-blue-100 mt-0.5">
                Valves, seats, pistons, liners, fluid/power-end RUL
              </div>
            </button>

            <button
              onClick={() => onOpenRigTwin('rig-falcon-07')}
              className="text-left p-3 rounded-lg bg-slate-50 border border-slate-300 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[10.5px] font-bold">
                  PHASE 2 · NEXT
                </span>
                <Cpu className="w-4 h-4 text-blue-600" />
              </div>
              <div className="font-bold text-sm text-slate-900 mt-1">Top Drive</div>
              <div className="text-[11.5px] text-slate-600 mt-0.5">
                Quill bearings, VFD torque ripple, gearbox lube health
              </div>
            </button>

            <button
              onClick={() => onOpenRigTwin('rig-falcon-07')}
              className="text-left p-3 rounded-lg bg-slate-50 border border-slate-300 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-[10.5px] font-bold">
                  PHASE 3 · SCALE
                </span>
                <Zap className="w-4 h-4 text-amber-600" />
              </div>
              <div className="font-bold text-sm text-slate-900 mt-1">Power Generators</div>
              <div className="text-[11.5px] text-slate-600 mt-0.5">
                Genset cylinder EGT, SCR bus load &amp; excitation health
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 5 Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          onClick={() => {
            setSelectedBasin('all');
            setOnlyHighRisk(false);
          }}
          className="text-left metallic-card border hover:border-blue-500 rounded-xl p-4 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Active Rigs &amp; Avail.</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-slate-900">
              {activeCount}/{rigs.length}
            </span>
            <span className="text-xs font-bold font-mono-num text-emerald-700">
              {avgAvailability}%
            </span>
          </div>
          <div className="mt-1.5 text-xs text-blue-700 font-semibold flex items-center gap-1">
            <span>Show full fleet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <button
          onClick={() => onOpenRigTwin('rig-falcon-07')}
          className="text-left metallic-card border hover:border-blue-500 rounded-xl p-4 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Downtime / Op Hr</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-slate-900">
              {avgDowntimePerHr}
            </span>
            <span className="text-xs text-slate-600">hrs / op hr</span>
          </div>
          <div className="mt-1.5 text-xs text-blue-700 font-semibold flex items-center gap-1">
            <span>Open Rig Falcon-07</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('maintenance', { alertSeverityFilter: 'attention' })}
          className="text-left metallic-card border hover:border-red-500 rounded-xl p-4 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>High-Priority Alerts</span>
            <AlertOctagon className="w-4 h-4 text-red-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-red-700">
              {highPriorityAlerts}
            </span>
            <span className="text-xs text-slate-600">urgent / attention</span>
          </div>
          <div className="mt-1.5 text-xs text-blue-700 font-semibold flex items-center gap-1">
            <span>Triage alert queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <button
          onClick={() => {
            onOpenRigTwin('rig-falcon-07');
            onNavigateTab('equipment-health');
          }}
          className="text-left metallic-card border hover:border-amber-500 rounded-xl p-4 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Near Service Window</span>
            <Gauge className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-amber-700">
              {componentsNearingService}
            </span>
            <span className="text-xs text-slate-600">&lt;120 op hrs RUL</span>
          </div>
          <div className="mt-1.5 text-xs text-blue-700 font-semibold flex items-center gap-1">
            <span>Inspect MP-02 health</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('maintenance')}
          className="text-left metallic-card border hover:border-blue-500 rounded-xl p-4 transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Maint. Actions Logged</span>
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-slate-900">
              {recentMaintCount}
            </span>
            <span className="text-xs text-slate-600">CMMS + field</span>
          </div>
          <div className="mt-1.5 text-xs text-blue-700 font-semibold flex items-center gap-1">
            <span>Log / view history</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* Main Middle Grid: Realistic US Oilfield Basin Map + Ranked Rig Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Realistic US Geographic Basin Map */}
        <div className="xl:col-span-5 metallic-card border rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>US Oilfield Basin Map (Simulated Filter)</span>
              </h2>
              <p className="text-xs text-slate-600">
                Click any geological basin or cluster pin to filter fleet rigs.
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 360 245"
            className="w-full h-auto rounded-lg border border-slate-300 bg-[#0E243F] my-1.5"
          >
            <defs>
              <pattern id="mapLatLon" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1d3b61" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="360" height="245" fill="url(#mapLatLon)" />

            {/* Realistic US Lower-48 Silhouette */}
            <path
              d="M 28 24 L 92 22 L 178 24 L 222 30 L 266 42 L 325 32 L 336 52 L 315 76 L 308 112 L 292 146 L 280 185 L 270 198 L 262 172 L 236 178 L 204 188 L 185 210 L 176 232 L 160 222 L 138 192 L 106 184 L 78 172 L 42 154 L 24 102 L 22 52 Z"
              fill="#193458"
              stroke="#476c99"
              strokeWidth="1.2"
            />

            {/* Key Oilfield State Outlines (MT, ND, WY, CO, NM, TX, OK, LA) */}
            {/* Montana & North Dakota */}
            <path d="M 78 23 L 136 23 L 136 62 L 78 62 Z" fill="none" stroke="#365985" strokeWidth="0.8" />
            <path d="M 136 23 L 178 24 L 180 58 L 136 58 Z" fill="#1e3d66" stroke="#4f75a5" strokeWidth="0.9" />
            <text x="158" y="38" textAnchor="middle" className="fill-slate-400 text-[7px] font-semibold">ND</text>
            {/* Wyoming & Colorado */}
            <path d="M 88 62 L 136 62 L 136 98 L 88 98 Z" fill="none" stroke="#365985" strokeWidth="0.8" />
            <path d="M 96 98 L 146 98 L 146 134 L 96 134 Z" fill="none" stroke="#365985" strokeWidth="0.8" />
            {/* New Mexico */}
            <path d="M 96 134 L 136 134 L 136 182 L 96 178 Z" fill="#1d3b62" stroke="#4f75a5" strokeWidth="0.8" />
            <text x="114" y="148" textAnchor="middle" className="fill-slate-400 text-[7px] font-semibold">NM</text>
            {/* Texas */}
            <path
              d="M 136 134 L 162 134 L 162 152 L 210 156 L 214 192 L 185 210 L 174 231 L 154 206 L 136 184 Z"
              fill="#1e3f68"
              stroke="#5b84b8"
              strokeWidth="1"
            />
            <text x="172" y="180" textAnchor="middle" className="fill-slate-300 text-[7.5px] font-semibold">TX</text>
            {/* Oklahoma & Louisiana */}
            <path d="M 146 134 L 210 134 L 210 156 L 162 152 L 162 134 Z" fill="none" stroke="#365985" strokeWidth="0.8" />
            <path d="M 214 172 L 244 172 L 248 198 L 214 194 Z" fill="none" stroke="#365985" strokeWidth="0.8" />
            <text x="230" y="187" textAnchor="middle" className="fill-slate-400 text-[6.5px]">LA</text>

            {/* Gulf of Mexico Water Label */}
            <text x="242" y="224" textAnchor="middle" className="fill-sky-400/50 text-[7.5px] italic tracking-wider">
              GULF OF MEXICO
            </text>

            {/* Selectable Shaded Geological Basin Polygons & Rig Cluster Pins */}
            {BASINS.map((b) => {
              const geo = BASIN_GEO_COORDS[b.id];
              const bRigs = rigs.filter((r) => r.basinId === b.id);
              const hasUrgent = bRigs.some((r) => r.status === 'urgent');
              const hasAttn = bRigs.some((r) => r.status === 'attention');
              const pinColor = hasUrgent ? '#ef4444' : hasAttn ? '#f59e0b' : '#22c55e';
              const isSelected = selectedBasin === b.id;

              return (
                <g
                  key={b.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedBasin(isSelected ? 'all' : b.id)}
                >
                  <ellipse
                    cx={geo.cx}
                    cy={geo.cy}
                    rx={geo.rx}
                    ry={geo.ry}
                    transform={`rotate(${geo.rot} ${geo.cx} ${geo.cy})`}
                    fill={pinColor}
                    fillOpacity={isSelected ? 0.36 : 0.18}
                    stroke={isSelected ? '#ffffff' : pinColor}
                    strokeWidth={isSelected ? 1.8 : 1.1}
                  />
                  {/* Cluster Badge */}
                  <circle cx={geo.cx} cy={geo.cy} r="7.5" fill={pinColor} stroke="#0f172a" strokeWidth="1.2" />
                  <text
                    x={geo.cx}
                    y={geo.cy + 2.8}
                    textAnchor="middle"
                    className="fill-slate-950 text-[8.5px] font-extrabold font-mono-num"
                  >
                    {bRigs.length}
                  </text>
                  {/* Basin Name Callout */}
                  <text
                    x={geo.labelX}
                    y={geo.labelY}
                    textAnchor="middle"
                    className={`text-[7.5px] font-bold ${isSelected ? 'fill-amber-300' : 'fill-slate-100'}`}
                  >
                    {b.name.replace('Permian — ', 'Perm. ').replace(' / Bakken', '')}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Basin Quick Filter Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {BASINS.map((b) => {
              const bRigs = rigs.filter((r) => r.basinId === b.id);
              const activeInBasin = bRigs.filter((r) => r.active).length;
              const isSelected = selectedBasin === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBasin(isSelected ? 'all' : b.id)}
                  className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between text-xs transition-all ${
                    isSelected
                      ? 'bg-[#0B2545] border-blue-700 text-white font-semibold shadow-xs'
                      : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{b.name}</div>
                    <div className={`text-[11px] ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                      {b.regionLabel}
                    </div>
                  </div>
                  <span
                    className={`font-mono-num text-[11px] px-2 py-0.5 rounded-md font-bold shrink-0 ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-800'
                    }`}
                  >
                    {activeInBasin}/{bRigs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Ranked List of Rigs by Reliability Risk */}
        <div className="xl:col-span-7 metallic-card border rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/80">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Rigs Ranked by Mud-Pump Reliability Risk
              </h2>
              <p className="text-xs text-slate-600">
                Select any rig row to open its 3D operational twin.
              </p>
            </div>
            <span className="text-xs font-mono-num font-semibold text-slate-600 bg-white border border-slate-300 px-2.5 py-1 rounded-md">
              {filteredRigs.length} / {rigs.length} rigs
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600">
                  <th className="py-2.5 px-3 font-bold">Rig</th>
                  <th className="py-2.5 px-3 font-bold">Basin / Well</th>
                  <th className="py-2.5 px-3 font-bold">Mode</th>
                  <th className="py-2.5 px-3 font-bold">Status</th>
                  <th className="py-2.5 px-3 font-bold text-right">Risk</th>
                  <th className="py-2.5 px-3 font-bold text-right">Downtime</th>
                  <th className="py-2.5 px-3 font-bold text-right">Twin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {filteredRigs.map((rig) => {
                  const basinName = BASINS.find((b) => b.id === rig.basinId)?.name ?? rig.basinId;
                  const isStar = rig.id === 'rig-falcon-07';
                  return (
                    <tr
                      key={rig.id}
                      onClick={() => onOpenRigTwin(rig.id)}
                      className={`cursor-pointer transition-colors ${
                        isStar ? 'bg-amber-50/60 hover:bg-amber-100/60' : 'hover:bg-blue-50/50'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{rig.name}</span>
                          {isStar && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                              MVP Demo
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-500">{rig.contractorCode}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-slate-800 font-semibold text-xs">{basinName}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[170px]">{rig.wellName}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <ModeBadge mode={rig.currentMode} />
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge
                          status={rig.status}
                          label={
                            rig.status === 'urgent'
                              ? 'Urgent Risk'
                              : rig.status === 'attention'
                              ? 'Elevated Risk'
                              : rig.status === 'info'
                              ? 'Rig Move / PM'
                              : 'Normal'
                          }
                          size="xs"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        <span
                          className={`font-bold ${
                            rig.reliabilityRiskScore >= 75
                              ? 'text-red-700'
                              : rig.reliabilityRiskScore >= 50
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {rig.reliabilityRiskScore}
                        </span>
                        <span className="text-slate-400 text-xs">/100</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-xs text-slate-700">
                        {rig.downtimePerOpHr.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold hover:bg-blue-100">
                          Open <ArrowRight className="w-3 h-3" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="metallic-card border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[13px] font-bold text-slate-900">Fleet Reliability Index (7-Wk Sim)</h3>
            <span className="text-xs font-mono-num text-blue-700 font-bold">86 / 100</span>
          </div>
          <p className="text-xs text-slate-500 mb-2">Composite mud-pump &amp; surface asset score</p>
          <FleetReliabilityChart data={FLEET_TRENDS} />
        </div>

        <div className="metallic-card border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[13px] font-bold text-slate-900">Equipment Downtime / Op Hr</h3>
            <span className="text-xs font-mono-num text-amber-700 font-bold">0.027 hrs/hr</span>
          </div>
          <p className="text-xs text-slate-500 mb-2">Illustrative simulated fleet trend</p>
          <FleetDowntimeChart data={FLEET_TRENDS} />
        </div>

        <div className="metallic-card border rounded-xl p-4">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[13px] font-bold text-slate-900">Weekly Alert Volume</h3>
            <div className="flex items-center gap-2 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-600" /> Urgent
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Attn
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Info
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mb-2">Simulated fleet alert distribution</p>
          <FleetAlertsBarChart data={FLEET_TRENDS} />
        </div>
      </div>

      {/* Bottom Row: Operational Measures + Separate Published Case-Study Context */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 metallic-card border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Operational Measures Tracked (Illustrative Prototype Metrics)
              </h3>
              <p className="text-xs text-slate-600">
                Baseline reliability KPIs structured for drilling ops &amp; client review.
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 font-semibold">
              Illustrative Demo Values
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Downtime / Op Hr</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                {avgDowntimePerHr} hrs
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Tracked Pump Op Hrs</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                {totalPumpOpHrs.toLocaleString()} hrs
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Repl. Frequency</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                {avgReplacementRate} / 30d
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Repair Cost / Op Hr</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                \${avgRepairCost}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Demo Alert Precision</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">82%</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-600 font-medium">Warning-to-Action</div>
              <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">6.4 hrs</div>
            </div>
          </div>
        </div>

        {/* Separate Published Case-Study Context Panel */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-300 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-700" />
                <span>Published case-study context</span>
              </h3>
              <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 border border-blue-200 text-blue-900 font-bold">
                Reference Only
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Dedicated placeholder for published SPE / industry drilling case-study metrics, kept strictly separate from synthetic prototype KPIs.
            </p>
            <div className="mt-3 p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Attribution &amp; Separation Boundary</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11.5px]">
                <li>No external SPE paper attached in workspace; zero external figures mixed into synthetic KPIs.</li>
                <li>All prototype NPT, downtime, and RUL figures are <strong>illustrative demo values</strong>.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
