"use client";

import { useState } from 'react';
import { ScoredOpportunity } from '@/lib/types';
import { AbbaBriefModal } from './AbbaBriefModal';
import { X, BookOpen, ExternalLink, Calendar, Clock, FileText, CheckCircle2, AlertTriangle, Shield } from 'lucide-react';

interface Props {
  opp: ScoredOpportunity;
  studentName: string;
  onClose: () => void;
}

const SCORE_LABELS = [
  { key: 'feasibility', label: 'Can you actually do this?', desc: 'Based on deadline, documents, and prep time', max: 35 },
  { key: 'fit', label: 'Does it match your profile?', desc: 'Skills, CGPA, degree, and preferences', max: 25 },
  { key: 'value', label: 'How valuable is it?', desc: 'Stipend, reputation, and career impact', max: 15 },
  { key: 'effort', label: 'Is the effort reasonable?', desc: 'Hours needed vs. your available time', max: 10 },
  { key: 'trust', label: 'Can you trust the sender?', desc: 'Sender verification and red flag analysis', max: 10 },
  { key: 'access', label: 'Do you have access?', desc: 'Financial need and first-gen priority', max: 5 },
] as const;

export function DetailView({ opp, studentName, onClose }: Props) {
  const [showAbba, setShowAbba] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  const deadlineDays = opp.runway?.runway_days;
  const hasDeadline = deadlineDays !== null && deadlineDays !== undefined;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl overflow-y-auto"
        style={{ background: 'var(--bg-primary)' }}>

        {/* Header */}
        <div className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between"
          style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="font-semibold text-lg truncate" style={{ color: 'var(--text-primary)' }}>{opp.title}</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>from {opp.sender_org}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick summary */}
          <div className="grid grid-cols-3 gap-3">
            <SummaryCard
              icon={<Calendar className="w-4 h-4" />}
              label="Deadline"
              value={opp.deadline.value || "Not found"}
              sub={hasDeadline ? (deadlineDays! < 0 ? `${Math.abs(deadlineDays!)}d overdue` : `${deadlineDays}d left`) : undefined}
              color={hasDeadline && deadlineDays! <= 3 ? 'var(--red)' : 'var(--text-primary)'}
            />
            <SummaryCard
              icon={<Clock className="w-4 h-4" />}
              label="Effort"
              value={opp.effort_hours_estimate > 0 ? `~${opp.effort_hours_estimate}h` : "Unknown"}
              sub="to complete application"
              color="var(--text-primary)"
            />
            <SummaryCard
              icon={<Shield className="w-4 h-4" />}
              label="Trust"
              value={opp.trust_score >= 70 ? "Trusted" : opp.trust_score >= 30 ? "Unverified" : "Suspicious"}
              sub={`${opp.red_flags.length} red flags`}
              color={opp.trust_score >= 70 ? 'var(--green)' : opp.trust_score >= 30 ? 'var(--amber)' : 'var(--red)'}
            />
          </div>

          {/* Red flags */}
          {opp.red_flags.length > 0 && (
            <div className="rounded-xl p-4" style={{ background: 'var(--red-soft)', border: '1px solid var(--red)' }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4" style={{ color: 'var(--red)' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--red)' }}>Red Flags</span>
              </div>
              <ul className="space-y-1">
                {opp.red_flags.map((f, i) => (
                  <li key={i} className="text-xs" style={{ color: 'var(--red)' }}>&bull; {f}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Required documents */}
          {opp.required_documents.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--text-muted)' }}>
                Documents needed
              </h3>
              <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                {opp.required_documents.map((d, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3"
                    style={{ borderBottom: i < opp.required_documents.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <FileText className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <span className="text-sm flex-1" style={{ color: 'var(--text-primary)' }}>
                      {d.doc_type}{d.count > 1 ? ` (x${d.count})` : ''}
                    </span>
                    <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--green)' }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Score breakdown - explained */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--text-muted)' }}>
              Why this score: {Math.round(opp.score?.total ?? 0)}/100
            </h3>
            <div className="rounded-xl p-4 space-y-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
              {SCORE_LABELS.map(({ key, label, desc, max }) => {
                const val = (opp.score as any)?.[key] as number ?? 0;
                const pct = (val / max) * 100;
                const color = pct >= 60 ? 'var(--green)' : pct >= 30 ? 'var(--amber)' : 'var(--red)';
                return (
                  <div key={key}>
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</span>
                      <span className="text-xs font-semibold" style={{ color }}>{val.toFixed(0)}/{max}</span>
                    </div>
                    <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline */}
          {opp.runway?.timeline_steps?.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--text-muted)' }}>
                What to do & when
              </h3>
              <div className="space-y-2">
                {opp.runway.timeline_steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl"
                    style={{
                      background: step.status === 'done' ? 'var(--green-soft)' : 'var(--bg-surface)',
                      border: `1px solid ${step.status === 'done' ? 'var(--green)' : 'var(--border)'}`,
                    }}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: step.status === 'done' ? 'var(--green)' : 'var(--border)' }} />
                    <span className="text-sm flex-1 font-medium" style={{ color: 'var(--text-primary)' }}>{step.step}</span>
                    {step.start_date && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(step.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Source email toggle */}
          <div>
            <button onClick={() => setShowEmail(!showEmail)}
              className="text-xs font-medium underline" style={{ color: 'var(--text-muted)' }}>
              {showEmail ? 'Hide' : 'Show'} original email
            </button>
            {showEmail && (
              <div className="mt-3 rounded-xl p-4 text-xs leading-relaxed whitespace-pre-wrap max-h-[40vh] overflow-y-auto font-mono"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                {opp.email_body}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-2">
            {opp.apply_url?.value && (
              <a href={opp.apply_url.value} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 text-white rounded-xl text-sm font-medium transition-colors w-full"
                style={{ background: 'var(--accent)' }}>
                <ExternalLink className="w-4 h-4" /> Open Application
              </a>
            )}
            <button onClick={() => setShowAbba(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-colors w-full"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
              <BookOpen className="w-4 h-4" />
              <span>اردو میں پڑھیں — Urdu Brief for Abba</span>
            </button>
          </div>
        </div>
      </div>

      {showAbba && <AbbaBriefModal opp={opp} studentName={studentName} onClose={() => setShowAbba(false)} />}
    </>
  );
}

function SummaryCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
      <div className="mb-2" style={{ color: 'var(--text-muted)' }}>{icon}</div>
      <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>{label}</div>
      <div className="text-sm font-semibold" style={{ color }}>{value}</div>
      {sub && <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}
