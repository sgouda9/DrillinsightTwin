import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  Wrench,
  Activity,
  PauseCircle,
  ArrowDownUp,
  RotateCw,
} from 'lucide-react';
import { HealthStatus, OperationMode } from '../types';

interface StatusBadgeProps {
  status: HealthStatus;
  label?: string;
  size?: 'xs' | 'sm' | 'md';
}

const STATUS_META: Record<
  HealthStatus,
  { defaultLabel: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  normal: {
    defaultLabel: 'Normal',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
  },
  attention: {
    defaultLabel: 'Needs Attention',
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    icon: AlertTriangle,
  },
  urgent: {
    defaultLabel: 'Urgent Risk',
    classes: 'bg-red-50 text-red-800 border-red-300',
    icon: AlertOctagon,
  },
  info: {
    defaultLabel: 'Info / Advisory',
    classes: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: Info,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, size = 'sm' }) => {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  const sizeCls =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[11px] gap-1'
      : size === 'md'
      ? 'px-2.5 py-1 text-xs gap-1.5'
      : 'px-2 py-0.5 text-xs gap-1';

  return (
    <span
      className={`inline-flex items-center font-medium rounded border whitespace-nowrap ${meta.classes} ${sizeCls}`}
    >
      <Icon className={size === 'xs' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{label ?? meta.defaultLabel}</span>
    </span>
  );
};

const MODE_META: Record<
  OperationMode,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'Rotary Drilling': {
    classes: 'bg-slate-900 text-emerald-300 border-slate-700',
    icon: RotateCw,
  },
  Sliding: {
    classes: 'bg-slate-800 text-sky-300 border-slate-700',
    icon: Activity,
  },
  Connection: {
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: ArrowDownUp,
  },
  Circulating: {
    classes: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: Activity,
  },
  'Pumps Off': {
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: PauseCircle,
  },
  Maintenance: {
    classes: 'bg-blue-100 text-blue-900 border-blue-300',
    icon: Wrench,
  },
};

export const ModeBadge: React.FC<{ mode: OperationMode }> = ({ mode }) => {
  const meta = MODE_META[mode];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border text-xs font-medium whitespace-nowrap ${meta.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{mode}</span>
    </span>
  );
};
