import {
  BasinInfo,
  CompletenessTrendPoint,
  DataQualityWarning,
  DataSourceStatus,
  EquipmentAlert,
  FleetTrendPoint,
  MaintenanceEntry,
  ModelFeedbackEntry,
  MudPump,
  OperationMode,
  PumpComponent,
  RigSummary,
  RigSystemSummary,
  TelemetryPoint,
  TimelineSegment,
} from '../types';

export const SIMULATED_NOW = '2026-12-01 14:30 CST';
export const MODEL_VERSION = 'MP-Health-RulePhysics v0.9.4-demo';
export const MODEL_LAST_REFRESH = '2026-12-01 06:00 CST';

export const BASINS: BasinInfo[] = [
  { id: 'permian-delaware', name: 'Permian — Delaware', regionLabel: 'West TX / NM', mapX: 28, mapY: 62 },
  { id: 'permian-midland', name: 'Permian — Midland', regionLabel: 'West TX', mapX: 43, mapY: 56 },
  { id: 'eagle-ford', name: 'Eagle Ford', regionLabel: 'South TX', mapX: 54, mapY: 78 },
  { id: 'williston', name: 'Williston / Bakken', regionLabel: 'North Dakota', mapX: 46, mapY: 18 },
];

const FALCON_TIMELINE_24H: TimelineSegment[] = [
  { id: 't1', startLabel: '14:30 (-24h)', endLabel: '18:00', hoursAgoStart: 24, hoursAgoEnd: 20.5, mode: 'Rotary Drilling' },
  { id: 't2', startLabel: '18:00', endLabel: '18:45', hoursAgoStart: 20.5, hoursAgoEnd: 19.75, mode: 'Connection' },
  { id: 't3', startLabel: '18:45', endLabel: '23:15', hoursAgoStart: 19.75, hoursAgoEnd: 15.25, mode: 'Rotary Drilling' },
  { id: 't4', startLabel: '23:15', endLabel: '01:00', hoursAgoStart: 15.25, hoursAgoEnd: 13.5, mode: 'Sliding' },
  { id: 't5', startLabel: '01:00', endLabel: '02:30', hoursAgoStart: 13.5, hoursAgoEnd: 12, mode: 'Circulating', note: 'Hole sweep & bottoms-up' },
  { id: 't6', startLabel: '02:30', endLabel: '03:15', hoursAgoStart: 12, hoursAgoEnd: 11.25, mode: 'Pumps Off', note: 'Survey & BHA check' },
  { id: 't7', startLabel: '03:15', endLabel: '04:00', hoursAgoStart: 11.25, hoursAgoEnd: 10.5, mode: 'Maintenance', note: 'MP-01 pulsation dampener check' },
  { id: 't8', startLabel: '04:00', endLabel: '08:30', hoursAgoStart: 10.5, hoursAgoEnd: 6, mode: 'Rotary Drilling', unusualBehavior: true, note: 'MP-02 vibration +31% above drilling baseline' },
  { id: 't9', startLabel: '08:30', endLabel: '09:15', hoursAgoStart: 6, hoursAgoEnd: 5.25, mode: 'Connection' },
  { id: 't10', startLabel: '09:15', endLabel: '14:30 (Now)', hoursAgoStart: 5.25, hoursAgoEnd: 0, mode: 'Rotary Drilling', unusualBehavior: true, note: 'MP-02 Cyl #2 discharge ripple + vibration elevated' },
];

function makeFalconMudPumps(): MudPump[] {
  const mp02Components: PumpComponent[] = [
    {
      id: 'mp02-cyl2-valve',
      pumpId: 'falcon-mp02',
      name: 'Cyl #2 Discharge Valve & Seat',
      partCode: 'VS-6000-D2',
      category: 'Valves & Seats',
      cylinderOrZone: 'Cylinder #2 (Center)',
      status: 'attention',
      conditionScore: 58,
      operatingHoursSinceReplacement: 294,
      ratedLifeHours: 350,
      lastReplacementDate: '2026-11-08',
      lastReplacedBy: 'J. Morales (Night Crew)',
      schematicRegion: 'valves',
      prediction: {
        whatMayHappen: 'Progressive elastomer seat cut or valve washout on Cylinder #2 discharge side under 3,500+ psi load.',
        remainingLifeMinHrs: 45,
        remainingLifeMaxHrs: 95,
        horizonRisk72hPct: 48,
        horizonRisk7dPct: 79,
        horizonRisk14dPct: 92,
        confidenceLabel: 'Moderate',
        confidencePct: 68,
        dataLimitations: 'Confidence reduced by a 3.5-hour tri-axial accelerometer telemetry gap on 2026-11-29 (14:00–17:30 CST) and unlogged mud-solids check.',
        leadingEvidence: [
          { signal: 'Fluid-End Vibration (2–6 kHz)', observation: 'RMS rose +41% (3.1 → 5.4 mm/s) during 140 SPM Rotary Drilling', impact: 'primary' },
          { signal: 'Discharge Pressure Ripple', observation: 'Peak-to-peak pulsation widened from ±45 psi to ±135 psi', impact: 'primary' },
          { signal: 'Motor Phase Current Asymmetry', observation: '+4.8% cyclic load variance synchronized with Cyl #2 stroke', impact: 'supporting' },
          { signal: 'Operating Hours', observation: '294 op hrs accumulated (84% of nominal 350-hr valve life)', impact: 'supporting' },
        ],
        suggestedAction: 'Schedule borescope/seat inspection on Cylinder #2 at next planned connection or bit trip; stage spare API-7 valve & seat kit on rig floor for qualified mechanic review.',
      },
    },
    {
      id: 'mp02-cyl3-liner',
      pumpId: 'falcon-mp02',
      name: 'Cyl #3 Chrome-Iron Liner',
      partCode: 'LN-650-C3',
      category: 'Liners',
      cylinderOrZone: 'Cylinder #3 (Right)',
      status: 'attention',
      conditionScore: 71,
      operatingHoursSinceReplacement: 742,
      ratedLifeHours: 850,
      lastReplacementDate: '2026-10-14',
      lastReplacedBy: 'R. Vance (Rig Mechanic)',
      schematicRegion: 'liners',
      prediction: {
        whatMayHappen: 'Approaching normal abrasive bore wear limit; gradual volumetric efficiency drop or liner-piston bypass.',
        remainingLifeMinHrs: 90,
        remainingLifeMaxHrs: 145,
        horizonRisk72hPct: 16,
        horizonRisk7dPct: 42,
        horizonRisk14dPct: 74,
        confidenceLabel: 'High',
        confidencePct: 86,
        dataLimitations: 'Flow-meter calibration checked 2026-11-27; moderate sensitivity to sand-content spikes above 0.8%.',
        leadingEvidence: [
          { signal: 'Operating Hours', observation: '742 op hrs since install (87% of 850-hr nominal window)', impact: 'primary' },
          { signal: 'Volumetric Efficiency Proxy', observation: 'Slight -1.9% flow-vs-SPM drift over last 120 pumping hours', impact: 'supporting' },
          { signal: 'Liner Wash Water Temp', observation: '+2.4 °C above MP-01 baseline during continuous drilling', impact: 'supporting' },
        ],
        suggestedAction: 'Plan liner bore gauge check during next Cylinder #2 valve intervention to bundle downtime.',
      },
    },
    {
      id: 'mp02-cyl1-valve',
      pumpId: 'falcon-mp02',
      name: 'Cyl #1 Suction & Discharge Valve/Seat',
      partCode: 'VS-6000-D1',
      category: 'Valves & Seats',
      cylinderOrZone: 'Cylinder #1 (Left)',
      status: 'normal',
      conditionScore: 94,
      operatingHoursSinceReplacement: 118,
      ratedLifeHours: 350,
      lastReplacementDate: '2026-11-25',
      lastReplacedBy: 'M. Delgado (Day Crew)',
      schematicRegion: 'valves',
      prediction: {
        whatMayHappen: 'Normal wear trajectory expected; no abnormal acoustic or pressure signature detected.',
        remainingLifeMinHrs: 210,
        remainingLifeMaxHrs: 280,
        horizonRisk72hPct: 4,
        horizonRisk7dPct: 9,
        horizonRisk14dPct: 18,
        confidenceLabel: 'High',
        confidencePct: 88,
        dataLimitations: 'Standard 30-sec EDR sampling during non-drilling periods.',
        leadingEvidence: [
          { signal: 'Recent Maintenance', observation: 'Replaced 118 op hrs ago on 2026-11-25 with seat pull & dress', impact: 'primary' },
          { signal: 'Acoustic / Vibration Signature', observation: 'Nominal 2.6 mm/s RMS across 120–145 SPM envelope', impact: 'supporting' },
        ],
        suggestedAction: 'Continue routine visual wash-water checks per tour.',
      },
    },
    {
      id: 'mp02-cyl2-piston',
      pumpId: 'falcon-mp02',
      name: 'Cyl #2 Bonded Urethane Piston',
      partCode: 'PS-650-U2',
      category: 'Pistons',
      cylinderOrZone: 'Cylinder #2 (Center)',
      status: 'normal',
      conditionScore: 82,
      operatingHoursSinceReplacement: 210,
      ratedLifeHours: 450,
      lastReplacementDate: '2026-11-16',
      lastReplacedBy: 'J. Morales (Night Crew)',
      schematicRegion: 'pistons',
      prediction: {
        whatMayHappen: 'Lip wear within nominal curve; secondary stress possible if Cyl #2 discharge valve washout progresses.',
        remainingLifeMinHrs: 180,
        remainingLifeMaxHrs: 265,
        horizonRisk72hPct: 7,
        horizonRisk7dPct: 15,
        horizonRisk14dPct: 29,
        confidenceLabel: 'Moderate',
        confidencePct: 74,
        dataLimitations: 'Piston condition inferred indirectly from liner flush clarity & flow delta.',
        leadingEvidence: [
          { signal: 'Liner Flush Visual Check', observation: 'Clean coolant return logged at 06:00 tour', impact: 'supporting' },
          { signal: 'Operating Hours', observation: '210 op hrs since replacement (47% of rated life)', impact: 'primary' },
        ],
        suggestedAction: 'Inspect piston rubber lip while Cylinder #2 fluid-end cover is open for valve work.',
      },
    },
    {
      id: 'mp02-fe-mod2',
      pumpId: 'falcon-mp02',
      name: 'Fluid-End Forged Module #2',
      partCode: 'FE-1600-M2',
      category: 'Fluid-End Modules',
      cylinderOrZone: 'Fluid-End Assembly',
      status: 'normal',
      conditionScore: 89,
      operatingHoursSinceReplacement: 1420,
      ratedLifeHours: 2800,
      lastReplacementDate: '2026-08-22',
      lastReplacedBy: 'Vendor Field Tech',
      schematicRegion: 'fluid-end',
      prediction: {
        whatMayHappen: 'Low fatigue crack risk; cyclic pressure within 78% of 5,000 psi module rating.',
        remainingLifeMinHrs: 1150,
        remainingLifeMaxHrs: 1650,
        horizonRisk72hPct: 2,
        horizonRisk7dPct: 3,
        horizonRisk14dPct: 5,
        confidenceLabel: 'High',
        confidencePct: 84,
        dataLimitations: 'Ultrasonic NDT thickness verification last logged 2026-10-30.',
        leadingEvidence: [
          { signal: 'Cumulative Pressure Cycles', observation: '11.4M cycles at 3,400–3,700 psi operating band', impact: 'primary' },
          { signal: 'Valve Cover Thread Torque', observation: 'Checked 2026-11-25; no weeping observed', impact: 'supporting' },
        ],
        suggestedAction: 'No intervention required; maintain scheduled NDT check at next well move.',
      },
    },
    {
      id: 'mp02-pe-brg',
      pumpId: 'falcon-mp02',
      name: 'Power-End Main & Crosshead Bearings',
      partCode: 'PE-1600-BRG',
      category: 'Power-End',
      cylinderOrZone: 'Power-End Crankcase',
      status: 'normal',
      conditionScore: 91,
      operatingHoursSinceReplacement: 4180,
      ratedLifeHours: 7000,
      lastReplacementDate: '2026-03-11',
      lastReplacedBy: 'Depot Overhaul Team',
      schematicRegion: 'power-end',
      prediction: {
        whatMayHappen: 'Healthy hydrodynamic film; lube oil pressure (64 psi) and temperature (142 °F) stable.',
        remainingLifeMinHrs: 2400,
        remainingLifeMaxHrs: 3300,
        horizonRisk72hPct: 1,
        horizonRisk7dPct: 2,
        horizonRisk14dPct: 3,
        confidenceLabel: 'High',
        confidencePct: 90,
        dataLimitations: 'Oil particle-count lab sample updated every 14 days (last: 2026-11-21).',
        leadingEvidence: [
          { signal: 'Power-End Lube Temp / Pressure', observation: '142 °F @ 64 psi — steady across 140 SPM duty', impact: 'primary' },
          { signal: 'Pinion Bearing Vibration', observation: '1.8 mm/s RMS (well below 4.5 mm/s alarm floor)', impact: 'supporting' },
        ],
        suggestedAction: 'Continue scheduled 500-hr oil sample & magnetic plug inspection.',
      },
    },
  ];

  const mp01Components: PumpComponent[] = [
    {
      id: 'mp01-valves',
      pumpId: 'falcon-mp01',
      name: 'Suction & Discharge Valves (Set)',
      partCode: 'VS-6000-SET',
      category: 'Valves & Seats',
      cylinderOrZone: 'Cylinders #1–#3',
      status: 'normal',
      conditionScore: 88,
      operatingHoursSinceReplacement: 146,
      ratedLifeHours: 350,
      lastReplacementDate: '2026-11-21',
      lastReplacedBy: 'M. Delgado (Day Crew)',
      schematicRegion: 'valves',
      prediction: {
        whatMayHappen: 'Normal wear; prior dampener alert resolved as false alarm (mud slug during connection).',
        remainingLifeMinHrs: 185,
        remainingLifeMaxHrs: 245,
        horizonRisk72hPct: 5,
        horizonRisk7dPct: 11,
        horizonRisk14dPct: 22,
        confidenceLabel: 'High',
        confidencePct: 89,
        dataLimitations: 'Full telemetry coverage over past 14 days.',
        leadingEvidence: [
          { signal: 'Vibration & Pressure', observation: 'Steady 2.5 mm/s RMS, ±42 psi ripple at 142 SPM', impact: 'primary' },
        ],
        suggestedAction: 'No action required; routine tour inspection.',
      },
    },
    {
      id: 'mp01-liners',
      pumpId: 'falcon-mp01',
      name: '6.5" Ceramic Liners (Set)',
      partCode: 'LN-650-CER',
      category: 'Liners',
      cylinderOrZone: 'Cylinders #1–#3',
      status: 'normal',
      conditionScore: 91,
      operatingHoursSinceReplacement: 412,
      ratedLifeHours: 1100,
      lastReplacementDate: '2026-11-01',
      lastReplacedBy: 'R. Vance (Rig Mechanic)',
      schematicRegion: 'liners',
      prediction: {
        whatMayHappen: 'Ceramic liner wear rate remains low; stable volumetric delivery.',
        remainingLifeMinHrs: 610,
        remainingLifeMaxHrs: 790,
        horizonRisk72hPct: 2,
        horizonRisk7dPct: 4,
        horizonRisk14dPct: 8,
        confidenceLabel: 'High',
        confidencePct: 87,
        dataLimitations: 'Nominal.',
        leadingEvidence: [
          { signal: 'Flow vs SPM Ratio', observation: '97.4% volumetric efficiency maintained', impact: 'primary' },
        ],
        suggestedAction: 'Monitor normally.',
      },
    },
    {
      id: 'mp01-power-end',
      pumpId: 'falcon-mp01',
      name: 'Power-End Gear & Bearings',
      partCode: 'PE-1600-MAIN',
      category: 'Power-End',
      cylinderOrZone: 'Crankcase',
      status: 'normal',
      conditionScore: 93,
      operatingHoursSinceReplacement: 3650,
      ratedLifeHours: 7000,
      lastReplacementDate: '2026-04-05',
      lastReplacedBy: 'Depot Overhaul Team',
      schematicRegion: 'power-end',
      prediction: {
        whatMayHappen: 'Normal gearbox & bearing operation.',
        remainingLifeMinHrs: 2900,
        remainingLifeMaxHrs: 3800,
        horizonRisk72hPct: 1,
        horizonRisk7dPct: 2,
        horizonRisk14dPct: 4,
        confidenceLabel: 'High',
        confidencePct: 91,
        dataLimitations: 'Nominal.',
        leadingEvidence: [
          { signal: 'Lube Oil System', observation: '139 °F @ 66 psi, zero iron debris', impact: 'primary' },
        ],
        suggestedAction: 'Routine 500-hr lube check.',
      },
    },
  ];

  const mp03Components: PumpComponent[] = [
    {
      id: 'mp03-valves',
      pumpId: 'falcon-mp03',
      name: 'Standby Fluid-End Valve & Piston Kit',
      partCode: 'VS-6000-STBY',
      category: 'Valves & Seats',
      cylinderOrZone: 'Cylinders #1–#3',
      status: 'normal',
      conditionScore: 95,
      operatingHoursSinceReplacement: 42,
      ratedLifeHours: 350,
      lastReplacementDate: '2026-11-28',
      lastReplacedBy: 'J. Morales (Night Crew)',
      schematicRegion: 'valves',
      prediction: {
        whatMayHappen: 'Freshly dressed standby pump ready for hot-swap if MP-02 is taken offline.',
        remainingLifeMinHrs: 280,
        remainingLifeMaxHrs: 340,
        horizonRisk72hPct: 2,
        horizonRisk7dPct: 4,
        horizonRisk14dPct: 7,
        confidenceLabel: 'High',
        confidencePct: 92,
        dataLimitations: 'Currently on standby (0 SPM); last pressure test passed at 4,200 psi on 2026-11-28.',
        leadingEvidence: [
          { signal: 'Standby Pressure Test', observation: 'Held 4,200 psi for 15 min with zero leak-by', impact: 'primary' },
        ],
        suggestedAction: 'Keep pre-charged and ready to relieve MP-02 during planned inspection.',
      },
    },
  ];

  return [
    {
      id: 'falcon-mp02',
      rigId: 'rig-falcon-07',
      name: 'Mud Pump MP-02',
      tag: 'PMP-102B',
      model: 'Triplex 1600 HP (7.5" × 12")',
      ratedPowerHp: 1600,
      linerSizeIn: 6.5,
      role: 'Secondary',
      status: 'attention',
      conditionScore: 64,
      operatingHoursTotal: 14280,
      operatingHoursSinceOverhaul: 4180,
      currentSpm: 140,
      dischargePressurePsi: 3620,
      vibrationMmS: 5.4,
      motorCurrentA: 642,
      flowRateGpm: 584,
      contributingSources: [
        { source: 'EDR (1 Hz Drill Data)', lastTimestamp: '14:30:00 CST', freshness: 'Live Sim' },
        { source: 'Pump PLC (VFD / Current)', lastTimestamp: '14:29:55 CST', freshness: 'Live Sim' },
        { source: 'Tri-Axial Vibration Node', lastTimestamp: '14:29:40 CST', freshness: 'Degraded' },
        { source: 'Field Maintenance Logs', lastTimestamp: '2026-11-25 09:15', freshness: 'Live Sim' },
      ],
      components: mp02Components,
    },
    {
      id: 'falcon-mp01',
      rigId: 'rig-falcon-07',
      name: 'Mud Pump MP-01',
      tag: 'PMP-101A',
      model: 'Triplex 1600 HP (7.5" × 12")',
      ratedPowerHp: 1600,
      linerSizeIn: 6.5,
      role: 'Primary',
      status: 'normal',
      conditionScore: 88,
      operatingHoursTotal: 13910,
      operatingHoursSinceOverhaul: 3650,
      currentSpm: 142,
      dischargePressurePsi: 3615,
      vibrationMmS: 2.5,
      motorCurrentA: 618,
      flowRateGpm: 598,
      contributingSources: [
        { source: 'EDR (1 Hz Drill Data)', lastTimestamp: '14:30:00 CST', freshness: 'Live Sim' },
        { source: 'Pump PLC (VFD / Current)', lastTimestamp: '14:29:55 CST', freshness: 'Live Sim' },
        { source: 'Tri-Axial Vibration Node', lastTimestamp: '14:29:50 CST', freshness: 'Live Sim' },
        { source: 'Field Maintenance Logs', lastTimestamp: '2026-11-21 16:40', freshness: 'Live Sim' },
      ],
      components: mp01Components,
    },
    {
      id: 'falcon-mp03',
      rigId: 'rig-falcon-07',
      name: 'Mud Pump MP-03',
      tag: 'PMP-103C',
      model: 'Triplex 1600 HP (Standby)',
      ratedPowerHp: 1600,
      linerSizeIn: 6.5,
      role: 'Standby',
      status: 'normal',
      conditionScore: 95,
      operatingHoursTotal: 11420,
      operatingHoursSinceOverhaul: 1940,
      currentSpm: 0,
      dischargePressurePsi: 0,
      vibrationMmS: 0.4,
      motorCurrentA: 12,
      flowRateGpm: 0,
      contributingSources: [
        { source: 'EDR (1 Hz Drill Data)', lastTimestamp: '14:30:00 CST', freshness: 'Live Sim' },
        { source: 'Pump PLC (VFD / Current)', lastTimestamp: '14:29:55 CST', freshness: 'Live Sim' },
        { source: 'Tri-Axial Vibration Node', lastTimestamp: '14:29:50 CST', freshness: 'Live Sim' },
        { source: 'Field Maintenance Logs', lastTimestamp: '2026-11-28 11:20', freshness: 'Live Sim' },
      ],
      components: mp03Components,
    },
  ];
}

function makeGenericRigPumps(rigId: string, rigStatus: 'normal' | 'attention' | 'urgent'): MudPump[] {
  const isUrgent = rigStatus === 'urgent';
  const isAttn = rigStatus === 'attention';
  const score = isUrgent ? 46 : isAttn ? 69 : 90;
  const vib = isUrgent ? 6.8 : isAttn ? 4.4 : 2.3;
  const comp: PumpComponent = {
    id: `${rigId}-mp01-valve`,
    pumpId: `${rigId}-mp01`,
    name: isUrgent ? 'Cyl #1 Suction Valve & Liner Seal' : 'Valves & Seats (Triplex Set)',
    partCode: 'VS-6000-GEN',
    category: 'Valves & Seats',
    cylinderOrZone: 'Cylinder #1',
    status: rigStatus,
    conditionScore: score,
    operatingHoursSinceReplacement: isUrgent ? 332 : isAttn ? 265 : 130,
    ratedLifeHours: 350,
    lastReplacementDate: '2026-11-04',
    lastReplacedBy: 'Field Crew',
    schematicRegion: 'valves',
    prediction: {
      whatMayHappen: isUrgent
        ? 'High probability of valve-seat washout within next 1–2 drilling tours.'
        : isAttn
        ? 'Moderate wear accumulation; plan inspection at next bit trip.'
        : 'Operating within normal wear envelope.',
      remainingLifeMinHrs: isUrgent ? 18 : isAttn ? 70 : 195,
      remainingLifeMaxHrs: isUrgent ? 45 : isAttn ? 120 : 255,
      horizonRisk72hPct: isUrgent ? 74 : isAttn ? 32 : 5,
      horizonRisk7dPct: isUrgent ? 93 : isAttn ? 61 : 12,
      horizonRisk14dPct: isUrgent ? 98 : isAttn ? 82 : 24,
      confidenceLabel: isUrgent ? 'High' : 'Moderate',
      confidencePct: isUrgent ? 85 : 76,
      dataLimitations: 'Simulated fleet-summary telemetry feed.',
      leadingEvidence: [
        { signal: 'Fluid-End Vibration', observation: `${vib.toFixed(1)} mm/s RMS during drilling`, impact: 'primary' },
        { signal: 'Operating Hours', observation: `${isUrgent ? 332 : isAttn ? 265 : 130} op hrs since replacement`, impact: 'supporting' },
      ],
      suggestedAction: isUrgent
        ? 'Switch to standby pump at earliest safe connection and inspect Cylinder #1.'
        : 'Monitor via routine tour checklist.',
    },
  };

  return [
    {
      id: `${rigId}-mp01`,
      rigId,
      name: 'Mud Pump MP-01',
      tag: 'PMP-101A',
      model: 'Triplex 1600 HP',
      ratedPowerHp: 1600,
      linerSizeIn: 6.5,
      role: 'Primary',
      status: rigStatus,
      conditionScore: score,
      operatingHoursTotal: 11200,
      operatingHoursSinceOverhaul: 2800,
      currentSpm: 136,
      dischargePressurePsi: isUrgent ? 3480 : 3590,
      vibrationMmS: vib,
      motorCurrentA: isUrgent ? 665 : 610,
      flowRateGpm: 562,
      contributingSources: [
        { source: 'EDR (1 Hz Drill Data)', lastTimestamp: '14:30:00 CST', freshness: 'Live Sim' },
        { source: 'Vibration Node', lastTimestamp: '14:29:15 CST', freshness: 'Live Sim' },
      ],
      components: [comp],
    },
  ];
}

function makeRigSystems(mpStatus: 'normal' | 'attention' | 'urgent', extraNote?: string): RigSystemSummary[] {
  return [
    {
      id: 'mud-pumps',
      name: 'Mud Pumps (MP-01 / 02 / 03)',
      tag: 'SYS-PMP',
      status: mpStatus,
      summary:
        mpStatus === 'attention'
          ? 'MP-02 Cyl #2 vibration & pressure ripple elevated during Rotary Drilling.'
          : mpStatus === 'urgent'
          ? 'MP-01 valve washout precursor detected; swap to standby advised.'
          : 'All active triplex pumps within nominal operating envelope.',
      keyMetricLabel: 'Combined Flow / Pressure',
      keyMetricValue: mpStatus === 'urgent' ? '1,110 gpm @ 3,480 psi' : '1,182 gpm @ 3,620 psi',
      operatingHours: 14280,
      lastServiceDate: '2026-11-25',
      notes: extraNote ?? 'MP-01 and MP-02 running in parallel for 8.5" production lateral; MP-03 hot standby.',
      subItems: [
        { label: 'MP-01 (Primary)', value: '142 SPM · 2.5 mm/s', status: 'normal' },
        { label: 'MP-02 (Secondary)', value: mpStatus === 'attention' ? '140 SPM · 5.4 mm/s' : '138 SPM · 2.4 mm/s', status: mpStatus },
        { label: 'MP-03 (Standby)', value: '0 SPM · Hot Standby', status: 'normal' },
      ],
    },
    {
      id: 'top-drive',
      name: 'Top Drive System',
      tag: 'SYS-TDS',
      status: 'normal',
      summary: 'AC VFD torque and quill bearing temps nominal at 85 RPM.',
      keyMetricLabel: 'Torque / Speed',
      keyMetricValue: '18.4 kft-lb @ 85 RPM',
      operatingHours: 9840,
      lastServiceDate: '2026-11-18',
      notes: 'Gearbox lube oil temp 134 °F; IBOP actuator cycle counter normal.',
      subItems: [
        { label: 'Main Motor Temp', value: '162 °F', status: 'normal' },
        { label: 'Quill Vibration', value: '1.6 mm/s', status: 'normal' },
        { label: 'Swivel Packing', value: 'No weeping', status: 'normal' },
      ],
    },
    {
      id: 'engines',
      name: 'Engines & Generators',
      tag: 'SYS-GEN',
      status: 'normal',
      summary: '3 of 4 gensets online (68% bus load); spinning reserve healthy.',
      keyMetricLabel: 'Total Bus Load',
      keyMetricValue: '2,840 kW (68%)',
      operatingHours: 18410,
      lastServiceDate: '2026-11-12',
      notes: 'Genset #4 in scheduled PM standby.',
      subItems: [
        { label: 'Genset #1–#3 Load', value: '66–70%', status: 'normal' },
        { label: 'Coolant Temp', value: '188 °F', status: 'normal' },
        { label: 'SCR Bus Frequency', value: '60.0 Hz', status: 'normal' },
      ],
    },
    {
      id: 'drawworks',
      name: 'Drawworks & Braking',
      tag: 'SYS-DWK',
      status: 'normal',
      summary: 'AC regenerative braking & drill-line slip-and-cut current.',
      keyMetricLabel: 'Hookload / Block Pos',
      keyMetricValue: '248 klbs @ 42.6 ft',
      operatingHours: 11220,
      lastServiceDate: '2026-11-19',
      notes: 'Ton-miles since last cut: 410 (limit 650).',
      subItems: [
        { label: 'Hookload', value: '248 klbs', status: 'normal' },
        { label: 'Disc Brake Pads', value: '78% remaining', status: 'normal' },
        { label: 'Encoder Sync', value: 'OK', status: 'normal' },
      ],
    },
    {
      id: 'piping',
      name: 'High-Pressure Piping & Standpipe',
      tag: 'SYS-HHP',
      status: mpStatus === 'normal' ? 'normal' : 'info',
      summary:
        mpStatus === 'normal'
          ? 'Standpipe manifold & choke line steady; dampener pre-charge 1,850 psi.'
          : 'Elevated downstream pulsation ripple traced back to MP-02 discharge.',
      keyMetricLabel: 'Standpipe Pressure',
      keyMetricValue: '3,618 psi',
      operatingHours: 16500,
      lastServiceDate: '2026-11-10',
      notes: 'Pulsation dampener bladder pre-charge verified at 1,850 psi nitrogen.',
      subItems: [
        { label: 'Standpipe Manifold', value: '3,618 psi', status: 'normal' },
        { label: 'Dampener Pre-charge', value: '1,850 psi', status: 'normal' },
        { label: 'Pulsation Amplitude', value: mpStatus === 'normal' ? '±42 psi' : '±135 psi (MP-02)', status: mpStatus === 'normal' ? 'normal' : 'info' },
      ],
    },
  ];
}

export const INITIAL_RIGS: RigSummary[] = [
  {
    id: 'rig-falcon-07',
    name: 'Rig Falcon-07',
    contractorCode: 'FLC-07',
    basinId: 'permian-delaware',
    wellName: 'Wolfcamp A-14H (16,420 ft MD)',
    active: true,
    availabilityPct: 95.4,
    reliabilityRiskScore: 68,
    status: 'attention',
    currentMode: 'Rotary Drilling',
    unusualBehaviorFlag: true,
    unusualBehaviorReason: 'MP-02 Cyl #2 vibration (+41%) & pressure ripple (±135 psi) exceed Rotary Drilling baseline at 140 SPM.',
    operatingHours30d: 686,
    downtimePerOpHr: 0.028,
    repairCostPerOpHr: 42.5,
    componentReplacementRate30d: 2.1,
    lastDataUpdate: '2026-12-01 14:30 CST',
    wellDepthFt: 16420,
    mudWeightPpg: 12.4,
    systems: makeRigSystems('attention'),
    mudPumps: makeFalconMudPumps(),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-kestrel-04',
    name: 'Rig Kestrel-04',
    contractorCode: 'KSL-04',
    basinId: 'permian-midland',
    wellName: 'Spraberry B-09H (14,110 ft MD)',
    active: true,
    availabilityPct: 91.2,
    reliabilityRiskScore: 84,
    status: 'urgent',
    currentMode: 'Rotary Drilling',
    unusualBehaviorFlag: true,
    unusualBehaviorReason: 'MP-01 Cyl #1 suction valve acoustic peak +62% with flow drop.',
    operatingHours30d: 654,
    downtimePerOpHr: 0.052,
    repairCostPerOpHr: 61.0,
    componentReplacementRate30d: 3.4,
    lastDataUpdate: '2026-12-01 14:29 CST',
    wellDepthFt: 14110,
    mudWeightPpg: 11.8,
    systems: makeRigSystems('urgent'),
    mudPumps: makeGenericRigPumps('rig-kestrel-04', 'urgent'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-condor-11',
    name: 'Rig Condor-11',
    contractorCode: 'CND-11',
    basinId: 'eagle-ford',
    wellName: 'Austin Chalk E-22H (15,890 ft MD)',
    active: true,
    availabilityPct: 93.8,
    reliabilityRiskScore: 61,
    status: 'attention',
    currentMode: 'Sliding',
    unusualBehaviorFlag: false,
    operatingHours30d: 672,
    downtimePerOpHr: 0.036,
    repairCostPerOpHr: 46.2,
    componentReplacementRate30d: 2.4,
    lastDataUpdate: '2026-12-01 14:30 CST',
    wellDepthFt: 15890,
    mudWeightPpg: 13.1,
    systems: makeRigSystems('attention'),
    mudPumps: makeGenericRigPumps('rig-condor-11', 'attention'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-osprey-02',
    name: 'Rig Osprey-02',
    contractorCode: 'OSP-02',
    basinId: 'williston',
    wellName: 'Three Forks N-05H (18,050 ft MD)',
    active: true,
    availabilityPct: 94.5,
    reliabilityRiskScore: 54,
    status: 'attention',
    currentMode: 'Circulating',
    unusualBehaviorFlag: false,
    operatingHours30d: 679,
    downtimePerOpHr: 0.031,
    repairCostPerOpHr: 39.8,
    componentReplacementRate30d: 1.9,
    lastDataUpdate: '2026-12-01 14:28 CST',
    wellDepthFt: 18050,
    mudWeightPpg: 10.9,
    systems: makeRigSystems('attention'),
    mudPumps: makeGenericRigPumps('rig-osprey-02', 'attention'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-hawk-09',
    name: 'Rig Hawk-09',
    contractorCode: 'HWK-09',
    basinId: 'permian-delaware',
    wellName: 'Bone Spring S-11H (13,440 ft MD)',
    active: true,
    availabilityPct: 97.8,
    reliabilityRiskScore: 22,
    status: 'normal',
    currentMode: 'Rotary Drilling',
    unusualBehaviorFlag: false,
    operatingHours30d: 704,
    downtimePerOpHr: 0.015,
    repairCostPerOpHr: 28.4,
    componentReplacementRate30d: 1.2,
    lastDataUpdate: '2026-12-01 14:30 CST',
    wellDepthFt: 13440,
    mudWeightPpg: 11.2,
    systems: makeRigSystems('normal'),
    mudPumps: makeGenericRigPumps('rig-hawk-09', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-talon-03',
    name: 'Rig Talon-03',
    contractorCode: 'TLN-03',
    basinId: 'permian-midland',
    wellName: 'Dean Sand W-07H (12,780 ft MD)',
    active: true,
    availabilityPct: 96.9,
    reliabilityRiskScore: 28,
    status: 'normal',
    currentMode: 'Connection',
    unusualBehaviorFlag: false,
    operatingHours30d: 698,
    downtimePerOpHr: 0.019,
    repairCostPerOpHr: 31.0,
    componentReplacementRate30d: 1.4,
    lastDataUpdate: '2026-12-01 14:30 CST',
    wellDepthFt: 12780,
    mudWeightPpg: 10.6,
    systems: makeRigSystems('normal'),
    mudPumps: makeGenericRigPumps('rig-talon-03', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-peregrine-06',
    name: 'Rig Peregrine-06',
    contractorCode: 'PRG-06',
    basinId: 'eagle-ford',
    wellName: 'Karnes Lateral K-18H (16,900 ft MD)',
    active: true,
    availabilityPct: 97.1,
    reliabilityRiskScore: 25,
    status: 'normal',
    currentMode: 'Rotary Drilling',
    unusualBehaviorFlag: false,
    operatingHours30d: 699,
    downtimePerOpHr: 0.018,
    repairCostPerOpHr: 29.5,
    componentReplacementRate30d: 1.3,
    lastDataUpdate: '2026-12-01 14:29 CST',
    wellDepthFt: 16900,
    mudWeightPpg: 12.8,
    systems: makeRigSystems('normal'),
    mudPumps: makeGenericRigPumps('rig-peregrine-06', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-harrier-08',
    name: 'Rig Harrier-08',
    contractorCode: 'HRR-08',
    basinId: 'permian-delaware',
    wellName: 'Avalon Shale A-04H (14,650 ft MD)',
    active: true,
    availabilityPct: 96.4,
    reliabilityRiskScore: 31,
    status: 'normal',
    currentMode: 'Rotary Drilling',
    unusualBehaviorFlag: false,
    operatingHours30d: 694,
    downtimePerOpHr: 0.021,
    repairCostPerOpHr: 33.2,
    componentReplacementRate30d: 1.5,
    lastDataUpdate: '2026-12-01 14:30 CST',
    wellDepthFt: 14650,
    mudWeightPpg: 11.9,
    systems: makeRigSystems('normal'),
    mudPumps: makeGenericRigPumps('rig-harrier-08', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-merlin-05',
    name: 'Rig Merlin-05',
    contractorCode: 'MRL-05',
    basinId: 'williston',
    wellName: 'Middle Bakken M-12H (19,120 ft MD)',
    active: true,
    availabilityPct: 98.1,
    reliabilityRiskScore: 19,
    status: 'normal',
    currentMode: 'Circulating',
    unusualBehaviorFlag: false,
    operatingHours30d: 706,
    downtimePerOpHr: 0.013,
    repairCostPerOpHr: 26.8,
    componentReplacementRate30d: 1.1,
    lastDataUpdate: '2026-12-01 14:27 CST',
    wellDepthFt: 19120,
    mudWeightPpg: 10.5,
    systems: makeRigSystems('normal'),
    mudPumps: makeGenericRigPumps('rig-merlin-05', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
  {
    id: 'rig-vulture-12',
    name: 'Rig Vulture-12',
    contractorCode: 'VLT-12',
    basinId: 'permian-midland',
    wellName: 'Pad Move / Rig-Up (Wolfcamp C-02H)',
    active: false,
    availabilityPct: 88.0,
    reliabilityRiskScore: 36,
    status: 'info',
    currentMode: 'Maintenance',
    unusualBehaviorFlag: false,
    operatingHours30d: 512,
    downtimePerOpHr: 0.039,
    repairCostPerOpHr: 37.5,
    componentReplacementRate30d: 1.8,
    lastDataUpdate: '2026-12-01 14:15 CST',
    wellDepthFt: 0,
    mudWeightPpg: 9.8,
    systems: makeRigSystems('normal', 'Rig walking between wells; planned fluid-end PM underway.'),
    mudPumps: makeGenericRigPumps('rig-vulture-12', 'normal'),
    timeline24h: FALCON_TIMELINE_24H,
  },
];

export const FLEET_TRENDS: FleetTrendPoint[] = [
  { weekLabel: 'Oct 20', fleetReliabilityScore: 81, downtimePerOpHr: 0.041, urgentAlerts: 3, attentionAlerts: 7, infoAlerts: 5 },
  { weekLabel: 'Oct 27', fleetReliabilityScore: 83, downtimePerOpHr: 0.038, urgentAlerts: 2, attentionAlerts: 6, infoAlerts: 6 },
  { weekLabel: 'Nov 03', fleetReliabilityScore: 84, downtimePerOpHr: 0.035, urgentAlerts: 2, attentionAlerts: 5, infoAlerts: 4 },
  { weekLabel: 'Nov 10', fleetReliabilityScore: 86, downtimePerOpHr: 0.032, urgentAlerts: 1, attentionAlerts: 6, infoAlerts: 5 },
  { weekLabel: 'Nov 17', fleetReliabilityScore: 85, downtimePerOpHr: 0.030, urgentAlerts: 2, attentionAlerts: 5, infoAlerts: 4 },
  { weekLabel: 'Nov 24', fleetReliabilityScore: 87, downtimePerOpHr: 0.028, urgentAlerts: 1, attentionAlerts: 4, infoAlerts: 3 },
  { weekLabel: 'Dec 01', fleetReliabilityScore: 86, downtimePerOpHr: 0.027, urgentAlerts: 1, attentionAlerts: 4, infoAlerts: 4 },
];

export const INITIAL_ALERTS: EquipmentAlert[] = [
  {
    id: 'ALT-2026-418',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    equipmentClass: 'Mud Pump',
    equipmentName: 'Mud Pump MP-02',
    pumpId: 'falcon-mp02',
    componentId: 'mp02-cyl2-valve',
    componentName: 'Cyl #2 Discharge Valve & Seat',
    severity: 'attention',
    status: 'Open',
    timeRaised: '2026-12-01 09:42 CST',
    suspectedIssue: 'Early discharge valve-seat washout signature (Cyl #2)',
    explanation:
      'High-frequency vibration (2–6 kHz) rose +41% and discharge pulsation widened to ±135 psi exclusively during Rotary Drilling above 135 SPM. Note: a 3.5h sensor gap on Nov 29 lowers model confidence to 68%.',
    confidencePct: 68,
    confidenceLabel: 'Moderate',
    owner: 'Unassigned (Drilling / Mech Lead)',
    suggestedNextStep:
      'Inspect Cylinder #2 discharge valve & seat at next planned connection or bit trip; verify MP-03 hot standby readiness.',
    recentEvents: [
      '2026-12-01 09:42 — Elevated vibration & pressure ripple persisted across 2 drilling stands',
      '2026-11-29 14:00–17:30 — 3.5h vibration accelerometer telemetry gap',
      '2026-11-25 09:15 — Cyl #1 suction & discharge valve/seat replaced (MP-02)',
    ],
    trendSnippet: [2.9, 3.0, 3.1, 3.3, 3.8, 4.4, 4.9, 5.4],
    trendUnit: 'mm/s',
    timeToActionHrs: 4.8,
  },
  {
    id: 'ALT-2026-415',
    rigId: 'rig-kestrel-04',
    rigName: 'Rig Kestrel-04',
    equipmentClass: 'Mud Pump',
    equipmentName: 'Mud Pump MP-01',
    pumpId: 'rig-kestrel-04-mp01',
    componentId: 'rig-kestrel-04-mp01-valve',
    componentName: 'Cyl #1 Suction Valve & Liner Seal',
    severity: 'urgent',
    status: 'Acknowledged',
    timeRaised: '2026-12-01 06:15 CST',
    suspectedIssue: 'Active suction valve knock & volumetric slip (-6.4% flow)',
    explanation:
      'Sharp cyclic acceleration spikes (+62% over baseline) paired with a 35 gpm flow deficit at constant 136 SPM indicate imminent valve insert failure.',
    confidencePct: 85,
    confidenceLabel: 'High',
    owner: 'T. Nguyen (Rig Maintenance Lead)',
    suggestedNextStep:
      'Stage standby pump MP-02 and isolate MP-01 at next safe connection to replace Cyl #1 suction valve.',
    recentEvents: [
      '2026-12-01 07:05 — Acknowledged by T. Nguyen; standby pump pre-charged',
      '2026-11-30 22:10 — Liner wash water turbidity noted in tour sheet',
    ],
    trendSnippet: [3.2, 3.5, 4.1, 4.8, 5.5, 6.1, 6.5, 6.8],
    trendUnit: 'mm/s',
    timeToActionHrs: 0.8,
  },
  {
    id: 'ALT-2026-411',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    equipmentClass: 'Mud Pump',
    equipmentName: 'Mud Pump MP-02',
    pumpId: 'falcon-mp02',
    componentId: 'mp02-cyl3-liner',
    componentName: 'Cyl #3 Chrome-Iron Liner',
    severity: 'info',
    status: 'Open',
    timeRaised: '2026-11-30 19:20 CST',
    suspectedIssue: 'Liner approaching 850-hr nominal service window (742 op hrs)',
    explanation:
      'Cumulative operating hours (742 hrs) and a -1.9% volumetric efficiency drift place Cylinder #3 liner within 90–145 op hrs of scheduled replacement.',
    confidencePct: 86,
    confidenceLabel: 'High',
    owner: 'K. Alvarez (Reliability Lead)',
    suggestedNextStep: 'Bundle bore gauge inspection with upcoming Cyl #2 valve work to avoid extra pump downtime.',
    recentEvents: [
      '2026-11-30 19:20 — Entered 85% service window threshold',
      '2026-10-14 14:00 — Cyl #3 chrome-iron liner installed',
    ],
    trendSnippet: [99.1, 98.8, 98.5, 98.3, 98.0, 97.8, 97.5, 97.2],
    trendUnit: '% eff',
    timeToActionHrs: 19.2,
  },
  {
    id: 'ALT-2026-407',
    rigId: 'rig-condor-11',
    rigName: 'Rig Condor-11',
    equipmentClass: 'Mud Pump',
    equipmentName: 'Mud Pump MP-01',
    pumpId: 'rig-condor-11-mp01',
    componentId: 'rig-condor-11-mp01-valve',
    componentName: 'Valves & Seats (Triplex Set)',
    severity: 'attention',
    status: 'Work Order Drafted',
    timeRaised: '2026-11-30 11:05 CST',
    suspectedIssue: 'Elevated fluid-end vibration during high-LCM sweep',
    explanation:
      'Vibration rose to 4.4 mm/s during 13.1 ppg LCM circulation; tracking decay post-sweep before replacement.',
    confidencePct: 76,
    confidenceLabel: 'Moderate',
    owner: 'D. Kowalski (Rig Mechanic)',
    suggestedNextStep: 'Verify whether vibration returns to <3.2 mm/s after LCM pill clears bit.',
    recentEvents: ['2026-11-30 15:40 — Local draft WO-9921 created for next trip'],
    trendSnippet: [2.7, 2.8, 3.1, 3.6, 4.1, 4.4, 4.3, 4.2],
    trendUnit: 'mm/s',
    timeToActionHrs: 4.6,
  },
  {
    id: 'ALT-2026-399',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    equipmentClass: 'Mud Pump',
    equipmentName: 'Mud Pump MP-01',
    pumpId: 'falcon-mp01',
    componentId: 'mp01-valves',
    componentName: 'Suction & Discharge Valves (Set)',
    severity: 'info',
    status: 'False Alarm',
    timeRaised: '2026-11-27 04:18 CST',
    suspectedIssue: 'Transient suction pressure drop & pulsation spike',
    explanation:
      'Marked as False Alarm by rig crew: transient pressure spike was caused by a brief air pocket / mud slug immediately following a stand connection, not mechanical valve wear.',
    confidencePct: 61,
    confidenceLabel: 'Moderate',
    owner: 'M. Delgado (Day Crew)',
    suggestedNextStep: 'Closed — logged to Model Insights feedback queue to widen post-connection debounce window.',
    recentEvents: [
      '2026-11-27 06:40 — Marked False Alarm: transient mud slug after connection',
      '2026-11-27 04:18 — Alert raised during post-connection ramp-up',
    ],
    trendSnippet: [2.4, 2.5, 5.2, 3.9, 2.6, 2.5, 2.5, 2.5],
    trendUnit: 'mm/s',
    timeToActionHrs: 2.4,
  },
];

export const INITIAL_MAINTENANCE_LOGS: MaintenanceEntry[] = [
  {
    id: 'MNT-882',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    pumpId: 'falcon-mp03',
    pumpName: 'Mud Pump MP-03',
    componentId: 'mp03-valves',
    componentName: 'Standby Fluid-End Valve & Piston Kit',
    eventType: 'Replacement',
    isReplacement: true,
    operatingHoursAtEvent: 11378,
    timestamp: '2026-11-28 11:20 CST',
    technician: 'J. Morales',
    notes: 'Completed standby dress & 4,200 psi hydrostatic test; ready for hot-swap.',
    photoLabel: 'mp03_pressure_test_gauge.jpg',
    source: 'Field Log (Prototype)',
  },
  {
    id: 'MNT-879',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    pumpId: 'falcon-mp02',
    pumpName: 'Mud Pump MP-02',
    componentId: 'mp02-cyl1-valve',
    componentName: 'Cyl #1 Suction & Discharge Valve/Seat',
    eventType: 'Replacement',
    isReplacement: true,
    operatingHoursAtEvent: 14162,
    timestamp: '2026-11-25 09:15 CST',
    technician: 'M. Delgado',
    notes: 'Replaced Cylinder #1 discharge & suction valves + seats after minor elastomer nick found during planned PM.',
    photoLabel: 'mp02_cyl1_old_seat.jpg',
    source: 'Field Log (Prototype)',
  },
  {
    id: 'MNT-874',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    pumpId: 'falcon-mp01',
    pumpName: 'Mud Pump MP-01',
    componentId: 'mp01-valves',
    componentName: 'Suction & Discharge Valves (Set)',
    eventType: 'Replacement',
    isReplacement: true,
    operatingHoursAtEvent: 13764,
    timestamp: '2026-11-21 16:40 CST',
    technician: 'M. Delgado',
    notes: 'Full triplex valve-and-seat kit swap at 340 op hrs; seats pulled cleanly.',
    source: 'Enterprise CMMS Sync (Sim)',
  },
  {
    id: 'MNT-871',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    pumpId: 'falcon-mp02',
    pumpName: 'Mud Pump MP-02',
    componentId: 'mp02-cyl2-piston',
    componentName: 'Cyl #2 Bonded Urethane Piston',
    eventType: 'Replacement',
    isReplacement: true,
    operatingHoursAtEvent: 14070,
    timestamp: '2026-11-16 03:30 CST',
    technician: 'J. Morales',
    notes: 'Swapped Cyl #2 piston during bit trip; liner bore measured within tolerance.',
    source: 'Enterprise CMMS Sync (Sim)',
  },
  {
    id: 'MNT-866',
    rigId: 'rig-falcon-07',
    rigName: 'Rig Falcon-07',
    pumpId: 'falcon-mp02',
    pumpName: 'Mud Pump MP-02',
    componentId: 'mp02-cyl2-valve',
    componentName: 'Cyl #2 Discharge Valve & Seat',
    eventType: 'Replacement',
    isReplacement: true,
    operatingHoursAtEvent: 13986,
    timestamp: '2026-11-08 18:10 CST',
    technician: 'J. Morales',
    notes: 'Installed new API-7 discharge valve & seat in Cylinder #2.',
    source: 'Enterprise CMMS Sync (Sim)',
  },
];

export const DATA_SOURCES: DataSourceStatus[] = [
  {
    id: 'src-edr',
    sourceName: 'EDR (Electronic Drilling Recorder)',
    protocol: 'WITSML / OPC-UA Read-Only Sim',
    rigId: 'rig-falcon-07',
    status: 'normal',
    statusText: 'Connected (Sim Stream)',
    lastUpdate: '2026-12-01 14:30:00 CST',
    completenessPct: 99.4,
    missingOrStaleSummary: '0.6% minor packet jitter (<8s) during Nov 24 pad power transfer',
    unitOrSchemaWarnings: 'None — SPM, SPP (psi), and Flow (gpm) schema verified',
    sensorAnomalies: '1 transient mud-slug spike on Nov 27 (MP-01 post-connection)',
    impactOnEstimate: 'High baseline fidelity for operating-mode classification (Drilling vs Connection).',
    affectedSignals: ['Standpipe Pressure (psi)', 'Strokes Per Minute (SPM)', 'Flow Rate (gpm)'],
    affectedComponentIds: ['mp02-cyl2-valve', 'mp02-cyl3-liner'],
    affectedPumpId: 'falcon-mp02',
  },
  {
    id: 'src-plc',
    sourceName: 'Mud Pump PLC / VFD Bus',
    protocol: 'Modbus-TCP Read-Only Sim',
    rigId: 'rig-falcon-07',
    status: 'normal',
    statusText: 'Connected (Sim Stream)',
    lastUpdate: '2026-12-01 14:29:55 CST',
    completenessPct: 98.9,
    missingOrStaleSummary: '1.1% brief poll delay during MP-03 standby test',
    unitOrSchemaWarnings: 'None — Motor phase current (A) scaled accurately',
    sensorAnomalies: 'None',
    impactOnEstimate: 'Reliable torque/current asymmetry tracking for stroke-synchronized load imbalance.',
    affectedSignals: ['Motor Current (A)', 'VFD Torque (%)', 'Lube Oil Pressure (psi)'],
    affectedComponentIds: ['mp02-pe-brg', 'mp02-cyl2-valve'],
    affectedPumpId: 'falcon-mp02',
  },
  {
    id: 'src-vib',
    sourceName: 'Tri-Axial Vibration Sensors',
    protocol: 'Wireless Gateway MQTT Sim',
    rigId: 'rig-falcon-07',
    status: 'attention',
    statusText: 'Degraded — Recent Gap',
    lastUpdate: '2026-12-01 14:29:40 CST',
    completenessPct: 91.8,
    missingOrStaleSummary: '3.5-hour telemetry gap on Nov 29 (14:00–17:30 CST) on MP-02 Fluid-End Node #2',
    unitOrSchemaWarnings: 'Warning: 10-min window on Nov 28 arrived in g-RMS instead of mm/s; auto-normalized',
    sensorAnomalies: '2.4% packet drops during crane swing near mud-pump house',
    impactOnEstimate: 'Widens Cyl #2 remaining-life band from ±12 hrs to ±25 hrs and caps confidence at Moderate (68%).',
    affectedSignals: ['MP-02 Fluid-End Vibration (2–6 kHz RMS)', 'Discharge Valve Impact Kurtosis'],
    affectedComponentIds: ['mp02-cyl2-valve'],
    affectedPumpId: 'falcon-mp02',
  },
  {
    id: 'src-maint',
    sourceName: 'Maintenance & Tour Logs',
    protocol: 'Manual Field Form + CMMS Export Sim',
    rigId: 'rig-falcon-07',
    status: 'info',
    statusText: 'Delayed Sync (Tour-Based)',
    lastUpdate: '2026-11-28 11:20:00 CST',
    completenessPct: 94.0,
    missingOrStaleSummary: '12-hr lag between paper tour sheet and enterprise CMMS sync',
    unitOrSchemaWarnings: '2 historic entries lacked explicit cylinder number (Cyl #1–#3)',
    sensorAnomalies: 'Mud-sand / solids content (%) entered manually once per 24h',
    impactOnEstimate: 'Missing cylinder-level replacement timestamps can falsely inflate age; field-entry form closes this gap.',
    affectedSignals: ['Operating Hours Since Replacement', 'Mud Solids Abrasion Factor'],
    affectedComponentIds: ['mp02-cyl3-liner', 'mp02-cyl2-piston'],
    affectedPumpId: 'falcon-mp02',
  },
];

export const DATA_WARNINGS: DataQualityWarning[] = [
  {
    id: 'DQW-01',
    sourceId: 'src-vib',
    sourceName: 'Tri-Axial Vibration Sensors',
    severity: 'attention',
    title: '3.5-hour MP-02 vibration telemetry gap (Nov 29, 14:00–17:30 CST)',
    windowLabel: '2026-11-29 14:00–17:30 CST',
    affectedSignals: ['MP-02 Fluid-End Vibration (2–6 kHz)', 'Kurtosis Impact Index'],
    affectedComponents: [
      { pumpId: 'falcon-mp02', componentId: 'mp02-cyl2-valve', label: 'MP-02 · Cyl #2 Discharge Valve & Seat' },
    ],
    healthImpactExplanation:
      'Because the inflection point in Cyl #2 vibration occurred near the recovery of this 3.5-hour gap, the rule-based trend slope carries wider uncertainty. Remaining life is therefore shown as 45–95 op hrs (Moderate 68% confidence) rather than a narrow band.',
    confidencePenaltyPct: 18,
  },
  {
    id: 'DQW-02',
    sourceId: 'src-vib',
    sourceName: 'Tri-Axial Vibration Sensors',
    severity: 'info',
    title: 'Unit schema mismatch on Node #2 (g-RMS vs mm/s) — auto-converted',
    windowLabel: '2026-11-28 08:10–08:20 CST',
    affectedSignals: ['MP-02 Fluid-End Vibration RMS'],
    affectedComponents: [
      { pumpId: 'falcon-mp02', componentId: 'mp02-cyl2-valve', label: 'MP-02 · Cyl #2 Discharge Valve & Seat' },
    ],
    healthImpactExplanation:
      'Gateway firmware reset temporarily emitted raw acceleration (g-RMS). Ingestion check caught the unit tag and applied velocity integration, preventing a false spike.',
    confidencePenaltyPct: 4,
  },
  {
    id: 'DQW-03',
    sourceId: 'src-maint',
    sourceName: 'Maintenance & Tour Logs',
    severity: 'info',
    title: 'Mud solids / sand-content lab entry stale (>28 hrs since last update)',
    windowLabel: 'Since 2026-11-30 10:00 CST',
    affectedSignals: ['Abrasive Wear Multiplier (Liner / Piston)'],
    affectedComponents: [
      { pumpId: 'falcon-mp02', componentId: 'mp02-cyl3-liner', label: 'MP-02 · Cyl #3 Chrome-Iron Liner' },
      { pumpId: 'falcon-mp02', componentId: 'mp02-cyl2-piston', label: 'MP-02 · Cyl #2 Bonded Urethane Piston' },
    ],
    healthImpactExplanation:
      'Liner wear projection assumes 0.4% sand content from yesterday’s mud check; higher solids would shift remaining life toward the lower bound (90 op hrs).',
    confidencePenaltyPct: 6,
  },
];

export const COMPLETENESS_TREND: CompletenessTrendPoint[] = [
  { dateLabel: 'Nov 17', edr: 99.6, plc: 99.1, vibration: 98.2, maintLogs: 95.0 },
  { dateLabel: 'Nov 19', edr: 99.8, plc: 99.4, vibration: 97.9, maintLogs: 96.0 },
  { dateLabel: 'Nov 21', edr: 99.5, plc: 99.0, vibration: 98.4, maintLogs: 98.0 },
  { dateLabel: 'Nov 23', edr: 99.2, plc: 98.8, vibration: 97.5, maintLogs: 94.0 },
  { dateLabel: 'Nov 25', edr: 99.7, plc: 99.2, vibration: 98.1, maintLogs: 99.0 },
  { dateLabel: 'Nov 27', edr: 99.1, plc: 98.7, vibration: 96.4, maintLogs: 95.0 },
  { dateLabel: 'Nov 29', edr: 99.3, plc: 98.9, vibration: 84.5, maintLogs: 92.0, note: '3.5h MP-02 vibration gap' },
  { dateLabel: 'Dec 01', edr: 99.4, plc: 98.9, vibration: 95.8, maintLogs: 94.0 },
];

export const INITIAL_FEEDBACK_QUEUE: ModelFeedbackEntry[] = [
  {
    id: 'FB-104',
    timestamp: '2026-11-27 06:45 CST',
    rigName: 'Rig Falcon-07',
    componentLabel: 'MP-01 · Suction & Discharge Valves',
    alertRef: 'ALT-2026-399',
    verdict: 'Incorrect',
    submittedBy: 'M. Delgado (Day Crew)',
    note: 'Transient mud slug right after stand connection tripped vibration spike for 4 minutes. Pump is smooth.',
    reviewStatus: 'Reviewed — Threshold Tuned',
  },
  {
    id: 'FB-103',
    timestamp: '2026-11-25 10:10 CST',
    rigName: 'Rig Falcon-07',
    componentLabel: 'MP-02 · Cyl #1 Valve & Seat',
    alertRef: 'ALT-2026-384',
    verdict: 'Useful',
    submittedBy: 'J. Morales (Night Crew)',
    note: 'Pulled Cyl #1 discharge seat during scheduled bit trip; found early 3mm elastomer cut matching alert.',
    reviewStatus: 'Logged for Model v0.9.5',
  },
  {
    id: 'FB-102',
    timestamp: '2026-11-22 14:20 CST',
    rigName: 'Rig Condor-11',
    componentLabel: 'MP-01 · Cyl #2 Piston',
    alertRef: 'ALT-2026-371',
    verdict: 'Early',
    submittedBy: 'D. Kowalski (Rig Mechanic)',
    note: 'Alert fired ~70 hrs before piston showed visible rubber chunking; useful warning window though slightly conservative.',
    reviewStatus: 'Pending Reliability Review',
  },
];

/**
 * Generate coherent 21-day synthetic telemetry for a given pump & component.
 * Deterministic so charts remain stable across re-renders, and responsive to newly logged replacements.
 */
export function generateComponentTelemetry(
  pumpId: string,
  componentId: string,
  wasJustReplaced: boolean = false
): TelemetryPoint[] {
  const points: TelemetryPoint[] = [];
  const totalDays = 21;
  const steps = 42; // 12-hour resolution over 21 days

  const isStarTarget = pumpId === 'falcon-mp02' && componentId === 'mp02-cyl2-valve';
  const isLinerTarget = pumpId === 'falcon-mp02' && componentId === 'mp02-cyl3-liner';
  const isMp01Valve = pumpId === 'falcon-mp01' && componentId === 'mp01-valves';

  const modes: OperationMode[] = [
    'Rotary Drilling',
    'Rotary Drilling',
    'Circulating',
    'Rotary Drilling',
    'Sliding',
    'Connection',
    'Rotary Drilling',
  ];

  for (let i = 0; i <= steps; i++) {
    const dayOffset = -totalDays + i * 0.5;
    const progress = i / steps; // 0 to 1
    const date = new Date(Date.UTC(2026, 10, 10, 14, 30) + i * 12 * 3600 * 1000);
    const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hr = String(date.getUTCHours()).padStart(2, '0');
    const timestampLabel = `${month} ${day} ${hr}:00`;

    let mode: OperationMode = modes[i % modes.length];
    if (i === steps) mode = 'Rotary Drilling';
    if (isStarTarget && i === 30) mode = 'Maintenance'; // Nov 25 Cyl #1 PM nearby
    if (isMp01Valve && i === 22) mode = 'Maintenance'; // Nov 21 MP-01 swap

    const isIdle = mode === 'Connection' || mode === 'Pumps Off' || mode === 'Maintenance';
    const spm = mode === 'Maintenance' ? 0 : mode === 'Connection' ? 35 : mode === 'Circulating' ? 115 : 140;

    // Base vibration
    let vib = isIdle ? 1.1 : 2.55 + Math.sin(i * 0.7) * 0.18;
    let ripple = isIdle ? 15 : 44 + Math.cos(i * 0.5) * 5;
    let pressure = isIdle ? 480 : mode === 'Circulating' ? 2850 : 3610 + Math.sin(i * 0.4) * 35;
    let current = isIdle ? 180 : mode === 'Circulating' ? 510 : 618 + Math.sin(i * 0.6) * 8;
    let flow = isIdle ? 140 : mode === 'Circulating' ? 485 : 592 + Math.cos(i * 0.5) * 6;

    let predictedHealth = 92 - progress * 12;
    let observedHealth: number | undefined = i % 4 === 0 ? Math.round(predictedHealth + (Math.sin(i) * 2)) : undefined;
    let bandHalf = 4;
    let dataGap = false;
    let eventTag: string | undefined;
    let eventType: TelemetryPoint['eventType'];

    if (isStarTarget) {
      // Storyline on MP-02 Cyl #2 Discharge Valve & Seat:
      // Nov 25 (i=30): Cyl #1 valve replaced nearby (maintenance marker)
      // Nov 29 (i=37): 3.5h sensor telemetry gap
      // Nov 30 - Dec 01 (i>=36): steady climb in vibration & pressure ripple during Rotary Drilling
      if (i === 30) {
        eventTag = 'Cyl #1 Valve Replaced (MP-02)';
        eventType = 'maintenance';
      }
      if (i === 37) {
        dataGap = true;
        vib = NaN; // gap
        eventTag = '3.5h Vibration Sensor Gap';
        eventType = 'gap';
        bandHalf = 11;
      } else if (i >= 35 && !isIdle) {
        const ramp = (i - 34) / (steps - 34); // 0.12 to 1.0
        vib = 2.95 + ramp * 2.45; // up to 5.4 mm/s
        ripple = 52 + ramp * 83; // up to 135 psi
        current = 620 + ramp * 24;
        flow = 590 - ramp * 8;
        predictedHealth = 80 - ramp * 22; // down to 58
        bandHalf = i >= 37 ? 10 : 5;
        if (i === 39) {
          eventTag = 'Unusual Vibration for Rotary Drilling';
          eventType = 'anomaly';
        }
        if (i === steps) {
          eventTag = 'Alert ALT-2026-418 Raised';
          eventType = 'alert';
        }
      } else {
        predictedHealth = 95 - (i / 35) * 15;
      }

      if (wasJustReplaced && i >= steps - 1) {
        vib = 2.4;
        ripple = 40;
        predictedHealth = 96;
        bandHalf = 4;
        eventTag = 'Field Replacement Logged (Prototype)';
        eventType = 'maintenance';
      }
      if (i % 5 === 0 && !dataGap) {
        observedHealth = Math.max(54, Math.min(98, Math.round(predictedHealth + (i > 35 ? -1 : 1))));
      }
    } else if (isLinerTarget) {
      const linerRamp = progress;
      vib = isIdle ? 1.1 : 2.5 + linerRamp * 0.85;
      flow = isIdle ? 140 : 596 - linerRamp * 14;
      predictedHealth = 86 - linerRamp * 15; // ends around 71
      bandHalf = 5;
      if (wasJustReplaced && i >= steps - 1) {
        predictedHealth = 97;
        flow = 600;
        eventTag = 'Liner Replaced (Prototype)';
        eventType = 'maintenance';
      }
      if (i % 6 === 0) observedHealth = Math.round(predictedHealth + 1);
    } else if (isMp01Valve) {
      if (i === 22) {
        eventTag = 'Valve & Seat Kit Replaced';
        eventType = 'maintenance';
      }
      if (i === 33) {
        vib = 5.1;
        ripple = 105;
        eventTag = 'False Alarm: Connection Mud Slug';
        eventType = 'alert';
      }
      predictedHealth = i < 22 ? 72 - (i / 22) * 10 : 97 - ((i - 22) / 20) * 9;
      if (i % 5 === 0) observedHealth = Math.round(predictedHealth);
    } else {
      if (wasJustReplaced && i >= steps - 1) {
        predictedHealth = 98;
        eventTag = 'Component Serviced (Prototype)';
        eventType = 'maintenance';
      }
    }

    points.push({
      dayOffset,
      timestampLabel,
      mode,
      vibrationMmS: Number.isNaN(vib) ? 0 : Number(vib.toFixed(2)),
      pressurePsi: Math.round(pressure),
      pressureRipplePsi: Math.round(ripple),
      motorCurrentA: Math.round(current),
      flowRateGpm: Math.round(flow),
      spm,
      predictedHealth: Math.round(predictedHealth),
      observedHealth,
      healthBandLow: Math.max(10, Math.round(predictedHealth - bandHalf)),
      healthBandHigh: Math.min(100, Math.round(predictedHealth + bandHalf)),
      dataGap,
      eventTag,
      eventType,
    });
  }

  return points;
}
