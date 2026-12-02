export type NavTab =
  | 'fleet'
  | 'rig-twin'
  | 'equipment-health'
  | 'maintenance'
  | 'data-quality'
  | 'model-insights';

export type HealthStatus = 'normal' | 'attention' | 'urgent' | 'info';

export type OperationMode =
  | 'Rotary Drilling'
  | 'Sliding'
  | 'Connection'
  | 'Circulating'
  | 'Pumps Off'
  | 'Maintenance';

export type BasinId = 'permian-delaware' | 'permian-midland' | 'eagle-ford' | 'williston';

export interface BasinInfo {
  id: BasinId;
  name: string;
  regionLabel: string;
  mapX: number;
  mapY: number;
}

export type RigSystemId =
  | 'mud-pumps'
  | 'top-drive'
  | 'engines'
  | 'drawworks'
  | 'piping';

export interface RigSystemSummary {
  id: RigSystemId;
  name: string;
  tag: string;
  status: HealthStatus;
  summary: string;
  keyMetricLabel: string;
  keyMetricValue: string;
  operatingHours: number;
  lastServiceDate: string;
  notes: string;
  subItems: { label: string; value: string; status: HealthStatus }[];
}

export type ComponentCategory =
  | 'Valves & Seats'
  | 'Pistons'
  | 'Liners'
  | 'Fluid-End Modules'
  | 'Power-End';

export interface ComponentPrediction {
  whatMayHappen: string;
  remainingLifeMinHrs: number;
  remainingLifeMaxHrs: number;
  horizonRisk72hPct: number;
  horizonRisk7dPct: number;
  horizonRisk14dPct: number;
  confidenceLabel: 'High' | 'Moderate' | 'Low';
  confidencePct: number;
  dataLimitations: string;
  leadingEvidence: {
    signal: string;
    observation: string;
    impact: 'primary' | 'supporting';
  }[];
  suggestedAction: string;
}

export interface PumpComponent {
  id: string;
  pumpId: string;
  name: string;
  partCode: string;
  category: ComponentCategory;
  cylinderOrZone: string;
  status: HealthStatus;
  conditionScore: number;
  operatingHoursSinceReplacement: number;
  ratedLifeHours: number;
  lastReplacementDate: string;
  lastReplacedBy: string;
  schematicRegion: 'valves' | 'pistons' | 'liners' | 'fluid-end' | 'power-end';
  prediction: ComponentPrediction;
}

export interface MudPump {
  id: string;
  rigId: string;
  name: string;
  tag: string;
  model: string;
  ratedPowerHp: number;
  linerSizeIn: number;
  role: 'Primary' | 'Secondary' | 'Standby';
  status: HealthStatus;
  conditionScore: number;
  operatingHoursTotal: number;
  operatingHoursSinceOverhaul: number;
  currentSpm: number;
  dischargePressurePsi: number;
  vibrationMmS: number;
  motorCurrentA: number;
  flowRateGpm: number;
  contributingSources: {
    source: string;
    lastTimestamp: string;
    freshness: 'Live Sim' | 'Degraded' | 'Delayed';
  }[];
  components: PumpComponent[];
}

export interface TimelineSegment {
  id: string;
  startLabel: string;
  endLabel: string;
  hoursAgoStart: number;
  hoursAgoEnd: number;
  mode: OperationMode;
  unusualBehavior?: boolean;
  note?: string;
}

export interface TelemetryPoint {
  dayOffset: number;
  timestampLabel: string;
  mode: OperationMode;
  vibrationMmS: number;
  pressurePsi: number;
  pressureRipplePsi: number;
  motorCurrentA: number;
  flowRateGpm: number;
  spm: number;
  predictedHealth: number;
  observedHealth?: number;
  healthBandLow: number;
  healthBandHigh: number;
  dataGap?: boolean;
  eventTag?: string;
  eventType?: 'maintenance' | 'gap' | 'anomaly' | 'alert';
}

export interface RigSummary {
  id: string;
  name: string;
  contractorCode: string;
  basinId: BasinId;
  wellName: string;
  active: boolean;
  availabilityPct: number;
  reliabilityRiskScore: number;
  status: HealthStatus;
  currentMode: OperationMode;
  unusualBehaviorFlag: boolean;
  unusualBehaviorReason?: string;
  operatingHours30d: number;
  downtimePerOpHr: number;
  repairCostPerOpHr: number;
  componentReplacementRate30d: number;
  lastDataUpdate: string;
  wellDepthFt: number;
  mudWeightPpg: number;
  systems: RigSystemSummary[];
  mudPumps: MudPump[];
  timeline24h: TimelineSegment[];
}

export type AlertSeverity = 'urgent' | 'attention' | 'info';
export type AlertStatus = 'Open' | 'Acknowledged' | 'Work Order Drafted' | 'Deferred' | 'False Alarm';

export interface EquipmentAlert {
  id: string;
  rigId: string;
  rigName: string;
  equipmentClass: 'Mud Pump' | 'Top Drive' | 'Engines / Gen' | 'Drawworks' | 'HP Piping';
  equipmentName: string;
  pumpId?: string;
  componentId?: string;
  componentName?: string;
  severity: AlertSeverity;
  status: AlertStatus;
  timeRaised: string;
  suspectedIssue: string;
  explanation: string;
  confidencePct: number;
  confidenceLabel: 'High' | 'Moderate' | 'Low';
  owner: string;
  suggestedNextStep: string;
  recentEvents: string[];
  trendSnippet: number[];
  trendUnit: string;
  timeToActionHrs?: number;
}

export type MaintenanceEventType =
  | 'Replacement'
  | 'Inspection'
  | 'Adjustment'
  | 'Lube / Fluid Service'
  | 'Washout Repair';

export interface MaintenanceEntry {
  id: string;
  rigId: string;
  rigName: string;
  pumpId: string;
  pumpName: string;
  componentId: string;
  componentName: string;
  eventType: MaintenanceEventType;
  isReplacement: boolean;
  operatingHoursAtEvent: number;
  timestamp: string;
  technician: string;
  notes: string;
  photoLabel?: string;
  source: 'Field Log (Prototype)' | 'Enterprise CMMS Sync (Sim)';
}

export interface DataSourceStatus {
  id: string;
  sourceName: string;
  protocol: string;
  rigId: string;
  status: HealthStatus;
  statusText: string;
  lastUpdate: string;
  completenessPct: number;
  missingOrStaleSummary: string;
  unitOrSchemaWarnings: string;
  sensorAnomalies: string;
  impactOnEstimate: string;
  affectedSignals: string[];
  affectedComponentIds: string[];
  affectedPumpId: string;
}

export interface DataQualityWarning {
  id: string;
  sourceId: string;
  sourceName: string;
  severity: AlertSeverity;
  title: string;
  windowLabel: string;
  affectedSignals: string[];
  affectedComponents: { pumpId: string; componentId: string; label: string }[];
  healthImpactExplanation: string;
  confidencePenaltyPct: number;
}

export interface CompletenessTrendPoint {
  dateLabel: string;
  edr: number;
  plc: number;
  vibration: number;
  maintLogs: number;
  note?: string;
}

export type FeedbackVerdict = 'Useful' | 'Incorrect' | 'Early' | 'Late';

export interface ModelFeedbackEntry {
  id: string;
  timestamp: string;
  rigName: string;
  componentLabel: string;
  alertRef: string;
  verdict: FeedbackVerdict;
  submittedBy: string;
  note: string;
  reviewStatus: 'Pending Reliability Review' | 'Reviewed — Threshold Tuned' | 'Logged for Model v0.9.5';
}

export interface FleetTrendPoint {
  weekLabel: string;
  fleetReliabilityScore: number;
  downtimePerOpHr: number;
  urgentAlerts: number;
  attentionAlerts: number;
  infoAlerts: number;
}
