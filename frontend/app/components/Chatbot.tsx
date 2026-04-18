"use client";

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Sparkles, Mail } from 'lucide-react';
import { ChatMessage, ScoredOpportunity, Profile } from '@/lib/types';
import { chatWithCopilot } from '@/lib/api';

interface Props {
  selectedOpp?: ScoredOpportunity | null;
  profile?: Profile | null;
  allOpportunities?: ScoredOpportunity[];
}

export function Chatbot({ selectedOpp, profile, allOpportunities = [] }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I can help you understand your opportunities. Ask me about any email — for example:\n\n\"Is the HEC scholarship legit?\"\n\"What docs do I need for DAAD?\"\n\"Compare my top two options\"\n\"Which one should I apply to first?\"" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: msg }]);
    setLoading(true);
    try {
      const res = await chatWithCopilot(msg, selectedOpp || null, profile || null, allOpportunities);
      setMessages(prev => [...prev, { role: "assistant", content: res }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't process that. Try again?" }]);
    }
    setLoading(false);
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        style={{ background: 'var(--accent)', color: '#fff', boxShadow: '0 4px 20px rgba(217,119,87,0.35)' }}>
        <MessageCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[420px] h-[540px] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5"
        style={{ background: 'var(--bg-dark)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <span className="font-medium text-sm text-white block leading-tight">Runway Copilot</span>
            <span className="text-[10px]" style={{ color: '#96938C' }}>
              {allOpportunities.length > 0 ? `${allOpportunities.length} emails loaded` : 'Ask me anything'}
            </span>
          </div>
        </div>
        <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
          style={{ color: '#96938C' }}>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick mentions */}
      {allOpportunities.length > 0 && messages.length <= 1 && (
        <div className="px-4 py-2.5 flex gap-2 overflow-x-auto" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
          {allOpportunities.slice(0, 4).map(o => (
            <button key={o.id}
              onClick={() => {
                const q = `Tell me about "${o.title}"`;
                setInput(q);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-colors"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
              <Mail className="w-3 h-3" />
              {o.title.length > 25 ? o.title.slice(0, 25) + '...' : o.title}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: 'var(--bg-primary)' }}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line"
              style={m.role === 'user' ? {
                background: 'var(--accent)',
                color: '#fff',
                borderBottomRightRadius: '6px',
              } : {
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderBottomLeftRadius: '6px',
              }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderBottomLeftRadius: '6px' }}>
              <div className="flex gap-1.5">
                {[0, 150, 300].map(d => (
                  <div key={d} className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--text-muted)', animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about any email or opportunity..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all"
            style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
          />
          <button onClick={send} disabled={!input.trim() || loading}
            className="px-3.5 py-2.5 rounded-xl transition-all disabled:opacity-30 hover:shadow-md active:scale-95"
            style={{ background: 'var(--accent)', color: '#fff' }}>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
