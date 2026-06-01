import { TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ConfidenceScoreProps {
  score: number;
  label?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ConfidenceScore({ score, label = 'AI Confidence', showIcon = true, size = 'md' }: ConfidenceScoreProps) {
  const getColor = () => {
    if (score >= 80) return 'text-[#10B981]';
    if (score >= 60) return 'text-[#0D9488]';
    return 'text-[#F59E0B]';
  };

  const getBarColor = () => {
    if (score >= 80) return 'bg-[#10B981]';
    if (score >= 60) return 'bg-[#0D9488]';
    return 'bg-[#F59E0B]';
  };

  const sizes = {
    sm: { container: 'w-20', height: 'h-1.5', text: 'text-xs' },
    md: { container: 'w-32', height: 'h-2', text: 'text-sm' },
    lg: { container: 'w-40', height: 'h-2.5', text: 'text-base' },
  };

  return (
    <div className="inline-flex items-center space-x-3">
      {showIcon && <TrendingUp className={`w-4 h-4 ${getColor()}`} />}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className={`${sizes[size].text} text-slate-600 font-medium monospace`}>{label}</span>
          <span className={`${sizes[size].text} font-semibold ${getColor()} monospace ml-2`}>{score}%</span>
        </div>
        <div className={`${sizes[size].container} bg-slate-200 rounded-full ${sizes[size].height}`}>
          <div
            className={`${getBarColor()} ${sizes[size].height} rounded-full transition-all duration-500`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    </div>
  );
}

interface UrgencyRibbonProps {
  urgency: 'low' | 'medium' | 'high';
  label?: string;
}

export function UrgencyRibbon({ urgency, label }: UrgencyRibbonProps) {
  const config = {
    low: {
      bg: 'bg-[#10B981]',
      text: 'text-white',
      border: 'border-[#10B981]',
      icon: CheckCircle2,
      label: label || 'Low Urgency',
      pulse: false,
    },
    medium: {
      bg: 'bg-[#F59E0B]',
      text: 'text-white',
      border: 'border-[#F59E0B]',
      icon: AlertCircle,
      label: label || 'Monitor Closely',
      pulse: false,
    },
    high: {
      bg: 'bg-[#EF4444]',
      text: 'text-white',
      border: 'border-[#EF4444]',
      icon: AlertCircle,
      label: label || 'Urgent - Seek Immediate Care',
      pulse: true,
    },
  };

  const { bg, text, border, icon: Icon, label: displayLabel, pulse } = config[urgency];

  return (
    <div className={`${bg} ${text} px-6 py-4 rounded-lg border-2 ${border} shadow-lg ${pulse ? 'pulse-medical' : ''}`}>
      <div className="flex items-center space-x-3">
        <Icon className="w-6 h-6" />
        <div>
          <p className="font-semibold text-sm uppercase tracking-wider">{displayLabel}</p>
          {urgency === 'high' && (
            <p className="text-xs mt-1 opacity-90">Call 911 or go to emergency room</p>
          )}
        </div>
      </div>
    </div>
  );
}

interface SeverityBadgeProps {
  severity: 'normal' | 'attention' | 'urgent' | 'critical';
  size?: 'sm' | 'md';
}

export function SeverityBadge({ severity, size = 'md' }: SeverityBadgeProps) {
  const config = {
    normal: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Normal' },
    attention: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Needs Attention' },
    urgent: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Urgent' },
    critical: { bg: 'bg-red-100', text: 'text-red-800', label: 'Critical' },
  };

  const { bg, text, label } = config[severity];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`${bg} ${text} ${sizeClasses} rounded-full font-medium`}>
      {label}
    </span>
  );
}

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`skeleton rounded ${className}`} aria-label="Loading..." />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <div className="flex space-x-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}
