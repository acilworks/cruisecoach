"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSpeech } from "@/hooks/useSpeech";
import { useProgram } from "@/contexts/ProgramContext";
import { 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  Loader2, 
  CheckCircle2, 
  Send,
  AlertCircle,
  Languages,
  ArrowLeft
} from "lucide-react";

interface Question {
  id: string;
  trainingProgramId: string;
  category: string;
  difficulty: string;
  questionText: string;
  questionTextIn?: string;
  sampleAnswer: string;
  sampleAnswerIn?: string;
  keywords: string;
}

interface AnswerEvaluation {
  questionId: string;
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
  isMock?: boolean;
}

function InterviewSimulatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentProgram, allPrograms } = useProgram();

  const programId = searchParams.get("programId") || currentProgram?.id;
  const activeProgram = allPrograms.find((p) => p.id === programId) || currentProgram;
  const programName = activeProgram?.name || "Mock";

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswerEvaluation[]>([]);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Custom speech hook
  const {
    isSpeaking,
    isListening,
    transcript,
    setTranscript,
    browserSupportsSpeech,
    error: speechError,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  } = useSpeech();

  // Load questions
  useEffect(() => {
    if (!programId) {
      setIsLoading(false);
      return;
    }

    async function loadQuestions() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/questions?programId=${encodeURIComponent(programId as string)}`);
        if (res.ok) {
          const data = await res.json();
          // Shuffle randomly (Fisher-Yates) and pick up to 5
          const shuffled = [...data];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          setQuestions(shuffled.slice(0, 5));
        }
      } catch (e) {
        console.error("Error loading questions:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadQuestions();
  }, [programId]);

  const activeQuestion = questions[currentIdx];

  // Reset showQuestion when currentIdx changes
  useEffect(() => {
    setShowQuestion(false);
  }, [currentIdx]);

  // Auto-speak question on load or index change
  useEffect(() => {
    if (activeQuestion) {
      const timer = setTimeout(() => {
        speak(activeQuestion.questionText, playbackRate);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [currentIdx, activeQuestion, speak, playbackRate]);

  // Sync transcript from hook to local editing state
  const [editedAnswer, setEditedAnswer] = useState("");
  useEffect(() => {
    setEditedAnswer(transcript);
  }, [transcript]);

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handlePlayQuestion = () => {
    if (activeQuestion) {
      speak(activeQuestion.questionText, playbackRate);
    }
  };

  const handleRateChange = (newRate: number) => {
    setPlaybackRate(newRate);
    if (activeQuestion) {
      speak(activeQuestion.questionText, newRate);
    }
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
  };

  const handleSubmitAnswer = async () => {
    if (!activeQuestion) return;
    
    stopSpeaking();
    stopListening();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          userTranscript: editedAnswer,
        }),
      });

      if (!res.ok) {
        throw new Error("Evaluation failed");
      }

      const data = await res.json();
      
      const evaluationResult: AnswerEvaluation = {
        questionId: activeQuestion.id,
        userTranscript: editedAnswer,
        ...data.evaluation,
      };

      // Add to answers list
      setAnswers((prev) => {
        const updated = [...prev];
        updated[currentIdx] = evaluationResult;
        return updated;
      });

      // Clear current editing transcript
      setTranscript("");
      setEditedAnswer("");

      // If there are more questions, go to next
      if (currentIdx < questions.length - 1) {
        setCurrentIdx((prev) => prev + 1);
      }
    } catch (e) {
      console.error("Error submitting answer:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveInterview = async () => {
    if (answers.length < questions.length || !programId) return;
    setIsSaving(true);

    try {
      // Calculate overall average score
      const sum = answers.reduce((s, a) => s + a.overallScore, 0);
      const overallScore = sum / answers.length;

      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trainingProgramId: programId,
          overallScore,
          answers,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save session");
      }

      const session = await res.json();
      router.push(`/history/${session.id}`);
    } catch (e) {
      console.error("Error saving session:", e);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-display font-semibold uppercase tracking-widest text-center">Preparing interview cards...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <AlertCircle className="h-12 w-12 text-warning mx-auto" />
        <h2 className="font-display text-2xl font-bold text-white">No Questions Found</h2>
        <p className="text-sm text-muted-foreground">
          We couldn&apos;t find any questions for the &ldquo;{programName}&rdquo; program. Please seed the database or check your configuration.
        </p>
        <button
          onClick={() => router.push("/")}
          className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-semibold text-white hover:bg-slate-850 cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIdx) / questions.length) * 100);
  const isLastQuestion = currentIdx === questions.length - 1;
  const isCurrentQuestionAnswered = answers[currentIdx] !== undefined;
  const totalAnsweredCount = answers.filter((a) => a !== undefined).length;
  const hasFinishedAll = totalAnsweredCount === questions.length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col justify-between space-y-8 page-fade-in">
      
      {/* HEADER STATUS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
              {programName} Practice
            </span>
            <h2 className="font-display font-bold text-2xl text-white mt-1.5">
              Question {currentIdx + 1} of {questions.length}
            </h2>
          </div>
          <div className="text-right text-xs text-muted-foreground flex items-center gap-4 sm:justify-end">
            <span>{totalAnsweredCount} answered &bull; {questions.length - totalAnsweredCount} remaining</span>
            <button
              onClick={() => router.push("/")}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Quit Practice</span>
            </button>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="space-y-1">
          <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* ACTIVE QUESTION PANEL */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-850 bg-gradient-to-b from-slate-900/40 to-slate-950/20 relative overflow-hidden flex-1 flex flex-col justify-between min-h-[350px]">
        <div className="space-y-6">
          <div className="flex items-center space-x-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
              {activeQuestion.category}
            </span>
            <span className={`px-2 py-0.5 rounded border ${
              activeQuestion.difficulty === "Easy" 
                ? "bg-success/5 text-success border-success/15" 
                : activeQuestion.difficulty === "Medium"
                ? "bg-warning/5 text-warning border-warning/15"
                : "bg-destructive/5 text-destructive border-destructive/15"
            }`}>
              {activeQuestion.difficulty}
            </span>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white leading-relaxed min-h-[36px] flex items-center w-full overflow-hidden">
              {showQuestion ? (
                `“${activeQuestion.questionText}”`
              ) : (
                <span className="text-slate-650 tracking-widest font-mono break-all w-full select-none block">
                  “••••••••••••••••••••••••••••••••••••”
                </span>
              )}
            </h3>

            {showTranslation && activeQuestion.questionTextIn && (
              <p className="text-sm md:text-base text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 leading-relaxed italic animate-fade-in">
                &ldquo;{activeQuestion.questionTextIn}&rdquo;
              </p>
            )}
            
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <button
                onClick={handlePlayQuestion}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-semibold text-primary hover:text-white transition-colors cursor-pointer"
                title="Read question aloud"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Play Audio</span>
              </button>

              <select
                value={playbackRate}
                onChange={(e) => handleRateChange(parseFloat(e.target.value))}
                className="flex items-center px-2 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-300 focus:outline-none focus:border-primary/45 cursor-pointer"
                title="Select playback speed"
              >
                <option value="1.0">Normal (1.0x)</option>
                <option value="0.75">Slow (0.75x)</option>
                <option value="0.5">Very Slow (0.5x)</option>
              </select>

              {isSpeaking && (
                <button
                  onClick={handleStopSpeaking}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 border border-destructive/20 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-colors animate-pulse cursor-pointer"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Stop Audio</span>
                </button>
              )}

              <button
                onClick={() => setShowQuestion(!showQuestion)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  showQuestion
                    ? "bg-primary/15 border-primary/35 text-primary"
                    : "bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>{showQuestion ? "Hide English Question" : "Show English Question"}</span>
              </button>

              {activeQuestion.questionTextIn && (
                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    showTranslation 
                      ? "bg-accent/15 border-accent/35 text-accent" 
                      : "bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                  title="Toggle translation"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>{showTranslation ? "Hide Translation" : "Show Translation"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {isSpeaking && (
          <div className="flex items-center justify-center space-x-1 h-6 my-4">
            {[1, 2, 3, 4, 5, 6, 7].map((bar) => (
              <div key={bar} className="w-1 h-full bg-primary rounded-full speak-bar"></div>
            ))}
          </div>
        )}

        <div className="space-y-4 mt-6 pt-6 border-t border-slate-900">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your Spoken Response
          </label>
          
          <div className="relative">
            <textarea
              value={editedAnswer}
              onChange={(e) => setEditedAnswer(e.target.value)}
              placeholder="Click &apos;Start Recording&apos; below and start speaking, or type your answer here directly..."
              className="w-full h-32 p-4 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-primary/40 focus:ring-1 focus:ring-primary/20 text-sm text-slate-200 placeholder-slate-600 resize-none"
              disabled={isListening || isSubmitting}
            />
            {isListening && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 backdrop-blur-[1px] rounded-xl">
                <div className="text-center space-y-2">
                  <div className="w-2.5 h-2.5 bg-destructive rounded-full record-pulse inline-block mr-2" />
                  <span className="text-sm font-semibold text-slate-200 animate-pulse">Listening... Speak your answer now.</span>
                  {editedAnswer && (
                    <p className="text-xs text-muted-foreground max-w-md px-6 italic mt-2">
                      &ldquo;{editedAnswer}...&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {!browserSupportsSpeech && (
            <p className="text-[10px] text-warning flex items-center space-x-1">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>Voice recording is not fully supported in this browser. Please type your answer directly in the box.</span>
            </p>
          )}

          {speechError && (
            <p className="text-[10px] text-destructive flex items-center space-x-1">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>Speech recognition warning: {speechError}. (Typing fallback active)</span>
            </p>
          )}
        </div>
      </div>

      {/* RECORD & CONTROL BUTTONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <div>
          {browserSupportsSpeech && !isCurrentQuestionAnswered && (
            <button
              onClick={handleToggleListening}
              disabled={isSubmitting}
              className={`flex items-center space-x-2 py-3 px-6 rounded-xl text-sm font-bold transition-all duration-300 shadow-md cursor-pointer ${
                isListening
                  ? "bg-destructive text-white hover:bg-destructive/90 record-pulse"
                  : "bg-slate-900 border border-slate-800 text-slate-200 hover:border-primary/30 hover:bg-slate-850"
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4.5 w-4.5" />
                  <span>Stop Recording</span>
                </>
              ) : (
                <>
                  <Mic className="h-4.5 w-4.5 text-primary" />
                  <span>Start Recording</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center space-x-3 justify-end">
          {hasFinishedAll ? (
            <button
              onClick={handleSaveInterview}
              disabled={isSaving}
              className="flex items-center space-x-2 py-3 px-6 rounded-xl text-sm font-bold text-background bg-gradient-to-r from-accent to-primary hover:scale-[1.02] shadow-lg shadow-accent/20 transition-all duration-200 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4.5 w-4.5" />
                  <span>Finish & View Evaluation</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleSubmitAnswer}
              disabled={isSubmitting || !editedAnswer.trim()}
              className="flex items-center space-x-2 py-3 px-6 rounded-xl text-sm font-bold text-background bg-primary hover:bg-primary/95 disabled:opacity-30 disabled:pointer-events-none hover:scale-[1.01] shadow-lg shadow-primary/10 transition-all duration-200 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Analyzing answer...</span>
                </>
              ) : (
                <>
                  <Send className="h-4.5 w-4.5" />
                  <span>{isLastQuestion ? "Submit Final Answer" : "Submit & Next Question"}</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>

    </div>
  );
}

export default function InterviewSimulator() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-medium">Navigating galley, preparing interview cards...</p>
      </div>
    }>
      <InterviewSimulatorContent />
    </Suspense>
  );
}
