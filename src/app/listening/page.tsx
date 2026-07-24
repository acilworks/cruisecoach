"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Play, 
  Pause, 
  Square, 
  SkipForward, 
  SkipBack, 
  Download, 
  Loader2, 
  Headphones, 
  ChevronRight, 
  Sparkles, 
  Volume2,
  BookOpen,
  ArrowLeft,
  Eye,
  EyeOff
} from "lucide-react";

interface DialogueTurn {
  id: string;
  speaker: "Q" | "A";
  text: string;
  voice: string;
  audioUrl: string;
}

export default function ListeningPracticePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  // Selected state
  const [selectedRole, setSelectedRole] = useState<string>("Cook Helper");
  const [selectedLesson, setSelectedLesson] = useState<number>(0);
  
  // Lesson state
  const [turns, setTurns] = useState<DialogueTurn[]>([]);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTurnIndex, setCurrentTurnIndex] = useState<number | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [showTranscript, setShowTranscript] = useState<boolean>(true);
  const [exporting, setExporting] = useState<boolean>(false);

  // Audio refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  // Auth Guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  // Lessons list config based on role
  const getLessonsForRole = (role: string) => {
    if (role === "Cook Helper") {
      return [
        { name: "Lesson 1: Introduction & Kitchen Basics", description: "Learn how to introduce yourself and handle raw kitchen pressure." },
        { name: "Lesson 2: Food Safety & Cleanliness", description: "Crucial safety temperatures, cross-contamination, and food hygiene." },
        { name: "Lesson 3: Kitchen Dynamics & Feedback", description: "How to handle feedback from head chefs and team workload." }
      ];
    } else if (role === "Galley Utility") {
      return [
        { name: "Lesson 1: Cleaning & Sanitation Basics", description: "Sanitation protocols, dishwashing, and general duties." },
        { name: "Lesson 2: Chemical Safety & High Workload", description: "Handling chemicals with PPE and dealing with peak-hour rushes." }
      ];
    } else { // Kitchen Steward
      return [
        { name: "Lesson 1: Waste Management & Setup", description: "MARPOL regulations, color-coded bins, and kitchen setup." },
        { name: "Lesson 2: Equipment Sanitization & Safety", description: "Deep cleaning large equipment and kitchen safety culture." }
      ];
    }
  };

  const lessons = getLessonsForRole(selectedRole);

  // Adjust selected lesson index when role changes to prevent out-of-bound errors
  useEffect(() => {
    setSelectedLesson(0);
    stopPlayback();
    setTurns([]);
  }, [selectedRole]);

  // Auto-scroll transcript to active line
  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }
  }, [currentTurnIndex]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const loadLesson = async () => {
    stopPlayback();
    setLoadingLesson(true);
    setTurns([]);
    setCurrentTurnIndex(null);

    try {
      const res = await fetch(`/api/listening?role=${encodeURIComponent(selectedRole)}&lessonIndex=${selectedLesson}&t=${Date.now()}`);
      if (!res.ok) throw new Error("Failed to load lesson");
      const data = await res.json();
      setTurns(data.turns || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingLesson(false);
    }
  };

  // Find appropriate browser synthesis voice
  const getVoiceForTurn = (speaker: "Q" | "A") => {
    if (typeof window === "undefined") return null;
    const voices = window.speechSynthesis.getVoices();
    if (speaker === "Q") {
      // Find English female voice (e.g. Samantha, Zira, Google US English, etc.)
      return voices.find(v => {
        const name = v.name.toLowerCase();
        return (name.includes("female") || name.includes("samantha") || name.includes("zira") || name.includes("kendra") || name.includes("google us english") || name.includes("hazel") || name.includes("salli") || name.includes("tessa")) && v.lang.startsWith("en");
      }) || voices.find(v => v.lang.startsWith("en")) || voices[0];
    } else {
      // Find English male voice (e.g. David, Google UK English Male, Microsoft David, etc.)
      return voices.find(v => {
        const name = v.name.toLowerCase();
        return (name.includes("male") || name.includes("david") || name.includes("google uk english male") || name.includes("microsoft david") || name.includes("ravi") || name.includes("joey") || name.includes("brian")) && v.lang.startsWith("en");
      }) || voices.find(v => v.lang.startsWith("en")) || voices[0];
    }
  };

  const playTurn = (index: number) => {
    if (turns.length === 0) return;

    // Stop current audio and cancel speech
    if (typeof window !== "undefined") {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setCurrentTurnIndex(index);
    setIsPlaying(true);

    const turn = turns[index];
    
    if (typeof window !== "undefined") {
      const utterance = new SpeechSynthesisUtterance(turn.text);
      utterance.rate = playbackSpeed;
      
      const selectedVoice = getVoiceForTurn(turn.speaker);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => {
        const nextIndex = index + 1;
        if (nextIndex < turns.length) {
          const nextTurn = turns[nextIndex];
          
          // Q speaker ends, next is A -> play beep sound
          if (turn.speaker === "Q" && nextTurn.speaker === "A") {
            const beepAudio = new Audio("/sounds/beep.mp3");
            audioRef.current = beepAudio;
            beepAudio.play().catch(e => console.warn("Beep play error", e));

            beepAudio.onended = () => {
              // Wait 1 second before applicant answer
              timeoutRef.current = setTimeout(() => {
                playTurn(nextIndex);
              }, 1000);
            };
          } else {
            // A speaker ends, next is Q -> wait 2 seconds for natural gap
            timeoutRef.current = setTimeout(() => {
              playTurn(nextIndex);
            }, 2000);
          }
        } else {
          // Conversation ended
          setIsPlaying(false);
          setCurrentTurnIndex(null);
        }
      };

      utterance.onerror = (err) => {
        console.error("SpeechSynthesis error:", err);
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  const handlePlayPause = () => {
    if (turns.length === 0) return;

    if (isPlaying) {
      if (typeof window !== "undefined") {
        window.speechSynthesis.pause();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsPlaying(false);
    } else {
      if (typeof window !== "undefined") {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          setIsPlaying(true);
        } else {
          const indexToPlay = currentTurnIndex !== null ? currentTurnIndex : 0;
          playTurn(indexToPlay);
        }
      }
    }
  };

  const stopPlayback = () => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTurnIndex(null);
  };

  const handleNext = () => {
    if (turns.length === 0) return;
    const nextIdx = currentTurnIndex !== null ? (currentTurnIndex + 1) % turns.length : 0;
    playTurn(nextIdx);
  };

  const handlePrev = () => {
    if (turns.length === 0) return;
    const prevIdx = currentTurnIndex !== null ? (currentTurnIndex - 1 + turns.length) % turns.length : 0;
    playTurn(prevIdx);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleExportMP3 = async () => {
    setExporting(true);
    try {
      const url = `/api/listening/export?role=${encodeURIComponent(selectedRole)}&lessonIndex=${selectedLesson}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to export MP3");

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `listening_practice_${selectedRole.replace(/\s+/g, "_")}_lesson_${selectedLesson + 1}.mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Error exporting MP3:", error);
      alert("Failed to export MP3. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 flex flex-col space-y-8 page-fade-in">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary text-background shadow-lg shadow-primary/20">
              <Headphones className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white tracking-tight">
              Interview Listening Practice
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Improve your listening comprehension and familiarize yourself with standard cruise ship recruitment dialogues. Play conversations at variable speeds and download lessons for offline practice.
          </p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="self-start md:self-center flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* SETUP SELECTION GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* STEP 1: SELECT CATEGORY */}
        <div className="glass-panel p-6 rounded-2xl border bg-gradient-to-b from-slate-900/40 to-slate-950/20 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Step 1: Job Role</span>
            </div>
            <h2 className="font-display text-lg font-bold text-white">Select Job Category</h2>
            <p className="text-xs text-muted-foreground">Choose the role you want to practice listening for.</p>
            
            <div className="space-y-2.5 pt-2">
              {["Cook Helper", "Galley Utility", "Kitchen Steward"].map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                    selectedRole === role
                      ? "bg-primary/10 border-primary text-primary shadow-lg shadow-primary/5"
                      : "bg-slate-950/50 border-slate-850 text-slate-400 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* STEP 2: SELECT LESSON */}
        <div className="glass-panel p-6 rounded-2xl border bg-gradient-to-b from-slate-900/40 to-slate-950/20 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-primary">
              <BookOpen className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Step 2: Choose Lesson</span>
            </div>
            <h2 className="font-display text-lg font-bold text-white">Select Listening Lesson</h2>
            <p className="text-xs text-muted-foreground">Each lesson covers different topics & questions.</p>
            
            <div className="space-y-2.5 pt-2">
              {lessons.map((lesson, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedLesson(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 ${
                    selectedLesson === idx
                      ? "bg-primary/10 border-primary text-primary shadow-lg shadow-primary/5"
                      : "bg-slate-950/50 border-slate-850 text-slate-400 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  <div className="text-sm font-bold">{lesson.name}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                    {lesson.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* STEP 3: RUN WORKFLOW & LOAD */}
        <div className="glass-panel p-6 rounded-2xl border bg-gradient-to-b from-slate-900/40 to-slate-950/20 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-primary">
              <Volume2 className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Step 3: Generate Lesson</span>
            </div>
            <h2 className="font-display text-lg font-bold text-white">Initialize Practice</h2>
            <p className="text-xs text-muted-foreground">Assemble the interview script and configure standard audio streams.</p>
            
            <div className="bg-slate-950/80 border border-slate-850 p-4 rounded-xl space-y-2 mt-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Selected Category:</span>
                <span className="text-slate-300 font-semibold">{selectedRole}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Selected Lesson:</span>
                <span className="text-slate-300 font-semibold">Lesson {selectedLesson + 1}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Dialogue flow:</span>
                <span className="text-accent font-semibold">Full Q&A Script</span>
              </div>
            </div>
          </div>

          <button
            onClick={loadLesson}
            disabled={loadingLesson}
            className="w-full mt-6 py-3.5 px-4 rounded-xl text-sm font-bold text-background bg-primary hover:bg-primary/90 hover:scale-[1.02] shadow-lg shadow-primary/20 transition-all flex items-center justify-center space-x-2"
          >
            {loadingLesson ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Generating Dialogue...</span>
              </>
            ) : (
              <>
                <Play className="h-4.5 w-4.5 fill-current" />
                <span>Generate & Load Lesson</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* AUDIO PLAYER & TRANSCRIPT CONTAINER */}
      {turns.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* PLAYER CONTROLS (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border bg-gradient-to-b from-slate-900/60 to-slate-950/40 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary shadow-inner">
                  <Headphones className="h-8 w-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">Lesson Player</h3>
                <p className="text-xs text-muted-foreground">Playing {selectedRole} &bull; Lesson {selectedLesson + 1}</p>
              </div>

              {/* Current Speaker Display */}
              <div className="bg-slate-950/90 border border-slate-850 p-4 rounded-xl text-center space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Now Speaking</span>
                {currentTurnIndex !== null ? (
                  <div>
                    <div className={`text-base font-extrabold tracking-wide ${
                      turns[currentTurnIndex].speaker === "Q" ? "text-primary" : "text-accent"
                    }`}>
                      {turns[currentTurnIndex].speaker === "Q" ? "Interviewer" : "Applicant (Ahmad)"}
                    </div>
                    {/* Tiny animated waveform */}
                    {isPlaying && (
                      <div className="flex items-center justify-center space-x-1.5 h-4 mt-2">
                        {[1, 2, 3, 4, 5].map((bar) => (
                          <div key={bar} className={`w-0.5 h-full rounded-full speak-bar ${
                            turns[currentTurnIndex].speaker === "Q" ? "bg-primary" : "bg-accent"
                          }`} />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm font-semibold text-slate-400 py-1">Paused / Idle</div>
                )}
              </div>

              {/* Progress and control buttons */}
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-center space-x-4">
                  <button
                    onClick={handlePrev}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
                    title="Previous Turn"
                  >
                    <SkipBack className="h-4.5 w-4.5" />
                  </button>

                  <button
                    onClick={handlePlayPause}
                    className="p-4 rounded-full bg-primary text-background hover:scale-105 transition-all shadow-lg shadow-primary/20"
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-0.5" />}
                  </button>

                  <button
                    onClick={stopPlayback}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
                    title="Stop Playback"
                  >
                    <Square className="h-4.5 w-4.5 fill-current" />
                  </button>

                  <button
                    onClick={handleNext}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
                    title="Next Turn"
                  >
                    <SkipForward className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Speed Controls */}
                <div className="space-y-1.5 pt-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 text-center">Playback Speed</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                      <button
                        key={speed}
                        onClick={() => handleSpeedChange(speed)}
                        className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                          playbackSpeed === speed
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Export MP3 Button */}
              <div className="pt-4 border-t border-slate-900">
                <button
                  onClick={handleExportMP3}
                  disabled={exporting}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-bold text-slate-200 bg-slate-950 border border-slate-850 hover:border-accent hover:text-accent transition-all duration-200"
                >
                  {exporting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Preparing MP3 Export...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Download Lesson (MP3)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* TRANSCRIPT (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white flex items-center space-x-2">
                <span>Dialogue Transcript</span>
                <span className="text-xs bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-full font-normal">
                  {turns.length} Lines
                </span>
              </h3>
              
              <button
                onClick={() => setShowTranscript(!showTranscript)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors"
              >
                {showTranscript ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide Transcript</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Transcript</span>
                  </>
                )}
              </button>
            </div>

            {showTranscript ? (
              <div className="glass-panel p-4 rounded-2xl border bg-slate-950/40 max-h-[500px] overflow-y-auto space-y-4 pr-2">
                {turns.map((turn, idx) => {
                  const isActive = currentTurnIndex === idx;
                  const isQ = turn.speaker === "Q";
                  
                  return (
                    <div
                      key={turn.id}
                      ref={isActive ? activeLineRef : null}
                      onClick={() => playTurn(idx)}
                      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? isQ
                            ? "bg-primary/5 border-primary shadow-md shadow-primary/5"
                            : "bg-accent/5 border-accent shadow-md shadow-accent/5"
                          : "bg-slate-950/30 border-slate-900 hover:border-slate-850 hover:bg-slate-900/20"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          isQ 
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "bg-accent/10 text-accent border border-accent/20"
                        }`}>
                          {isQ ? "Interviewer" : "Applicant (Ahmad)"}
                        </span>
                        
                        {isActive && isPlaying && (
                          <span className="text-[10px] text-slate-400 animate-pulse font-medium">
                            Now Playing
                          </span>
                        )}
                      </div>
                      <p className={`text-sm leading-relaxed ${
                        isActive ? "text-white font-medium" : "text-slate-400"
                      }`}>
                        {turn.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="glass-panel p-10 rounded-2xl border bg-slate-950/40 text-center space-y-3">
                <EyeOff className="h-10 w-10 text-slate-600 mx-auto" />
                <h4 className="font-display font-bold text-white text-sm">Transcript is Hidden</h4>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Listen to the audio first to test your comprehension skills before showing the text.
                </p>
                <button
                  onClick={() => setShowTranscript(true)}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Reveal Transcript
                </button>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
