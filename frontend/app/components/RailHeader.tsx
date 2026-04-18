"use client";

const RAIL_CONFIG = {
  feasible: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  tight: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', dot: 'bg-amber-500' },
  infeasible: { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-600', dot: 'bg-gray-400' },
  suspicious: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', dot: 'bg-red-500' },
  informational: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', dot: 'bg-blue-500' },
};

export function RailHeader({ type, title, count }: { type: keyof typeof RAIL_CONFIG; title: string; count: number }) {
  const c = RAIL_CONFIG[type];
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${c.bg} ${c.border} border rounded-xl mb-3`}>
      <div className={`w-2.5 h-2.5 rounded-full ${c.dot} ${type === 'tight' ? 'animate-pulse' : ''}`} />
      <span className={`text-sm font-semibold ${c.text}`}>{title}</span>
      <span className={`text-xs font-medium ${c.text} opacity-60`}>({count})</span>
    </div>
  );
}
