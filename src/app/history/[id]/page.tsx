"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Loader2, 
  BookOpen, 
  CheckCircle2, 
  MessageSquare,
  AlertTriangle,
  FileText,
  HelpCircle,
  Play
} from "lucide-react";
import { useSpeech } from "@/hooks/useSpeech";

interface Question {
  id: string;
  questionText: string;
  questionTextIn?: string;
  sampleAnswer: string;
  sampleAnswerIn?: string;
  keywords: string;
}

interface Answer {
  id: string;
  questionId: string;
  question: Question;
  userTranscript: string;
  grammarScore: number;
  vocabularyScore: number;
  fluencyScore: number;
  relevanceScore: number;
  confidenceScore: number;
  feedback: string;
  suggestedAnswer: string;
  overallScore: number;
  mistakes: string[];
}

interface Session {
  id: string;
  trainingProgramId: string;
  trainingProgram?: {
    id: string;
    name: string;
  };
  overallScore: number;
  createdAt: string;
  answers: Answer[];
}

export default function SessionReport({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState(0);

  const { speak, isSpeaking } = useSpeech();

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch(`/api/sessions/${id}`);
        if (res.ok) {
          const data = await res.json();
          setSession(data);
        }
      } catch (e) {
        console.error("Error loading session report:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadSession();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse">Decompressing feedback summaries, preparing report card...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
        <h2 className="font-display text-2xl font-bold text-white">Report Not Found</h2>
        <p className="text-sm text-muted-foreground">
          The requested interview session record could not be found.
        </p>
        <Link
          href="/history"
          className="inline-block px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-semibold text-white hover:bg-slate-850"
        >
          Back to History
        </Link>
      </div>
    );
  }

  const selectedAnswer = session.answers[selectedAnswerIdx];

  const getRank = (score: number) => {
    if (score >= 85) return { title: "Cabin Chief", desc: "Ready for sea! Excellent grammar and keyword coverage.", color: "text-accent" };
    if (score >= 75) return { title: "First Mate", desc: "Passed, but has minor areas of improvement in speech flow.", color: "text-primary" };
    return { title: "Cadet", desc: "Needs practice on key terms and grammar rules.", color: "text-warning" };
  };

  const rank = getRank(session.overallScore);

  const handleSpeakSuggested = () => {
    if (selectedAnswer) {
      speak(selectedAnswer.suggestedAnswer);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8 page-fade-in">
      
      {/* BACK NAVIGATION */}
      <div>
        <Link 
          href="/history" 
          className="inline-flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-primary font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to History</span>
        </Link>
      </div>

      {/* OVERVIEW SCORE PANEL */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border flex flex-col lg:flex-row gap-8 items-center justify-between bg-gradient-to-r from-slate-900/40 via-slate-900/10 to-transparent">
        
        {/* Score Ring Gauge */}
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="relative flex items-center justify-center">
            {/* SVG circle meter */}
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                strokeWidth="10"
                stroke="rgba(30, 41, 59, 0.5)"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                strokeWidth="10"
                stroke={session.overallScore >= 80 ? "#10B981" : "#F59E0B"}
                fill="transparent"
                strokeDasharray={351.8}
                strokeDashoffset={351.8 - (351.8 * session.overallScore) / 100}
                className="transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-display font-extrabold text-white">{session.overallScore}%</span>
              <span className="block text-[9px] uppercase tracking-widest text-muted-foreground leading-none mt-1">Score</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              {session.trainingProgram?.name || "Mock"}
            </span>
            <h1 className="font-display text-2xl font-bold text-white">
              Evaluation Report
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
              Grade: <span className={`font-bold ${rank.color}`}>{rank.title}</span> &bull; {rank.desc}
            </p>
          </div>
        </div>

        {/* Aggregate Category Breakdown */}
        <div className="w-full lg:w-96 space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-8">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Skill Breakdown</h4>
          {[
            { label: "Grammar", score: Math.round(session.answers.reduce((acc, a) => acc + a.grammarScore, 0) / session.answers.length), color: "bg-amber-500" },
            { label: "Vocabulary", score: Math.round(session.answers.reduce((acc, a) => acc + a.vocabularyScore, 0) / session.answers.length), color: "bg-cyan-500" },
            { label: "Fluency", score: Math.round(session.answers.reduce((acc, a) => acc + a.fluencyScore, 0) / session.answers.length), color: "bg-blue-500" },
            { label: "Relevance", score: Math.round(session.answers.reduce((acc, a) => acc + a.relevanceScore, 0) / session.answers.length), color: "bg-emerald-500" },
            { label: "Confidence", score: Math.round(session.answers.reduce((acc, a) => acc + a.confidenceScore, 0) / session.answers.length), color: "bg-purple-500" }
          ].map((skill) => (
            <div key={skill.label} className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium">
                <span className="text-slate-350">{skill.label}</span>
                <span className="text-white font-bold">{skill.score}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                <div 
                  className={`h-full rounded-full ${skill.color}`}
                  style={{ width: `${skill.score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* QUESTION NAVIGATOR TABS */}
      <div className="flex space-x-1.5 sm:space-x-2.5 overflow-x-auto pb-1 border-b border-[rgba(38,79,130,0.15)]">
        {session.answers.map((ans, idx) => (
          <button
            key={ans.id}
            onClick={() => setSelectedAnswerIdx(idx)}
            className={`px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 shrink-0 border flex items-center space-x-2 ${
              selectedAnswerIdx === idx
                ? "bg-slate-900 text-primary border-primary/30"
                : "text-muted-foreground bg-transparent border-transparent hover:text-white"
            }`}
          >
            <span>Q{idx + 1}</span>
            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
              ans.overallScore >= 80 
                ? "bg-success/15 text-success" 
                : "bg-warning/15 text-warning"
            }`}>
              {ans.overallScore}%
            </span>
          </button>
        ))}
      </div>

      {/* EXPANDED FEEDBACK VIEW */}
      {selectedAnswer && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start page-fade-in">
          
          {/* Left panel: Scores & mistakes */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel p-5 rounded-xl border space-y-5">
              <h3 className="font-display font-bold text-white text-base">Question Scorecard</h3>
              
              <div className="space-y-4">
                {[
                  { label: "Grammar", val: selectedAnswer.grammarScore, color: "border-amber-500/20 bg-amber-500/5 text-amber-400" },
                  { label: "Vocabulary", val: selectedAnswer.vocabularyScore, color: "border-cyan-500/20 bg-cyan-500/5 text-cyan-400" },
                  { label: "Fluency", val: selectedAnswer.fluencyScore, color: "border-blue-500/20 bg-blue-500/5 text-blue-400" },
                  { label: "Relevance", val: selectedAnswer.relevanceScore, color: "border-emerald-500/20 bg-emerald-500/5 text-emerald-400" },
                  { label: "Confidence", val: selectedAnswer.confidenceScore, color: "border-purple-500/20 bg-purple-500/5 text-purple-400" }
                ].map((s) => (
                  <div 
                    key={s.label}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold ${s.color}`}
                  >
                    <span>{s.label}</span>
                    <span className="text-white text-sm font-extrabold">{s.val}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tracked Errors */}
            <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-4 bg-slate-900/10">
              <h3 className="font-display font-bold text-white text-sm flex items-center space-x-1.5">
                <AlertTriangle className="h-4.5 w-4.5 text-warning" />
                <span>Identified Errors</span>
              </h3>
              
              {selectedAnswer.mistakes && selectedAnswer.mistakes.length > 0 ? (
                <div className="space-y-2">
                  {selectedAnswer.mistakes.map((mistake, idx) => (
                    <div 
                      key={idx}
                      className="p-3 rounded-lg bg-slate-950/70 border border-slate-850 text-xs text-slate-300 leading-relaxed"
                    >
                      {mistake}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-success/5 border border-success/15 text-xs text-success flex items-center space-x-2">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                  <span>No grammar or vocabulary errors flagged!</span>
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Question, Transcript, suggested answer */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Question Text */}
            <div className="glass-panel p-5 rounded-xl border bg-slate-900/20 space-y-2">
              <div className="text-[10px] uppercase font-bold text-primary tracking-widest leading-none flex items-center space-x-1">
                <HelpCircle className="h-3 w-3 text-primary" />
                <span>The Question Asked</span>
              </div>
              <p className="font-display font-bold text-slate-100 text-base leading-snug">
                &ldquo;{selectedAnswer.question.questionText}&rdquo;
              </p>
              {selectedAnswer.question.questionTextIn && (
                <p className="text-xs text-slate-400 italic">
                  ID: {selectedAnswer.question.questionTextIn}
                </p>
              )}
            </div>

            {/* Transcript Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* User spoken response */}
              <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-3 bg-slate-900/10">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest leading-none flex items-center space-x-1">
                  <FileText className="h-3 w-3" />
                  <span>Your Recorded Answer</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed italic bg-slate-950/40 p-4.5 rounded-lg border border-slate-900/80 min-h-[120px]">
                  {selectedAnswer.userTranscript ? `\u201C${selectedAnswer.userTranscript}\u201D` : "No answer transcript was recorded."}
                </p>
              </div>

              {/* Recommended answer */}
              <div className="glass-panel p-5 rounded-xl border border-primary/20 space-y-3 bg-gradient-to-br from-primary/5 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] uppercase font-bold text-primary tracking-widest leading-none flex items-center space-x-1">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                    <span>Suggested Better Answer</span>
                  </div>
                  <button
                    onClick={handleSpeakSuggested}
                    disabled={isSpeaking}
                    className="p-1 rounded bg-primary/10 hover:bg-primary/20 text-primary border border-primary/15 hover:scale-105 transition-all text-[10px] font-bold flex items-center space-x-1 disabled:opacity-50"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span>Listen</span>
                  </button>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed bg-slate-950/40 p-4.5 rounded-lg border border-slate-900/80 min-h-[120px]">
                  &ldquo;{selectedAnswer.suggestedAnswer}&rdquo;
                </p>
              </div>

            </div>

            {/* Model Answer Reference */}
            <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-3 bg-slate-900/10">
              <div className="text-[10px] uppercase font-bold text-primary tracking-widest leading-none flex items-center space-x-1">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                <span>Model Answer Reference</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest leading-none">English Original</div>
                  <p className="text-xs text-slate-200 leading-relaxed italic bg-slate-950/40 p-4.5 rounded-lg border border-slate-900/80 min-h-[100px]">
                    &ldquo;{selectedAnswer.question.sampleAnswer}&rdquo;
                  </p>
                </div>
                {selectedAnswer.question.sampleAnswerIn && (
                  <div className="space-y-3">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest leading-none">Terjemahan Indonesia</div>
                    <p className="text-xs text-slate-200 leading-relaxed italic bg-slate-950/40 p-4.5 rounded-lg border border-slate-900/80 min-h-[100px]">
                      &ldquo;{selectedAnswer.question.sampleAnswerIn}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* AI Constructive Feedback */}
            <div className="glass-panel p-5 rounded-xl border space-y-3">
              <div className="text-[10px] uppercase font-bold text-accent tracking-widest leading-none flex items-center space-x-1">
                <MessageSquare className="h-3.5 w-3.5 text-accent" />
                <span>AI Constructive Feedback</span>
              </div>
              <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/20 p-4.5 rounded-lg border border-slate-850/60">
                {selectedAnswer.feedback}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
