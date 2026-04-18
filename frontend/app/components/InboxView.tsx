"use client";

import { EmailRaw } from "@/lib/types";
import { ArrowLeft, ArrowRight, FolderOpen, Mail, Upload, Zap } from "lucide-react";
import { DragDropZone } from "./DragDropZone";

interface Props {
  emails: EmailRaw[];
  onEmailsUploaded: (emails: EmailRaw[]) => void;
  onRunAnalysis: () => void;
  onBack?: () => void;
}

export function InboxView({ emails, onEmailsUploaded, onRunAnalysis, onBack }: Props) {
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
          <div>
            <span className="font-semibold text-base block" style={{ color: "var(--text-primary)" }}>
              Runway Copilot
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Data Manager
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-full transition-colors"
              style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
            >
              <ArrowLeft className="w-4 h-4" />
              Overview
            </button>
          )}

          <button
            onClick={onRunAnalysis}
            disabled={emails.length === 0}
            className="px-5 py-2 text-white text-sm font-medium rounded-full transition-all hover:shadow-md active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "var(--accent)" }}
          >
            Run Analysis
          </button>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-6 pt-12 pb-10">
        <div className="max-w-2xl mb-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-6"
            style={{
              background: "var(--accent-soft)",
              color: "var(--accent)",
              border: "1px solid var(--accent)",
            }}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Manage scanned emails before profile setup
          </div>

          <h1
            className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Review what is already scanned.
            <br />
            Add what is still missing.
          </h1>

          <p className="text-base md:text-lg leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            This page is only for inbox preparation. Confirm the emails already loaded from the backend,
            upload any extra files you want analyzed, then move into profile setup.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          <section
            className="rounded-[28px] overflow-hidden"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <div className="px-6 py-5 flex items-center justify-between border-b" style={{ borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  Scanned Emails
                </h2>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  {emails.length} email{emails.length !== 1 ? "s" : ""} currently ready for analysis
                </p>
              </div>

              <div
                className="px-3 py-1.5 rounded-full text-xs font-medium"
                style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
              >
                Inbox synced
              </div>
            </div>

            <div className="max-h-[540px] overflow-y-auto">
              {emails.length === 0 ? (
                <div className="p-16 text-center" style={{ color: "var(--text-muted)" }}>
                  <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium text-sm">No scanned emails loaded yet</p>
                  <p className="text-xs mt-1">Make sure the backend is running or upload files below.</p>
                </div>
              ) : (
                <div>
                  {emails.map((email, index) => (
                    <div
                      key={email.id}
                      className="flex items-start gap-4 px-6 py-4 transition-colors cursor-default"
                      style={{ borderBottom: index < emails.length - 1 ? "1px solid var(--border)" : "none" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "var(--bg-hover)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div className="w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0" style={{ background: "var(--accent)" }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                            {email.sender.split("<")[0].trim() || email.sender}
                          </span>
                          <span className="text-xs flex-shrink-0" style={{ color: "var(--text-muted)" }}>
                            {email.received_at
                              ? new Date(email.received_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                              : ""}
                          </span>
                        </div>
                        <p className="text-sm truncate mt-0.5" style={{ color: "var(--text-primary)" }}>
                          {email.subject}
                        </p>
                        <p className="text-xs truncate mt-1" style={{ color: "var(--text-muted)" }}>
                          {email.body.slice(0, 110)}
                          {email.body.length > 110 ? "..." : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div
              className="rounded-[28px] p-6"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ background: "var(--accent-soft)" }}
                >
                  <Upload className="w-5 h-5" style={{ color: "var(--accent)" }} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                    Upload Unscanned Files
                  </h2>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    Add more `.eml`, `.txt`, or `.md` files before you run the pipeline.
                  </p>
                </div>
              </div>

              <DragDropZone onEmailsUploaded={onEmailsUploaded} />
            </div>

            <div
              className="rounded-[28px] p-6"
              style={{ background: "var(--bg-dark)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <p className="text-xs uppercase tracking-[0.2em] mb-3" style={{ color: "#96938C" }}>
                Ready Check
              </p>
              <h2 className="text-2xl font-semibold mb-3 text-white">
                Run analysis when your inbox set looks complete.
              </h2>
              <p className="text-sm leading-relaxed mb-6" style={{ color: "#C6C2BA" }}>
                The next screen collects the student profile, then the backend processes each email one by one.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <p className="text-xs mb-1" style={{ color: "#96938C" }}>
                    Scanned now
                  </p>
                  <p className="text-2xl font-semibold text-white">{emails.length}</p>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <p className="text-xs mb-1" style={{ color: "#96938C" }}>
                    Status
                  </p>
                  <p className="text-sm font-medium text-white">
                    {emails.length > 0 ? "Ready for profile setup" : "Waiting for email files"}
                  </p>
                </div>
              </div>

              <button
                onClick={onRunAnalysis}
                disabled={emails.length === 0}
                className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-white text-sm font-medium rounded-full transition-all hover:shadow-md active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "var(--accent)" }}
              >
                Run Analysis
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </section>
        </div>
      </section>

      <footer className="py-8 text-center text-xs" style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
        <p>Built for SOFTEC 2026 · FAST-NUCES · Runway Copilot</p>
        <p className="mt-1">DeepSeek V3 + Qwen 2.5-72B + MiniLM · Everything runs locally</p>
      </footer>
    </div>
  );
}
