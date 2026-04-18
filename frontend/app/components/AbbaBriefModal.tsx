"use client";

import { useState } from 'react';
import { getAbbaBrief } from '@/lib/api';
import { ScoredOpportunity } from '@/lib/types';
import { X, BookOpen, Loader2 } from 'lucide-react';

interface Props {
  opp: ScoredOpportunity;
  studentName: string;
  onClose: () => void;
}

export function AbbaBriefModal({ opp, studentName, onClose }: Props) {
  const [urdu, setUrdu] = useState("");
  const [english, setEnglish] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await getAbbaBrief(opp.id, opp, studentName);
      setUrdu(res.urdu_text);
      setEnglish(res.english_backtranslation);
      setLoaded(true);
    } catch {
      setUrdu("معذرت، ابھی یہ سروس دستیاب نہیں ہے۔");
      setEnglish("Sorry, this service is currently unavailable.");
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div className="max-w-lg w-full rounded-2xl overflow-hidden"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between"
          style={{ background: 'var(--accent-soft)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span className="font-semibold text-sm" style={{ color: 'var(--accent)' }}>
              ابا کے لیے خلاصہ — Brief for Abba
            </span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ color: 'var(--text-muted)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {!loaded && !loading && (
            <div className="text-center py-8">
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                Generate an Urdu summary of this opportunity to share with your parents.
              </p>
              <button onClick={generate}
                className="px-6 py-3 text-white font-medium rounded-full text-sm transition-all active:scale-[0.98]"
                style={{ background: 'var(--accent)' }}>
                Generate Urdu Brief
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: 'var(--accent)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Writing in Urdu with Qwen 2.5-72B...</p>
            </div>
          )}

          {loaded && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide block mb-2" style={{ color: 'var(--text-muted)' }}>
                  اردو
                </label>
                <div className="urdu-text text-lg p-4 rounded-xl leading-relaxed"
                  style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                  {urdu}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide block mb-2" style={{ color: 'var(--text-muted)' }}>
                  English verification
                </label>
                <div className="text-sm p-4 rounded-xl leading-relaxed"
                  style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  {english}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
