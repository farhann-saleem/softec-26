"use client";

import { ScoreBreakdown as TScore } from '@/lib/types';

const FACTORS = [
  { key: 'feasibility', label: 'Feasibility', weight: '35%', color: 'bg-emerald-500', max: 35 },
  { key: 'fit', label: 'Profile Fit', weight: '25%', color: 'bg-blue-500', max: 25 },
  { key: 'value', label: 'Value', weight: '15%', color: 'bg-purple-500', max: 15 },
  { key: 'effort', label: 'Effort', weight: '10%', color: 'bg-amber-500', max: 10 },
  { key: 'trust', label: 'Trust', weight: '10%', color: 'bg-teal-500', max: 10 },
  { key: 'access', label: 'Access', weight: '5%', color: 'bg-rose-500', max: 5 },
] as const;

export function ScoreBreakdown({ score, compact = false }: { score: TScore; compact?: boolean }) {
  return (
    <div className={compact ? "space-y-1.5" : "space-y-3"}>
      <div className="flex items-center justify-between">
        <span className={`font-bold ${compact ? 'text-lg' : 'text-2xl'} text-gray-900`}>
          {Math.round(score.total)}
        </span>
        <span className="text-xs text-gray-400 uppercase tracking-wide">/ 100</span>
      </div>
      {FACTORS.map(({ key, label, weight, color, max }) => {
        const val = score[key as keyof TScore] as number;
        const pct = (val / max) * 100;
        return (
          <div key={key} className={compact ? "" : ""}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-xs text-gray-600">{label} <span className="text-gray-400">({weight})</span></span>
              <span className="text-xs font-semibold text-gray-700">{val.toFixed(1)}/{max}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
