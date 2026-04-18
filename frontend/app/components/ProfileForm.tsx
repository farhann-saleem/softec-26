"use client";

import { useState } from 'react';
import { Profile } from '@/lib/types';
import { DEMO_PROFILE } from '@/lib/mockData';
import { ArrowLeft, Zap, ArrowRight } from 'lucide-react';

interface Props {
  onSubmit: (profile: Profile) => void;
  onBack: () => void;
  loading: boolean;
}

const SKILLS = ["Python", "Machine Learning", "Web Dev", "English writing", "Data Science", "Java", "C++", "Research", "UI/UX"];
const OPP_TYPES = ["scholarship", "internship", "fellowship", "competition", "admission"];
const LOCATIONS = ["Pakistan", "Germany", "UK", "USA", "Canada", "Australia", "Turkey"];
const DOCS = [
  { key: "transcript_scan", label: "Transcript" },
  { key: "passport_copy", label: "Passport" },
  { key: "LOR_Dr_Khan", label: "LOR #1" },
  { key: "LOR_Dr_Asim", label: "LOR #2" },
  { key: "LOR_Dr_Tariq", label: "LOR #3" },
  { key: "SOP_generic", label: "SOP" },
  { key: "GRE_score", label: "GRE" },
];

export function ProfileForm({ onSubmit, onBack, loading }: Props) {
  const [f, setF] = useState<Profile>({
    name: "", university: "", degree: "", semester: 1, cgpa: 0,
    skills: [], opportunity_type_preference: [], financial_need: false,
    first_generation: false, location_preference: [], available_hours_this_week: 8,
    existing_documents: {}, past_experience: "",
  });

  const set = (k: keyof Profile, v: any) => setF(p => ({ ...p, [k]: v }));
  const tog = (arr: string[], item: string) => arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-10">
          <button onClick={onBack} className="flex items-center gap-2 text-sm transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button onClick={() => setF(DEMO_PROFILE as Profile)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors"
            style={{ background: 'var(--amber-soft)', color: 'var(--amber)', border: '1px solid var(--amber)' }}>
            <Zap className="w-3.5 h-3.5" /> Fill Demo
          </button>
        </div>

        <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Tell us about yourself</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>We'll match and rank opportunities based on your profile.</p>

        <div className="space-y-8">
          {/* Academic */}
          <Section title="Academic Info">
            <div className="grid grid-cols-2 gap-4">
              <Inp label="Name" value={f.name} onChange={v => set('name', v)} ph="Hamza Ahmed" />
              <Inp label="University" value={f.university} onChange={v => set('university', v)} ph="FAST-NUCES Lahore" />
              <Inp label="Degree" value={f.degree} onChange={v => set('degree', v)} ph="BS Computer Science" />
              <div className="grid grid-cols-2 gap-3">
                <Inp label="Semester" type="number" value={f.semester} onChange={v => set('semester', +v || 0)} />
                <Inp label="CGPA" type="number" value={f.cgpa} onChange={v => set('cgpa', +v || 0)} />
              </div>
            </div>
            <Inp label="Experience" value={f.past_experience} onChange={v => set('past_experience', v)} ph="Brief description of projects, research, etc." />
          </Section>

          {/* Skills & Preferences */}
          <Section title="What are you looking for?">
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-secondary)' }}>Skills</label>
            <div className="flex flex-wrap gap-2 mb-5">
              {SKILLS.map(s => <Chip key={s} label={s} on={f.skills.includes(s)} click={() => set('skills', tog(f.skills, s))} />)}
            </div>
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-secondary)' }}>Opportunity types</label>
            <div className="flex flex-wrap gap-2 mb-5">
              {OPP_TYPES.map(t => <Chip key={t} label={t} on={f.opportunity_type_preference.includes(t)} click={() => set('opportunity_type_preference', tog(f.opportunity_type_preference, t))} />)}
            </div>
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-secondary)' }}>Preferred locations</label>
            <div className="flex flex-wrap gap-2 mb-5">
              {LOCATIONS.map(l => <Chip key={l} label={l} on={f.location_preference.includes(l)} click={() => set('location_preference', tog(f.location_preference, l))} />)}
            </div>
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-secondary)' }}>
              Hours available this week: <span className="font-semibold" style={{ color: 'var(--accent)' }}>{f.available_hours_this_week}h</span>
            </label>
            <input type="range" min={0} max={40} value={f.available_hours_this_week}
              onChange={e => set('available_hours_this_week', +e.target.value)}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ background: 'var(--border)', accentColor: 'var(--accent)' }} />
          </Section>

          {/* Documents */}
          <Section title="Documents you have ready">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {DOCS.map(d => (
                <label key={d.key}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all text-sm"
                  style={{
                    background: f.existing_documents[d.key] ? 'var(--green-soft)' : 'var(--bg-primary)',
                    border: f.existing_documents[d.key] ? '1.5px solid var(--green)' : '1.5px solid var(--border)',
                    color: f.existing_documents[d.key] ? 'var(--green)' : 'var(--text-secondary)',
                  }}>
                  <input type="checkbox" checked={f.existing_documents[d.key] || false}
                    onChange={e => set('existing_documents', { ...f.existing_documents, [d.key]: e.target.checked })} className="sr-only" />
                  <div className="w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] font-bold"
                    style={{
                      background: f.existing_documents[d.key] ? 'var(--green)' : 'transparent',
                      border: f.existing_documents[d.key] ? 'none' : '1.5px solid var(--border)',
                      color: '#fff',
                    }}>
                    {f.existing_documents[d.key] && '✓'}
                  </div>
                  <span className="font-medium">{d.label}</span>
                </label>
              ))}
            </div>
          </Section>

          {/* Circumstances */}
          <Section title="Circumstances">
            <div className="grid grid-cols-2 gap-3">
              <Tog label="Financial need" desc="I need financial support" on={f.financial_need} change={v => set('financial_need', v)} />
              <Tog label="First generation" desc="First in family at university" on={f.first_generation} change={v => set('first_generation', v)} />
            </div>
          </Section>
        </div>

        <div className="mt-10 flex justify-end">
          <button onClick={() => onSubmit(f)} disabled={loading || !f.name}
            className="group inline-flex items-center gap-3 px-7 py-3.5 text-white font-medium rounded-full transition-all hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: 'var(--accent)' }}>
            Analyze My Inbox
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
      <h3 className="font-semibold text-sm mb-5" style={{ color: 'var(--text-primary)' }}>{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Inp({ label, value, onChange, ph, type = "text" }: { label: string; value: any; onChange: (v: string) => void; ph?: string; type?: string }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={ph}
        className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all placeholder:opacity-40"
        style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'} />
    </div>
  );
}

function Chip({ label, on, click }: { label: string; on: boolean; click: () => void }) {
  return (
    <button onClick={click} className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
      style={{
        background: on ? 'var(--accent-soft)' : 'var(--bg-primary)',
        color: on ? 'var(--accent)' : 'var(--text-muted)',
        border: on ? '1.5px solid var(--accent)' : '1.5px solid var(--border)',
      }}>
      {label}
    </button>
  );
}

function Tog({ label, desc, on, change }: { label: string; desc: string; on: boolean; change: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all"
      style={{
        background: on ? 'var(--accent-soft)' : 'var(--bg-primary)',
        border: on ? '1.5px solid var(--accent)' : '1.5px solid var(--border)',
      }}>
      <div className="mt-0.5 w-9 h-5 rounded-full relative transition-colors"
        style={{ background: on ? 'var(--accent)' : 'var(--border)' }}>
        <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform"
          style={{ transform: on ? 'translateX(18px)' : 'translateX(2px)' }} />
      </div>
      <div>
        <span className="text-sm font-medium block" style={{ color: 'var(--text-primary)' }}>{label}</span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</span>
      </div>
      <input type="checkbox" checked={on} onChange={e => change(e.target.checked)} className="sr-only" />
    </label>
  );
}
