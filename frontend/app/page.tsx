"use client";

import { useState, useEffect } from 'react';
import { InboxView } from './components/InboxView';
import { LandingView } from './components/LandingView';
import { ProfileForm } from './components/ProfileForm';
import { ResultsView } from './components/ResultsView';
import { AnalyzingView } from './components/AnalyzingView';
import { Profile, EmailRaw, RankResponse, ScoredOpportunity } from '@/lib/types';
import { fetchInbox, rankOneEmail } from '@/lib/api';

type View = "landing" | "inbox" | "profile" | "analyzing" | "results";

export default function Page() {
  const [view, setView] = useState<View>("landing");
  const [emails, setEmails] = useState<EmailRaw[]>([]);
  const [analysisQueue, setAnalysisQueue] = useState<EmailRaw[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [results, setResults] = useState<RankResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Progressive analysis state
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0);
  const [currentEmailSubject, setCurrentEmailSubject] = useState("");
  const [processedEmails, setProcessedEmails] = useState<{ subject: string; rail: string; status: "done" | "processing" | "pending" }[]>([]);

  // 1. Initial Data Fetch (Always hit the local .eml DB to see new extension clips)
  useEffect(() => {
    fetchInbox().then(setEmails).catch(() => { });
  }, []);

  // 2. Load Visual State from LocalStorage (Persistence across refresh)
  useEffect(() => {
    const saved = localStorage.getItem('runway_copilot_state_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.view && parsed.view !== 'analyzing') setView(parsed.view);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.results) setResults(parsed.results);
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  // 3. Save State to LocalStorage instantly whenever it changes
  useEffect(() => {
    if (view && view !== 'analyzing') {
      localStorage.setItem('runway_copilot_state_v1', JSON.stringify({ view, profile, results }));
    }
  }, [view, profile, results]);

  const handleGetStarted = () => {
    setView("inbox");
  };

  const handleEmailsUploaded = (newEmails: EmailRaw[]) => {
    setEmails((prev) => [...prev, ...newEmails]);
  };

  const handleProfileSubmit = async (p: Profile) => {
    setProfile(p);
    setError(null);
    setView("analyzing");

    // Initialize progress list
    const emailList = analysisQueue.map(e => ({
      subject: e.subject,
      rail: "",
      status: "pending" as const,
    }));
    setProcessedEmails(emailList);
    setCurrentEmailIndex(0);

    const ranked: ScoredOpportunity[] = [];
    const infeasible: ScoredOpportunity[] = [];
    const suspicious: ScoredOpportunity[] = [];
    const informational: ScoredOpportunity[] = [];

    for (let i = 0; i < analysisQueue.length; i++) {
      const email = analysisQueue[i];
      setCurrentEmailIndex(i);
      setCurrentEmailSubject(email.subject);

      // Mark current as processing
      setProcessedEmails(prev =>
        prev.map((item, idx) =>
          idx === i ? { ...item, status: "processing" } : item
        )
      );

      try {
        const result = await rankOneEmail(p, email);
        const opp = result.opportunity;
        const rail = result.rail;

        // Bucket it
        if (rail === "suspicious") suspicious.push(opp);
        else if (rail === "infeasible") infeasible.push(opp);
        else if (rail === "informational") informational.push(opp);
        else ranked.push(opp);

        // Mark done
        setProcessedEmails(prev =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: "done", rail } : item
          )
        );
      } catch {
        // Mark done with error but continue
        setProcessedEmails(prev =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: "done", rail: "error" } : item
          )
        );
      }
    }

    // Sort ranked by score
    ranked.sort((a, b) => {
      const scoreDiff = (b.score?.total ?? 0) - (a.score?.total ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.runway?.runway_days ?? 999) - (b.runway?.runway_days ?? 999);
    });

    setResults({
      ranked,
      infeasible,
      suspicious,
      informational,
      meta: {
        extraction_model: "deepseek-ai/DeepSeek-V3-0324",
        total_emails: analysisQueue.length,
        ranked_count: ranked.length,
        infeasible_count: infeasible.length,
        suspicious_count: suspicious.length,
        informational_count: informational.length,
      },
    });

    setView("results");
  };

  const handleRunAnalysis = (selectedQueue: EmailRaw[]) => {
    setAnalysisQueue(selectedQueue);
    setView("profile");
  };

  return (
    <main className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {view === "landing" && (
        <LandingView onGetStarted={handleGetStarted} />
      )}
      {view === "inbox" && (
        <InboxView
          emails={emails}
          onEmailsUploaded={handleEmailsUploaded}
          onRunAnalysis={handleRunAnalysis}
          onBack={() => setView("landing")}
        />
      )}
      {view === "profile" && (
        <ProfileForm
          onSubmit={handleProfileSubmit}
          onBack={() => setView("inbox")}
          loading={false}
        />
      )}
      {view === "analyzing" && (
        <AnalyzingView
          emails={processedEmails}
          currentIndex={currentEmailIndex}
          totalEmails={analysisQueue.length}
          currentSubject={currentEmailSubject}
        />
      )}
      {view === "results" && (
        <ResultsView
          results={results}
          loading={false}
          error={error}
          profile={profile}
          onBack={() => setView("inbox")}
        />
      )}
    </main>
  );
}
