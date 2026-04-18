"use client";

import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  FileSearch,
  Globe,
  Mail,
  Shield,
  Zap,
} from "lucide-react";

interface Props {
  onGetStarted: () => void;
}

const FEATURES = [
  {
    icon: FileSearch,
    title: "Smart Extraction",
    desc: "DeepSeek V3 reads each email and pulls out deadlines, documents needed, eligibility criteria, stipend amounts, and application URLs.",
    color: "var(--accent)",
  },
  {
    icon: Shield,
    title: "Scam Detection",
    desc: "Checks sender authentication, domain lookalikes, urgency language, and fee requests. Catches phishing emails before you fall for them.",
    color: "var(--red)",
  },
  {
    icon: Clock,
    title: "Runway Engine",
    desc: "Calculates how many days you have, what documents to prepare first, and creates a step-by-step timeline so you never miss a deadline.",
    color: "var(--amber)",
  },
  {
    icon: Brain,
    title: "AI Scoring",
    desc: "Scores each opportunity on feasibility, profile fit, value, effort, trust, and access, then explains why in plain language.",
    color: "var(--green)",
  },
  {
    icon: Globe,
    title: "Urdu Brief for Abba",
    desc: "Generates a clear Urdu summary so your parents can understand the opportunity without you translating.",
    color: "var(--blue)",
  },
  {
    icon: Mail,
    title: "Copilot Chat",
    desc: "Ask questions about any email and get instant, contextual answers grounded in the analyzed opportunities.",
    color: "var(--accent)",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Review your inbox",
    desc: "Start from your scanned opportunity emails and keep everything local. No passwords, no OAuth, no sync headaches.",
  },
  {
    num: "02",
    title: "Set up your profile",
    desc: "Tell Runway Copilot your degree, CGPA, skills, and what documents you already have ready.",
  },
  {
    num: "03",
    title: "Act on ranked results",
    desc: "See feasible opportunities first, get scam alerts, and understand what to prepare before the real deadline pressure hits.",
  },
];

export function LandingView({ onGetStarted }: Props) {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-base" style={{ color: "var(--text-primary)" }}>
            Runway Copilot
          </span>
        </div>

        <button
          onClick={onGetStarted}
          className="px-5 py-2 text-white text-sm font-medium rounded-full transition-all hover:shadow-md active:scale-[0.97]"
          style={{ background: "var(--accent)" }}
        >
          Get Started
        </button>
      </nav>

      <section className="max-w-4xl mx-auto px-6 pt-16 pb-20 text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8 animate-fade-up"
          style={{
            background: "var(--accent-soft)",
            color: "var(--accent)",
            border: "1px solid var(--accent)",
            animationDelay: "0ms",
          }}
        >
          <Brain className="w-3.5 h-3.5" />
          Powered by DeepSeek V3 and Qwen 2.5. Built for Pakistani Students.
        </div>

        <h1
          className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6 animate-fade-up"
          style={{ color: "var(--text-primary)", animationDelay: "100ms" }}
        >
          Your inbox has
          <br />
          <span style={{ color: "var(--accent)" }}>hidden opportunities.</span>
          <br />
          We find them.
        </h1>

        <p
          className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up"
          style={{ color: "var(--text-secondary)", animationDelay: "200ms" }}
        >
          Runway Copilot reads opportunity emails, extracts hard evidence, detects scams,
          calculates preparation runway, and ranks what matters most before you spend time
          applying.
        </p>

        <div
          className="flex items-center justify-center animate-fade-up"
          style={{ animationDelay: "300ms" }}
        >
          <button
            onClick={onGetStarted}
            className="group inline-flex items-center gap-3 px-8 py-4 text-white font-medium rounded-full transition-all duration-200 hover:shadow-xl active:scale-[0.97]"
            style={{ background: "var(--accent)" }}
          >
            Get Started
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div
          className="flex items-center justify-center gap-6 mt-12 flex-wrap animate-fade-up"
          style={{ animationDelay: "400ms" }}
        >
          {[
            "Evidence-verified extraction",
            "Scam detection built in",
            "Urdu briefs for parents",
          ].map((item) => (
            <span
              key={item}
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              <CheckCircle2 className="w-3 h-3" style={{ color: "var(--green)" }} />
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
            Everything you need to never miss an opportunity
          </h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            The product stays narrow, but the signal is strong.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className="rounded-2xl p-6 transition-all duration-200 animate-fade-up"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                animationDelay: `${index * 80}ms`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = feature.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${feature.color}15` }}
              >
                <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
              </div>
              <h3 className="font-semibold text-sm mb-2" style={{ color: "var(--text-primary)" }}>
                {feature.title}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20" style={{ background: "var(--bg-dark)" }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl font-semibold mb-2 text-white">Three steps. Two minutes.</h2>
            <p className="text-sm" style={{ color: "#96938C" }}>
              From inbox clutter to a ranked action plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, index) => (
              <div key={step.num} className="animate-fade-up" style={{ animationDelay: `${index * 120}ms` }}>
                <div className="text-3xl font-bold mb-4" style={{ color: "var(--accent)" }}>
                  {step.num}
                </div>
                <h3 className="font-semibold text-sm mb-2 text-white">{step.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "#96938C" }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
