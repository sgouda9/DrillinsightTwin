import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  DatabaseZap,
  EyeOff,
  Gauge,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Pin,
  Play,
  Search,
  ShieldAlert,
  Sparkles,
  UserCircle2,
  Wrench,
  X,
} from 'lucide-react';
import { BASINS, SIMULATED_NOW } from '../data/mockData';
import { EquipmentAlert, NavTab, RigSummary } from '../types';

interface ShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  rigs: RigSummary[];
  selectedRig: RigSummary;
  onSelectRig: (rigId: string) => void;
  onSelectPumpAndComponent: (rigId: string, pumpId: string, componentId?: string) => void;
  alerts: EquipmentAlert[];
  userRole: string;
  onChangeUserRole: (role: string) => void;
  simRunning: boolean;
  onToggleSim: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  subtitle: string;
}[] = [
  { id: 'fleet', label: 'Fleet Overview', icon: LayoutGrid, subtitle: '10 rigs · 4 basins' },
  { id: 'rig-twin', label: 'Rig Twin', icon: Compass, subtitle: '3D rig & mud pump' },
  { id: 'equipment-health', label: 'Equipment Health', icon: Gauge, subtitle: 'Mud-pump MVP & RUL' },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench, subtitle: 'Alerts & field logs' },
  { id: 'data-quality', label: 'Data Quality', icon: DatabaseZap, subtitle: 'WITSML / sensor trust' },
  { id: 'model-insights', label: 'Model Insights', icon: BarChart3, subtitle: 'Roadmap & feedback' },
];

const DEMO_STEPS: {
  step: number;
  title: string;
  action: string;
  tab: NavTab;
  rigId?: string;
  pumpId?: string;
  componentId?: string;
}[] = [
  {
    step: 1,
    title: 'Select Rig Falcon-07',
    action: 'Fleet ranked by reliability risk + Mud-Pump MVP NPT reduction impact.',
    tab: 'fleet',
    rigId: 'rig-falcon-07',
  },
  {
    step: 2,
    title: 'Inspect Full 3D Rig Twin',
    action: 'Explore full rig pad (Top Drive, Gensets, Triplex Pumps) & working principle.',
    tab: 'rig-twin',
    rigId: 'rig-falcon-07',
  },
  {
    step: 3,
    title: 'Open Mud Pump MP-02',
    action: 'Inspect 3D cutaway pump & Cyl #2 Discharge Valve (45–95 op hrs RUL).',
    tab: 'equipment-health',
    rigId: 'rig-falcon-07',
    pumpId: 'falcon-mp02',
    componentId: 'mp02-cyl2-valve',
  },
  {
    step: 4,
    title: 'Verify Signal Trends',
    action: 'Check 2–6 kHz vibration (+41%) & ±135 psi ripple vs Rotary Drilling.',
    tab: 'equipment-health',
    rigId: 'rig-falcon-07',
    pumpId: 'falcon-mp02',
    componentId: 'mp02-cyl2-valve',
  },
  {
    step: 5,
    title: 'Check Data Quality',
    action: 'Review Nov 29 3.5h accelerometer gap lowering confidence to 68%.',
    tab: 'data-quality',
    rigId: 'rig-falcon-07',
  },
  {
    step: 6,
    title: 'Triage / Log Field Work',
    action: 'Schedule swap on planned bit trip to avoid unplanned washout NPT.',
    tab: 'maintenance',
    rigId: 'rig-falcon-07',
    pumpId: 'falcon-mp02',
    componentId: 'mp02-cyl2-valve',
  },
  {
    step: 7,
    title: 'MVP Roadmap & Feedback',
    action: 'Phase 1 Mud Pumps → Phase 2 Top Drive → Phase 3 Power Generators.',
    tab: 'model-insights',
    rigId: 'rig-falcon-07',
  },
];

export const Shell: React.FC<ShellProps> = ({
  activeTab,
  onSelectTab,
  rigs,
  selectedRig,
  onSelectRig,
  onSelectPumpAndComponent,
  alerts,
  userRole,
  onChangeUserRole,
  simRunning,
  onToggleSim,
  children,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showDemoGuide, setShowDemoGuide] = useState(true);
  const [demoStepIdx, setDemoStepIdx] = useState(0);

  // Left sidebar collapse & auto-hide controls
  const [sidebarPinned, setSidebarPinned] = useState(true);
  const [autoHideEnabled, setAutoHideEnabled] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);

  const isSidebarExpanded = autoHideEnabled ? sidebarHovered : sidebarPinned;

  const openAlertsCount = alerts.filter(
    (a) => a.status === 'Open' || a.status === 'Acknowledged'
  ).length;
  const basin = BASINS.find((b) => b.id === selectedRig.basinId);

  const goToDemoStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, idx));
    setDemoStepIdx(clamped);
    const s = DEMO_STEPS[clamped];
    if (s.rigId && s.pumpId) {
      onSelectPumpAndComponent(s.rigId, s.pumpId, s.componentId);
    } else if (s.rigId) {
      onSelectRig(s.rigId);
    }
    onSelectTab(s.tab);
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      category: string;
      title: string;
      sub: string;
      action: () => void;
    }[] = [];

    for (const r of rigs) {
      if (r.name.toLowerCase().includes(q) || r.wellName.toLowerCase().includes(q)) {
        results.push({
          id: `rig-${r.id}`,
          category: 'Rig',
          title: r.name,
          sub: `${r.wellName} · ${r.currentMode}`,
          action: () => {
            onSelectRig(r.id);
            onSelectTab('rig-twin');
          },
        });
      }
      for (const p of r.mudPumps) {
        if (p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)) {
          results.push({
            id: `pump-${p.id}`,
            category: 'Mud Pump',
            title: `${r.name} · ${p.name}`,
            sub: `${p.tag} · Score ${p.conditionScore}/100`,
            action: () => {
              onSelectPumpAndComponent(r.id, p.id);
              onSelectTab('equipment-health');
            },
          });
        }
        for (const c of p.components) {
          if (c.name.toLowerCase().includes(q) || c.partCode.toLowerCase().includes(q)) {
            results.push({
              id: `comp-${c.id}`,
              category: 'Component',
              title: `${c.name}`,
              sub: `${r.name} · ${p.name} · ${c.operatingHoursSinceReplacement} op hrs`,
              action: () => {
                onSelectPumpAndComponent(r.id, p.id, c.id);
                onSelectTab('equipment-health');
              },
            });
          }
        }
      }
    }

    for (const a of alerts) {
      if (
        a.id.toLowerCase().includes(q) ||
        a.suspectedIssue.toLowerCase().includes(q) ||
        a.equipmentName.toLowerCase().includes(q)
      ) {
        results.push({
          id: `alt-${a.id}`,
          category: 'Alert',
          title: `${a.id} · ${a.suspectedIssue}`,
          sub: `${a.rigName} · ${a.status}`,
          action: () => {
            onSelectRig(a.rigId);
            onSelectTab('maintenance');
          },
        });
      }
    }

    return results.slice(0, 8);
  }, [searchQuery, rigs, alerts, onSelectRig, onSelectTab, onSelectPumpAndComponent]);

  const currentStep = DEMO_STEPS[demoStepIdx];

  return (
    <div className="min-h-screen flex bg-[#C8D0DA] text-slate-900">
      {/* Left Navigation Sidebar (Dark Navy-Blue with Auto-Hide + Collapse) */}
      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`shrink-0 bg-[#0E1E38] text-slate-100 flex flex-col border-r border-blue-900/70 transition-all duration-200 z-40 ${
          isSidebarExpanded ? 'w-64' : 'w-[68px]'
        }`}
      >
        {/* Brand + Collapse Controls */}
        <div className="px-3.5 py-3 border-b border-blue-900/70 flex items-center justify-between gap-2 min-h-[58px]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm tracking-tight shrink-0 shadow">
              DS
            </div>
            {isSidebarExpanded && (
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-white tracking-tight truncate">
                  DrillSightTwin
                </div>
                <div className="text-[11px] text-blue-200/80 truncate">
                  Mud-Pump MVP Console
                </div>
              </div>
            )}
          </div>

          {isSidebarExpanded && (
            <button
              onClick={() => {
                setAutoHideEnabled(false);
                setSidebarPinned((p) => !p);
              }}
              title={sidebarPinned ? 'Collapse sidebar' : 'Pin sidebar open'}
              className="p-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/60 transition-colors"
            >
              {sidebarPinned ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Auto-Hide Mode Switch */}
        <div className="px-2.5 pt-2.5">
          <button
            onClick={() => {
              setAutoHideEnabled((prev) => {
                const next = !prev;
                if (!next) setSidebarPinned(true);
                return next;
              });
            }}
            title="Toggle Auto-Hide Sidebar on mouse leave"
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              autoHideEnabled
                ? 'bg-blue-600/25 border-blue-400/40 text-blue-100'
                : 'bg-blue-950/50 border-blue-900/70 text-blue-200 hover:bg-blue-900/50'
            } ${!isSidebarExpanded ? 'justify-center px-1' : ''}`}
          >
            {autoHideEnabled ? (
              <EyeOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            ) : (
              <Pin className="w-3.5 h-3.5 text-blue-300 shrink-0" />
            )}
            {isSidebarExpanded && (
              <span className="truncate">
                {autoHideEnabled ? 'Auto-Hide: ON (hover)' : 'Auto-Hide: OFF (Pinned)'}
              </span>
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-2.5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                title={!isSidebarExpanded ? `${item.label} — ${item.subtitle}` : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm border border-blue-400/50'
                    : 'text-blue-100/90 hover:bg-blue-900/60 hover:text-white border border-transparent'
                } ${!isSidebarExpanded ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-blue-300'}`} />
                {isSidebarExpanded && (
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold leading-tight flex items-center justify-between">
                      <span className="truncate">{item.label}</span>
                      {item.id === 'maintenance' && openAlertsCount > 0 && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold font-mono-num">
                          {openAlertsCount}
                        </span>
                      )}
                    </div>
                    <div className={`text-[11px] truncate mt-0.5 ${active ? 'text-blue-100' : 'text-blue-300/80'}`}>
                      {item.subtitle}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Boundary Disclaimer */}
        {isSidebarExpanded ? (
          <div className="p-3 m-2.5 rounded-lg bg-[#091529] border border-blue-900/70 text-xs text-blue-200/90 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Advisory Only (MVP)</span>
            </div>
            <p className="leading-snug text-[11.5px] text-blue-200/80">
              Decision-support prototype. No live SCADA/EDR link or equipment control.
            </p>
            <button
              onClick={() => setShowDemoGuide((v) => !v)}
              className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-white text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{showDemoGuide ? 'Hide Guided Tour' : 'Show Guided Tour'}</span>
            </button>
          </div>
        ) : (
          <div className="p-2.5 flex flex-col items-center gap-2 border-t border-blue-900/70">
            <button
              onClick={() => {
                setAutoHideEnabled(false);
                setSidebarPinned(true);
              }}
              title="Expand sidebar"
              className="p-2 rounded-lg bg-blue-900/60 hover:bg-blue-800 text-blue-100"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Persistent Dark Blue Global Header */}
        <header className="bg-[#0B2545] text-white border-b border-blue-900 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shadow-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            {!isSidebarExpanded && !autoHideEnabled && (
              <button
                onClick={() => setSidebarPinned(true)}
                className="p-1.5 rounded-md bg-blue-900/70 hover:bg-blue-800 text-blue-100"
                title="Expand navigation panel"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                Rig
              </span>
              <select
                value={selectedRig.id}
                onChange={(e) => onSelectRig(e.target.value)}
                aria-label="Select Active Rig"
                className="bg-[#13335C] border border-blue-700/80 text-white text-[13px] font-semibold rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {rigs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.contractorCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#102E54] border border-blue-800 text-xs text-blue-100">
              <span className="text-blue-300">Basin:</span>
              <span className="font-semibold text-white">{basin?.name}</span>
            </div>

            <button
              onClick={onToggleSim}
              title="Toggle simulated telemetry pulse"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#102E54] hover:bg-[#173D6E] border border-blue-800 text-xs font-mono-num text-blue-100 transition-colors"
            >
              <Activity className={`w-3.5 h-3.5 ${simRunning ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
              <span>{SIMULATED_NOW}</span>
              {simRunning ? (
                <Pause className="w-3 h-3 text-blue-300 ml-0.5" />
              ) : (
                <Play className="w-3 h-3 text-emerald-400 ml-0.5" />
              )}
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/50 text-amber-200 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Demo environment — simulated data</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-blue-300 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSearchDropdown(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                placeholder="Search rigs, MP-02, valves..."
                className="w-52 md:w-64 bg-[#102E54] border border-blue-800 rounded-md pl-8 pr-7 py-1.5 text-xs text-white placeholder:text-blue-300/70 focus:outline-none focus:border-blue-400"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearchDropdown(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              {showSearchDropdown && searchResults.length > 0 && (
                <div className="absolute right-0 mt-1.5 w-80 bg-white text-slate-900 rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Quick Jump
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        onClick={() => {
                          res.action();
                          setShowSearchDropdown(false);
                          setSearchQuery('');
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-blue-50 flex flex-col gap-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-800 truncate">{res.title}</span>
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium shrink-0">
                            {res.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 truncate">{res.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-blue-800">
              <UserCircle2 className="w-5 h-5 text-blue-300" />
              <div className="text-right">
                <div className="text-xs font-semibold text-white leading-tight">K. Alvarez</div>
                <select
                  value={userRole}
                  onChange={(e) => onChangeUserRole(e.target.value)}
                  aria-label="User Role"
                  className="bg-transparent text-[11px] text-blue-200 focus:outline-none cursor-pointer"
                >
                  <option value="Reliability Lead" className="bg-[#0B2545] text-white">
                    Reliability Lead
                  </option>
                  <option value="Rig Maintenance Lead" className="bg-[#0B2545] text-white">
                    Rig Maintenance Lead
                  </option>
                  <option value="Drilling Operations" className="bg-[#0B2545] text-white">
                    Drilling Operations
                  </option>
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* Interactive Guided Demo Stepper Bar */}
        {showDemoGuide && (
          <div className="bg-[#122D52] text-slate-100 border-b border-blue-900 px-5 py-2 text-xs">
            <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-mono-num text-[11px] font-bold shrink-0">
                  DEMO {currentStep.step}/7
                </span>
                <span className="font-bold text-white shrink-0">{currentStep.title}:</span>
                <span className="text-blue-100 truncate">{currentStep.action}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="hidden md:flex items-center gap-1 mr-1">
                  {DEMO_STEPS.map((s, idx) => (
                    <button
                      key={s.step}
                      onClick={() => goToDemoStep(idx)}
                      title={`${s.step}. ${s.title}`}
                      className={`w-6 h-6 rounded-md text-xs font-mono-num font-bold transition-colors ${
                        idx === demoStepIdx
                          ? 'bg-blue-500 text-white shadow-sm'
                          : 'bg-[#0B2545] text-blue-200 hover:bg-blue-800 hover:text-white'
                      }`}
                    >
                      {s.step}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => goToDemoStep(demoStepIdx - 1)}
                  disabled={demoStepIdx === 0}
                  className="px-2.5 py-1 rounded-md bg-[#0B2545] hover:bg-blue-900 disabled:opacity-40 text-blue-100 inline-flex items-center gap-0.5 font-medium"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  onClick={() => goToDemoStep(demoStepIdx + 1)}
                  disabled={demoStepIdx === DEMO_STEPS.length - 1}
                  className="px-3 py-1 rounded-md bg-blue-500 hover:bg-blue-400 disabled:opacity-40 text-white font-semibold inline-flex items-center gap-0.5"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setShowDemoGuide(false)}
                  className="p-1 text-blue-200 hover:text-white ml-1"
                  aria-label="Hide guided tour"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace on Metallic Grey Theme */}
        <main className="flex-1 p-5 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
