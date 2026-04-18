"use client";

import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

export function TrustPill({ score, flags }: { score: number; flags: string[] }) {
  const isSuspicious = flags.length >= 3 || score < 30;
  const isTrusted = score >= 70 && flags.length === 0;

  if (isSuspicious) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 rounded-lg text-xs font-semibold border border-red-200">
        <ShieldAlert className="w-3.5 h-3.5" />
        Suspicious
      </div>
    );
  }

  if (isTrusted) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold border border-emerald-200">
        <ShieldCheck className="w-3.5 h-3.5" />
        Trusted
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 text-gray-600 rounded-lg text-xs font-semibold border border-gray-200">
      <Shield className="w-3.5 h-3.5" />
      Unverified
    </div>
  );
}
