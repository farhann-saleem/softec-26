"use client";

import { ScoredOpportunity } from '@/lib/types';
import { Clock, AlertTriangle, ShieldCheck, ShieldAlert, ChevronRight, Calendar } from 'lucide-react';

interface Props {
  opp: ScoredOpportunity;
  onClick: () => void;
}

function getScoreLabel(total: number): { text: string; color: string; bg: string } {
  if (total >= 70) return { text: "Strong match", color: "var(--green)", bg: "var(--green-soft)" };
  if (total >= 50) return { text: "Good match", color: "var(--amber)", bg: "var(--amber-soft)" };
  if (total >= 30) return { text: "Weak match", color: "var(--text-muted)", bg: "var(--bg-hover)" };
  return { text: "Poor match", color: "var(--text-muted)", bg: "var(--bg-hover)" };
}

function getRunwayLabel(days: number | null | undefined): { text: string; urgent: boolean } {
  if (days === null || days === undefined) return { text: "No deadline", urgent: false };
  if (days < 0) return { text: `${Math.abs(days)} days overdue`, urgent: true };
  if (days === 0) return { text: "Due today!", urgent: true };
  if (days <= 3) return { text: `${days} days left`, urgent: true };
  if (days <= 7) return { text: `${days} days left`, urgent: false };
  return { text: `${days} days left`, urgent: false };
}

export function OpportunityCard({ opp, onClick }: Props) {
  const isSuspicious = opp.rail === 'suspicious';
  const scoreInfo = getScoreLabel(opp.score?.total ?? 0);
  const runwayInfo = getRunwayLabel(opp.runway?.runway_days);

  const cardBorder = isSuspicious ? 'var(--red)' : 'var(--border)';
  const cardBg = isSuspicious ? 'var(--red-soft)' : 'var(--bg-surface)';

  return (
    <div onClick={onClick}
      className="group flex items-center gap-4 p-5 rounded-xl cursor-pointer transition-all duration-150"
      style={{ background: cardBg, border: `1px solid ${cardBorder}` }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}>

      {/* Score circle */}
      <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold"
        style={{ background: scoreInfo.bg, color: scoreInfo.color }}>
        {Math.round(opp.score?.total ?? 0)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-0.5">
          <h3 className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
            {opp.title}
          </h3>
        </div>
        <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>{opp.sender_org}</p>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Match quality */}
          <span className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ background: scoreInfo.bg, color: scoreInfo.color }}>
            {scoreInfo.text}
          </span>

          {/* Runway */}
          <span className="flex items-center gap-1 text-xs"
            style={{ color: runwayInfo.urgent ? 'var(--red)' : 'var(--text-muted)' }}>
            <Calendar className="w-3 h-3" />
            {runwayInfo.text}
          </span>

          {/* Trust */}
          {isSuspicious ? (
            <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--red)' }}>
              <ShieldAlert className="w-3 h-3" /> Scam detected
            </span>
          ) : opp.trust_score >= 70 ? (
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--green)' }}>
              <ShieldCheck className="w-3 h-3" /> Trusted
            </span>
          ) : null}

          {/* Effort */}
          {opp.effort_hours_estimate > 0 && (
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Clock className="w-3 h-3" /> ~{opp.effort_hours_estimate}h work
            </span>
          )}

          {/* Type */}
          {opp.opportunity_type && (
            <span className="text-[10px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--text-muted)' }}>
              {opp.opportunity_type}
            </span>
          )}
        </div>

        {/* Red flags */}
        {isSuspicious && opp.red_flags.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--red)' }} />
            {opp.red_flags.slice(0, 3).map((f, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(196,64,64,0.1)', color: 'var(--red)' }}>{f}</span>
            ))}
          </div>
        )}
      </div>

      {/* Arrow */}
      <ChevronRight className="w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ color: 'var(--text-muted)' }} />
    </div>
  );
}
