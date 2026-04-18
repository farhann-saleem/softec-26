"use client";

import { CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface Props {
  label: string;
  quote?: string | null;
  status: "verified" | "unverified" | "missing";
  onClick?: () => void;
}

export function EvidenceChip({ label, quote, status, onClick }: Props) {
  const styles = {
    verified: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
    unverified: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
    missing: "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  };

  const icons = {
    verified: <CheckCircle2 className="w-3 h-3" />,
    unverified: <AlertTriangle className="w-3 h-3" />,
    missing: <HelpCircle className="w-3 h-3" />,
  };

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-all ${styles[status]} ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      title={quote || undefined}
    >
      {icons[status]}
      {label}
    </button>
  );
}
