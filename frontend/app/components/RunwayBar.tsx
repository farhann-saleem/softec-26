"use client";

import { RunwayInfo } from '@/lib/types';

export function RunwayBar({ runway }: { runway: RunwayInfo }) {
  const days = runway.runway_days;
  if (days === null || days === undefined) {
    return <div className="text-xs text-gray-400 italic">No deadline found</div>;
  }

  const maxDays = 30;
  const clamped = Math.max(-10, Math.min(days, maxDays));
  const pct = ((clamped + 10) / (maxDays + 10)) * 100;

  const color = days < 0 ? 'bg-red-500' : days < 7 ? 'bg-amber-500' : 'bg-emerald-500';
  const label = days < 0
    ? `${Math.abs(days)}d overdue`
    : days === 0
    ? 'Start today!'
    : `${days}d runway`;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-500">Runway</span>
        <span className={`text-xs font-bold ${days < 0 ? 'text-red-600' : days < 7 ? 'text-amber-600' : 'text-emerald-600'}`}>
          {label}
        </span>
      </div>
      <div className="relative h-2.5 bg-gray-100 rounded-full overflow-hidden">
        {/* Zone backgrounds */}
        <div className="absolute inset-y-0 left-0 w-[25%] bg-red-100 rounded-l-full" />
        <div className="absolute inset-y-0 left-[25%] w-[17%] bg-amber-100" />
        <div className="absolute inset-y-0 left-[42%] right-0 bg-emerald-100 rounded-r-full" />

        {/* Progress fill */}
        <div
          className={`absolute inset-y-0 left-0 ${color} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${Math.max(4, pct)}%` }}
        />

        {/* Today marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-gray-900"
          style={{ left: `${pct}%` }}
        />
      </div>
      {runway.deadline && (
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-gray-400">
            {runway.start_by_date ? `Start by ${new Date(runway.start_by_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}
          </span>
          <span className="text-[10px] text-gray-400">
            Due {new Date(runway.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      )}
    </div>
  );
}
