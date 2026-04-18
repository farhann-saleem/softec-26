"use client";

import { useState } from 'react';
import { RankResponse, ScoredOpportunity, Profile } from '@/lib/types';
import { OpportunityCard } from './OpportunityCard';
import { DetailView } from './DetailView';
import { Chatbot } from './Chatbot';
import { ArrowLeft, AlertTriangle, ShieldAlert, Info, Loader2 } from 'lucide-react';

interface Props {
  results: RankResponse | null;
  loading: boolean;
  error: string | null;
  profile: Profile | null;
  onBack: () => void;
}

export function ResultsView({ results, loading, error, profile, onBack }: Props) {
  const [selected, setSelected] = useState<ScoredOpportunity | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4" style={{ color: 'var(--accent)' }} />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center max-w-sm">
          <AlertTriangle className="w-10 h-10 mx-auto mb-4" style={{ color: 'var(--red)' }} />
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Something went wrong</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>{error}</p>
          <button onClick={onBack} className="px-6 py-2.5 text-white rounded-full text-sm font-medium"
            style={{ background: 'var(--text-primary)' }}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!results) return null;

  const feasible = results.ranked.filter(o => o.rail === 'feasible');
  const tight = results.ranked.filter(o => o.rail === 'tight');
  const actionable = [...feasible, ...tight];
  const allOpportunities = [...results.ranked, ...results.infeasible, ...results.suspicious, ...results.informational];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="sticky top-0 z-30" style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 rounded-xl transition-colors"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Your Opportunities</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {actionable.length} actionable &middot; {results.infeasible.length} expired &middot; {results.suspicious.length} flagged
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
          <div>
            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {[
                { label: "Apply Now", count: feasible.length, color: 'var(--green)', bg: 'var(--green-soft)' },
                { label: "Decide Fast", count: tight.length, color: 'var(--amber)', bg: 'var(--amber-soft)' },
                { label: "Expired", count: results.infeasible.length, color: 'var(--text-muted)', bg: 'var(--bg-hover)' },
                { label: "Suspicious", count: results.suspicious.length, color: 'var(--red)', bg: 'var(--red-soft)' },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: s.bg }}>
                  <div className="text-2xl font-semibold" style={{ color: s.color }}>{s.count}</div>
                  <div className="text-xs font-medium mt-0.5" style={{ color: s.color }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Actionable opportunities */}
            {actionable.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                  Opportunities you can apply to
                </h2>
                <div className="space-y-3">
                  {actionable.map((o, i) => (
                    <div key={o.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                      <OpportunityCard opp={o} onClick={() => setSelected(o)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suspicious */}
            {results.suspicious.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldAlert className="w-4 h-4" style={{ color: 'var(--red)' }} />
                  <h2 className="text-sm font-semibold" style={{ color: 'var(--red)' }}>
                    Likely scams — do not respond
                  </h2>
                </div>
                <div className="space-y-3">
                  {results.suspicious.map(o => (
                    <OpportunityCard key={o.id} opp={o} onClick={() => setSelected(o)} />
                  ))}
                </div>
              </div>
            )}

            {/* Expired */}
            {results.infeasible.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>
                  Expired — deadline already passed
                </h2>
                <div className="space-y-2">
                  {results.infeasible.map(o => (
                    <div key={o.id} className="flex items-center gap-4 px-5 py-3 rounded-xl opacity-50"
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                      onClick={() => setSelected(o)}>
                      <span className="text-sm flex-1 line-through" style={{ color: 'var(--text-secondary)' }}>{o.title}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.sender_org}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Informational */}
            {results.informational.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="w-4 h-4" style={{ color: 'var(--blue)' }} />
                  <h2 className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                    Not opportunities — just informational
                  </h2>
                </div>
                <div className="space-y-2">
                  {results.informational.map(o => (
                    <div key={o.id} className="flex items-center gap-4 px-5 py-3 rounded-xl opacity-60 cursor-pointer"
                      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
                      onClick={() => setSelected(o)}>
                      <span className="text-sm flex-1" style={{ color: 'var(--text-secondary)' }}>{o.title}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.sender_org}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="xl:sticky xl:top-[96px]">
            <Chatbot
              selectedOpp={selected}
              profile={profile}
              allOpportunities={allOpportunities}
            />
          </aside>
        </div>
      </div>

      {/* Detail View */}
      {selected && (
        <DetailView opp={selected} studentName={profile?.name || "Student"} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
