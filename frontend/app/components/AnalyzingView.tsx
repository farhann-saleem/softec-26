"use client";

import { CheckCircle2, Loader2, Circle, Mail } from 'lucide-react';

interface EmailProgress {
  subject: string;
  rail: string;
  status: "done" | "processing" | "pending";
}

interface Props {
  emails: EmailProgress[];
  currentIndex: number;
  totalEmails: number;
  currentSubject: string;
}

const railLabel: Record<string, { label: string; color: string }> = {
  feasible: { label: "Feasible", color: "var(--green)" },
  tight: { label: "Tight", color: "var(--amber)" },
  infeasible: { label: "Missed", color: "var(--text-muted)" },
  suspicious: { label: "Scam", color: "var(--red)" },
  informational: { label: "Info", color: "var(--blue)" },
  error: { label: "Error", color: "var(--red)" },
};

export function AnalyzingView({ emails, currentIndex, totalEmails, currentSubject }: Props) {
  const doneCount = emails.filter(e => e.status === "done").length;
  const progressPct = totalEmails > 0 ? (doneCount / totalEmails) * 100 : 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'var(--accent-soft)' }}>
            <Mail className="w-7 h-7" style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="text-xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Reading your emails
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Analyzing {Math.min(currentIndex + 1, totalEmails)} of {totalEmails}
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
            <span>{doneCount} done</span>
            <span>{Math.round(progressPct)}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%`, background: 'var(--accent)' }} />
          </div>
        </div>

        {/* Current email */}
        {currentIndex < totalEmails && (
          <div className="rounded-xl p-4 mb-4 animate-pulse"
            style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent)' }}>
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" style={{ color: 'var(--accent)' }} />
              <p className="text-sm font-medium truncate" style={{ color: 'var(--accent)' }}>
                {currentSubject}
              </p>
            </div>
            <p className="text-xs mt-2 ml-7" style={{ color: 'var(--text-muted)' }}>
              Extracting details, checking trust, computing runway...
            </p>
          </div>
        )}

        {/* Email list */}
        <div className="rounded-xl overflow-hidden max-h-[340px] overflow-y-auto"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
          {emails.map((email, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3"
              style={{ borderBottom: i < emails.length - 1 ? '1px solid var(--border)' : 'none' }}>
              {email.status === "done" ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--green)' }} />
              ) : email.status === "processing" ? (
                <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" style={{ color: 'var(--accent)' }} />
              ) : (
                <Circle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--border)' }} />
              )}
              <span className="text-sm truncate flex-1" style={{
                color: email.status === "done" ? 'var(--text-secondary)' :
                  email.status === "processing" ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: email.status === "processing" ? 500 : 400,
              }}>
                {email.subject}
              </span>
              {email.status === "done" && email.rail && railLabel[email.rail] && (
                <span className="text-xs font-medium flex-shrink-0" style={{ color: railLabel[email.rail].color }}>
                  {railLabel[email.rail].label}
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          Each email is analyzed by DeepSeek V3 for opportunities, deadlines & trust signals
        </p>
      </div>
    </div>
  );
}
