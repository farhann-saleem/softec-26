"use client";

import { EmailRaw } from '@/lib/types';
import { Mail, ArrowRight, Sparkles } from 'lucide-react';

interface Props {
  emails: EmailRaw[];
  onRunCopilot: () => void;
}

export function InboxView({ emails, onRunCopilot }: Props) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Hero */}
      <div className="max-w-3xl mx-auto px-6 pt-20 pb-12 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-6"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Email Analysis
        </div>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-4" style={{ color: 'var(--text-primary)' }}>
          Find opportunities<br />hidden in your inbox
        </h1>
        <p className="text-lg max-w-lg mx-auto mb-10" style={{ color: 'var(--text-secondary)' }}>
          Runway Copilot reads your emails, extracts scholarships and opportunities,
          checks for scams, and tells you exactly what to do next.
        </p>
        <button
          onClick={onRunCopilot}
          className="group inline-flex items-center gap-3 px-8 py-4 text-white font-medium rounded-full transition-all duration-200 hover:shadow-lg active:scale-[0.98]"
          style={{ background: 'var(--accent)' }}
        >
          Analyze {emails.length} Emails
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Email list */}
      <div className="max-w-3xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Your inbox
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {emails.length} emails
          </span>
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
          {emails.length === 0 ? (
            <div className="p-16 text-center" style={{ color: 'var(--text-muted)' }}>
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium text-sm">Connecting to inbox...</p>
              <p className="text-xs mt-1">Make sure the backend is running on port 8000</p>
            </div>
          ) : (
            <div>
              {emails.map((email, i) => (
                <div key={email.id}
                  className="flex items-start gap-4 px-5 py-4 transition-colors"
                  style={{ borderBottom: i < emails.length - 1 ? '1px solid var(--border)' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: 'var(--accent)' }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {email.sender.split('<')[0].trim()}
                      </span>
                      <span className="text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                        {email.received_at ? new Date(email.received_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                      </span>
                    </div>
                    <p className="text-sm truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>{email.subject}</p>
                    <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{email.body.slice(0, 100)}...</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
