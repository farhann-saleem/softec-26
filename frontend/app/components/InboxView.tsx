"use client";

import { EmailRaw } from '@/lib/types';
import { Mail, ArrowRight, Shield, Clock, FileSearch, Brain, CheckCircle2, Zap, Globe } from 'lucide-react';
import { DragDropZone } from './DragDropZone';
import { useState } from 'react';

interface Props {
  emails: EmailRaw[];
  onRunCopilot: () => void;
}

export function InboxView({ emails: initialEmails, onRunCopilot }: Props) {
  const [emails, setEmails] = useState<EmailRaw[]>(initialEmails);

  const handleEmailsUploaded = (newEmails: EmailRaw[]) => {
    setEmails([...emails, ...newEmails]);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>Runway Copilot</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#features" className="text-sm hidden sm:block" style={{ color: 'var(--text-muted)' }}>Features</a>
          <a href="#how-it-works" className="text-sm hidden sm:block" style={{ color: 'var(--text-muted)' }}>How it works</a>
          <button onClick={onRunCopilot}
            className="px-5 py-2 text-white text-sm font-medium rounded-full transition-all hover:shadow-md active:scale-[0.97]"
            style={{ background: 'var(--accent)' }}>
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8 animate-fade-up"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent)', animationDelay: '0ms' }}>
          <Brain className="w-3.5 h-3.5" />
          Powered by DeepSeek V3 &middot; Built for Pakistani Students
        </div>

        <h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6 animate-fade-up"
          style={{ color: 'var(--text-primary)', animationDelay: '100ms' }}>
          Your inbox has<br />
          <span style={{ color: 'var(--accent)' }}>hidden opportunities.</span><br />
          We find them.
        </h1>

        <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up"
          style={{ color: 'var(--text-secondary)', animationDelay: '200ms' }}>
          Runway Copilot reads every email, extracts scholarships and internships,
          detects scams, calculates your deadline runway, and ranks what matters most
          — then explains it all in Urdu for your parents.
        </p>

        <div className="flex items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
          <button onClick={onRunCopilot}
            className="group inline-flex items-center gap-3 px-8 py-4 text-white font-medium rounded-full transition-all duration-200 hover:shadow-xl active:scale-[0.97]"
            style={{ background: 'var(--accent)' }}>
            Analyze {emails.length || "Your"} Emails
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <a href="#how-it-works" className="px-6 py-4 rounded-full text-sm font-medium transition-colors"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            See how it works
          </a>
        </div>

        {/* Trust bar */}
        <div className="flex items-center justify-center gap-6 mt-12 animate-fade-up" style={{ animationDelay: '400ms' }}>
          {[
            "Evidence-verified extraction",
            "Scam detection built in",
            "Urdu briefs for parents",
          ].map(t => (
            <span key={t} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <CheckCircle2 className="w-3 h-3" style={{ color: 'var(--green)' }} />
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section id="features" className="max-w-5xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Everything you need to never miss an opportunity
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Six AI-powered features that work together to protect your future.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: FileSearch, title: "Smart Extraction", desc: "DeepSeek V3 reads each email and pulls out deadlines, documents needed, eligibility criteria, stipend amounts, and application URLs.", color: 'var(--accent)' },
            { icon: Shield, title: "Scam Detection", desc: "Checks sender authentication, domain lookalikes, urgency language, and fee requests. Catches phishing emails before you fall for them.", color: 'var(--red)' },
            { icon: Clock, title: "Runway Engine", desc: "Calculates how many days you have, what documents to prepare first, and creates a step-by-step timeline so you never miss a deadline.", color: 'var(--amber)' },
            { icon: Brain, title: "AI Scoring", desc: "Scores each opportunity on feasibility, profile fit, value, effort, trust, and access — then explains why in plain language.", color: 'var(--green)' },
            { icon: Globe, title: "Urdu Brief for Abba", desc: "Generates a clear Urdu summary using Qwen 2.5-72B so your parents can understand the opportunity without you translating.", color: 'var(--blue)' },
            { icon: Mail, title: "Copilot Chat", desc: "Ask questions about any email — 'Is the HEC scholarship legit?', 'What documents do I need for DAAD?' — and get instant, contextual answers.", color: 'var(--accent)' },
          ].map((f, i) => (
            <div key={f.title}
              className="rounded-2xl p-6 transition-all duration-200 animate-fade-up"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                animationDelay: `${i * 80}ms`,
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = f.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${f.color}15` }}>
                <f.icon className="w-5 h-5" style={{ color: f.color }} />
              </div>
              <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20" style={{ background: 'var(--bg-dark)' }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl font-semibold mb-2 text-white">Three steps. Two minutes.</h2>
            <p className="text-sm" style={{ color: '#96938C' }}>From unread emails to a ranked action plan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: "01", title: "Connect your inbox", desc: "We scan the .eml files in your inbox folder. No passwords, no OAuth, no cloud — everything stays local." },
              { num: "02", title: "Fill your profile", desc: "Tell us your CGPA, degree, skills, and what documents you have. This takes 30 seconds (or use the demo profile)." },
              { num: "03", title: "Get ranked results", desc: "Each email is analyzed one-by-one with live progress. You get scored opportunities, scam alerts, and an AI chatbot to ask questions." },
            ].map((s, i) => (
              <div key={s.num} className="animate-fade-up" style={{ animationDelay: `${i * 120}ms` }}>
                <div className="text-3xl font-bold mb-4" style={{ color: 'var(--accent)' }}>{s.num}</div>
                <h3 className="font-semibold text-sm mb-2 text-white">{s.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: '#96938C' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Upload more emails
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Add .eml, .txt, or .md files to your analysis
          </p>
        </div>

        <DragDropZone onEmailsUploaded={handleEmailsUploaded} />
      </section>

      {/* Inbox preview */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Your inbox is ready</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{emails.length} emails waiting to be analyzed</p>
          </div>
          <button onClick={onRunCopilot}
            className="group flex items-center gap-2 px-5 py-2.5 text-white text-sm font-medium rounded-full transition-all hover:shadow-md active:scale-[0.97]"
            style={{ background: 'var(--accent)' }}>
            Start Analysis
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
          {emails.length === 0 ? (
            <div className="p-16 text-center" style={{ color: 'var(--text-muted)' }}>
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium text-sm">Connecting to inbox...</p>
              <p className="text-xs mt-1">Make sure the backend is running on port 8000</p>
            </div>
          ) : (
            <div>
              {emails.slice(0, 8).map((email, i) => (
                <div key={email.id}
                  className="flex items-start gap-4 px-5 py-3.5 transition-colors cursor-default"
                  style={{ borderBottom: i < Math.min(emails.length, 8) - 1 ? '1px solid var(--border)' : 'none' }}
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
                    <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{email.body.slice(0, 90)}...</p>
                  </div>
                </div>
              ))}
              {emails.length > 8 && (
                <div className="px-5 py-3 text-center text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
                  +{emails.length - 8} more emails
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
        <p>Built for SOFTEC 2026 &middot; FAST-NUCES &middot; Runway Copilot</p>
        <p className="mt-1">DeepSeek V3 + Qwen 2.5-72B + MiniLM &middot; Everything runs locally</p>
      </footer>
    </div>
  );
}
