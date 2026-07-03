"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { 
  ChefHat, 
  Trash2, 
  Sparkles, 
  BarChart3, 
  AlertTriangle, 
  ChevronRight, 
  ArrowRight,
  TrendingUp,
  Award,
  CirclePlay
} from "lucide-react";

interface AnalyticsData {
  totalSessions: number;
  averageScore: number;
  categoryAverages: {
    grammar: number;
    vocabulary: number;
    fluency: number;
    relevance: number;
    confidence: number;
  };
  scoreHistory: {
    id: string;
    role: string;
    score: number;
    date: string;
  }[];
  commonMistakes: {
    text: string;
    count: number;
  }[];
}

interface Session {
  id: string;
  role: string;
  overallScore: number;
  createdAt: string;
}

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Auth guard: redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [analyticsRes, sessionsRes] = await Promise.all([
          fetch("/api/analytics"),
          fetch("/api/sessions"),
        ]);
        
        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          setAnalytics(analyticsData);
        }
        if (sessionsRes.ok) {
          const sessionsData = await sessionsRes.json();
          setSessions(sessionsData.slice(0, 5)); // Only show top 5 recent
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const roles = [
    {
      title: "Cook Helper",
      description: "Assist Chefs with food preparation, maintain mise en place, and enforce strict kitchen hygiene standard.",
      icon: ChefHat,
      color: "from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400",
      btnBg: "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20",
      skills: ["Food Preparation", "Knife Skills", "Station Hygiene"]
    },
    {
      title: "Galley Utility",
      description: "Maintain galley cleanliness, handle heavy dishwashing operations, and enforce USPH sanitation standards.",
      icon: Sparkles,
      color: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400",
      btnBg: "bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/20",
      skills: ["USPH Sanitation", "Three-Sink Method", "Chemical Safety"]
    },
    {
      title: "Kitchen Steward",
      description: "Manage waste segregation (MARPOL), clean heavy equipment, and assist galley staff with logistics.",
      icon: Trash2,
      color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400",
      btnBg: "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20",
      skills: ["Waste Segregation", "Equipment Sanitizing", "MARPOL Rules"]
    }
  ];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col justify-center">
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-slate-800 rounded-lg w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-64 bg-slate-800/50 rounded-2xl border border-slate-700/50"></div>
            <div className="h-64 bg-slate-800/50 rounded-2xl border border-slate-700/50"></div>
            <div className="h-64 bg-slate-800/50 rounded-2xl border border-slate-700/50"></div>
          </div>
          <div className="h-40 bg-slate-800/30 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const hasAnalytics = analytics && analytics.totalSessions > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-12 page-fade-in">
      
      {/* HERO SECTION */}
      <div className="text-center md:text-left space-y-4">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
          Welcome back, <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent glow-text-primary">{user?.name || "Sailor"}</span>!
        </h1>
        <p className="max-w-3xl text-base sm:text-lg text-muted-foreground">
          Select a cruise galley role below to start a simulated verbal interview. Get scored on grammar, fluency, vocabulary, and relevance by local AI.
        </p>
      </div>

      {/* ROLE SELECTOR GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <div 
              key={role.title}
              className={`glass-panel p-6 rounded-2xl flex flex-col justify-between border bg-gradient-to-b ${role.color}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-[rgba(255,255,255,0.05)]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end max-w-[60%]">
                    {role.skills.map((s) => (
                      <span key={s} className="text-[10px] bg-slate-950/60 text-slate-300 px-2 py-0.5 rounded-full border border-slate-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold tracking-tight text-white">
                    {role.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {role.description}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href={`/interview?role=${encodeURIComponent(role.title)}`}
                  className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-sm font-semibold text-background transition-all duration-300 shadow-lg ${role.btnBg} hover:shadow-xl hover:scale-[1.02]`}
                >
                  <CirclePlay className="h-4.5 w-4.5" />
                  <span>Start Mock Interview</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* REPEATED MISTAKES (CRITICAL REQUIREMENT) */}
      {hasAnalytics && analytics.commonMistakes.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl border border-destructive/20 bg-gradient-to-r from-destructive/5 to-transparent">
          <div className="flex items-start space-x-4">
            <div className="p-2.5 rounded-xl bg-destructive/15 text-destructive border border-destructive/20 mt-0.5">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Tracked Repeated Mistakes</h3>
                <p className="text-xs text-muted-foreground">AI has detected these common errors across your past sessions. Review them carefully to improve.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {analytics.commonMistakes.map((mistake, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-300"
                  >
                    <span className="font-medium pr-4">{mistake.text}</span>
                    <span className="shrink-0 font-semibold px-2 py-0.5 rounded-md bg-destructive/10 text-destructive border border-destructive/20">
                      {mistake.count}x repeated
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STATS & HISTORY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* STATS OVERVIEW */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-lg text-white">Performance Overview</h3>
            </div>
            
            {hasAnalytics ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-1">
                  <span className="text-xs text-muted-foreground">Total Sessions</span>
                  <div className="text-3xl font-display font-extrabold text-white">{analytics.totalSessions}</div>
                  <div className="text-[10px] text-muted-foreground flex items-center justify-center space-x-1">
                    <TrendingUp className="h-3 w-3 text-accent" />
                    <span>Completed</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-1">
                  <span className="text-xs text-muted-foreground">Average Score</span>
                  <div className="text-3xl font-display font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent glow-text-primary">
                    {analytics.averageScore}%
                  </div>
                  <div className="text-[10px] text-muted-foreground">Target passing: 80%</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-1">
                  <span className="text-xs text-muted-foreground">Level Badge</span>
                  <div className="text-lg font-display font-bold text-accent py-1 flex items-center justify-center space-x-1">
                    <Award className="h-5 w-5 text-accent" />
                    <span>
                      {analytics.averageScore >= 85 ? "Cabin Chief" : analytics.averageScore >= 75 ? "First Mate" : "Cadet"}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">Based on average</div>
                </div>

              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No interview sessions completed yet. Start an interview to see your metrics!
              </div>
            )}

            {/* Category breakdown bars */}
            {hasAnalytics && (
              <div className="space-y-3.5 mt-4 pt-4 border-t border-slate-800">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Proficiency Breakdown</h4>
                
                {[
                  { label: "Grammar", score: analytics.categoryAverages.grammar, color: "bg-amber-500" },
                  { label: "Vocabulary", score: analytics.categoryAverages.vocabulary, color: "bg-cyan-500" },
                  { label: "Fluency", score: analytics.categoryAverages.fluency, color: "bg-blue-500" },
                  { label: "Relevance", score: analytics.categoryAverages.relevance, color: "bg-emerald-500" },
                  { label: "Confidence", score: analytics.categoryAverages.confidence, color: "bg-purple-500" }
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">{item.label}</span>
                      <span className="text-white font-bold">{item.score}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-850">
                      <div 
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{ width: `${item.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RECENT SESSIONS */}
        <div className="glass-panel p-6 rounded-2xl border flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-white">Recent Attempts</h3>
            
            {sessions.length > 0 ? (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <Link 
                    key={session.id}
                    href={`/history/${session.id}`}
                    className="block p-3 rounded-xl bg-slate-900/35 border border-slate-800 hover:border-primary/20 hover:bg-slate-900/70 transition-all group"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-primary transition-colors">
                          {session.role}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(session.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                          session.overallScore >= 80 
                            ? "bg-success/10 text-success border border-success/20" 
                            : "bg-warning/10 text-warning border border-warning/20"
                        }`}>
                          {session.overallScore}%
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No recent attempts found. Start your first session above!
              </div>
            )}
          </div>

          {sessions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-800 text-center">
              <Link 
                href="/history" 
                className="text-xs font-semibold text-primary hover:text-primary/80 inline-flex items-center space-x-1"
              >
                <span>View Full History</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
