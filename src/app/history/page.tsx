"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProgram } from "@/contexts/ProgramContext";
import { 
  History, 
  Loader2, 
  ChevronRight, 
  Calendar,
  Award,
  Filter
} from "lucide-react";

interface Session {
  id: string;
  trainingProgramId: string;
  trainingProgram?: {
    id: string;
    name: string;
  };
  overallScore: number;
  createdAt: string;
  _count?: {
    answers: number;
  };
}

export default function HistoryPage() {
  const { allPrograms } = useProgram();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filtering states
  const [roleFilter, setRoleFilter] = useState("All");
  const [scoreFilter, setScoreFilter] = useState("All");

  useEffect(() => {
    async function loadSessions() {
      try {
        const res = await fetch("/api/sessions");
        if (res.ok) {
          const data = await res.json();
          setSessions(data);
        }
      } catch (e) {
        console.error("Error loading sessions:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadSessions();
  }, []);

  const filteredSessions = sessions.filter((session) => {
    const programName = session.trainingProgram?.name || "";
    const matchesRole = roleFilter === "All" || programName === roleFilter;
    
    let matchesScore = true;
    if (scoreFilter === "Pass") {
      matchesScore = session.overallScore >= 80;
    } else if (scoreFilter === "Fail") {
      matchesScore = session.overallScore < 80;
    }

    return matchesRole && matchesScore;
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-display font-semibold uppercase tracking-widest text-center">Unrolling logs, loading records...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8 page-fade-in">
      
      {/* HEADER */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <History className="h-5 w-5 text-primary" />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
            Interview History
          </h1>
        </div>
        <p className="text-xs text-muted-foreground">
          View and analyze your past interview attempts, scores, and AI recommendations.
        </p>
      </div>

      {/* FILTER CONTROLS */}
      <div className="glass-panel p-4 rounded-xl border border-slate-850 bg-slate-900/10 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          
          <div className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-slate-400 font-medium">Filters:</span>
          </div>

          {/* Role Filter */}
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 text-xs text-slate-350 cursor-pointer"
          >
            <option value="All">All Programs</option>
            {allPrograms.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>

          {/* Score filter */}
          <select 
            value={scoreFilter} 
            onChange={(e) => setScoreFilter(e.target.value)}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 text-xs text-slate-350 cursor-pointer"
          >
            <option value="All">All Scores</option>
            <option value="Pass">Pass (80%+)</option>
            <option value="Fail">Needs Practice (&lt;80%)</option>
          </select>
        </div>

        <div className="text-xs text-muted-foreground">
          Showing {filteredSessions.length} attempts
        </div>
      </div>

      {/* SESSIONS LIST */}
      <div className="space-y-4">
        {filteredSessions.length > 0 ? (
          filteredSessions.map((session) => (
            <Link 
              key={session.id}
              href={`/history/${session.id}`}
              className="block glass-panel p-5 rounded-xl border border-slate-850 bg-slate-900/20 hover:border-primary/30 hover:bg-slate-900/60 transition-all group"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Meta & Info */}
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl border ${
                    session.overallScore >= 80 
                      ? "bg-success/5 text-success border-success/15 shadow-sm" 
                      : "bg-warning/5 text-warning border-warning/15"
                  }`}>
                    <Award className="h-5 w-5" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-white group-hover:text-primary transition-colors text-base leading-snug">
                      {session.trainingProgram?.name || "Mock"} Interview
                    </h3>
                    <div className="flex items-center space-x-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                      </span>
                      <span>&bull;</span>
                      <span>{session._count?.answers || 0} Questions evaluated</span>
                    </div>
                  </div>
                </div>

                {/* Score & navigation indicator */}
                <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-slate-850 pt-3 sm:pt-0">
                  <div className="text-right">
                    <span className="text-[10px] text-muted-foreground block uppercase font-bold tracking-wider mb-0.5">Overall Score</span>
                    <span className={`text-base font-extrabold px-2.5 py-0.5 rounded ${
                      session.overallScore >= 80 
                        ? "bg-success/10 text-success border border-success/20" 
                        : "bg-warning/10 text-warning border border-warning/20"
                    }`}>
                      {session.overallScore}%
                    </span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-655 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>

              </div>
            </Link>
          ))
        ) : (
          <div className="py-20 text-center text-sm text-muted-foreground border border-dashed border-slate-800 rounded-2xl">
            No interview attempts found matching the selected filters.
          </div>
        )}
      </div>

    </div>
  );
}
