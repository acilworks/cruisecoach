"use client";

import { useEffect, useState } from "react";
import { 
  Database, 
  Plus, 
  Loader2, 
  BookOpen, 
  Eye, 
  EyeOff, 
  CheckCircle,
  Tag,
  Pencil,
  Trash2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Question {
  id: string;
  role: string;
  category: string;
  difficulty: string;
  questionText: string;
  questionTextIn?: string;
  sampleAnswer: string;
  sampleAnswerIn?: string;
  keywords: string;
  createdAt: string;
}

export default function QuestionBank() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("All");
  
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  
  const [role, setRole] = useState("Cook Helper");
  const [category, setCategory] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionText, setQuestionText] = useState("");
  const [questionTextIn, setQuestionTextIn] = useState("");
  const [sampleAnswer, setSampleAnswer] = useState("");
  const [sampleAnswerIn, setSampleAnswerIn] = useState("");
  const [keywords, setKeywords] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Track expanded question IDs (to show sample answers)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/questions");
      if (res.ok) {
        const data = await res.json();
        setQuestions(data);
      }
    } catch (e) {
      console.error("Error fetching questions:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchQuestions();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText || !sampleAnswer || !keywords) {
      setErrorMsg("Please fill out all required fields.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      role,
      category,
      difficulty,
      questionText,
      questionTextIn: questionTextIn || null,
      sampleAnswer,
      sampleAnswerIn: sampleAnswerIn || null,
      keywords,
    };

    try {
      const url = "/api/questions";
      const method = editingQuestionId ? "PUT" : "POST";
      const bodyData = editingQuestionId ? { id: editingQuestionId, ...payload } : payload;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        setSuccessMsg(
          editingQuestionId 
            ? "Question updated successfully!" 
            : "Question added successfully to the bank!"
        );
        resetForm();
        // Refresh list
        fetchQuestions();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || "Failed to save question.");
      }
    } catch {
      setErrorMsg("Connection error. Could not save question.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (q: Question) => {
    setEditingQuestionId(q.id);
    setRole(q.role);
    setCategory(q.category);
    setDifficulty(q.difficulty);
    setQuestionText(q.questionText);
    setQuestionTextIn(q.questionTextIn || "");
    setSampleAnswer(q.sampleAnswer);
    setSampleAnswerIn(q.sampleAnswerIn || "");
    setKeywords(q.keywords);
    setShowAddForm(true);
    
    // Scroll to form smoothly
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditingQuestionId(null);
    setRole("Cook Helper");
    setCategory("Technical");
    setDifficulty("Medium");
    setQuestionText("");
    setQuestionTextIn("");
    setSampleAnswer("");
    setSampleAnswerIn("");
    setKeywords("");
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this question?")) {
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/questions?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setSuccessMsg("Question deleted successfully!");
        fetchQuestions();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || "Failed to delete question.");
      }
    } catch {
      setErrorMsg("Connection error. Could not delete question.");
    }
  };

  const filteredQuestions = activeTab === "All" 
    ? questions 
    : questions.filter(q => q.role === activeTab);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse">Inspecting storage lockers, loading question templates...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8 page-fade-in">
      
      {/* HEADER & TRIGGER BUTTON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-primary" />
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
              Question Bank
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Manage the database of questions used for simulated interview mockups.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              if (showAddForm) {
                resetForm();
              } else {
                setShowAddForm(true);
              }
            }}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold text-background bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/10 hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>{editingQuestionId ? "Cancel Edit" : "Add New Question"}</span>
          </button>
        )}
      </div>

      {/* SUCCESS / ERROR ALERTS */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-xs text-success flex items-center space-x-2 animate-pulse">
          <CheckCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center space-x-2">
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ADD / EDIT QUESTION BOX */}
      {isAdmin && showAddForm && (
        <div className="glass-panel p-6 rounded-2xl border border-primary/20 bg-gradient-to-b from-slate-900/50 to-transparent">
          <h3 className="font-display font-bold text-lg text-white mb-4">
            {editingQuestionId ? "Edit Interview Question" : "Add Interview Question"}
          </h3>
          
          <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Target Role</label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                >
                  <option value="Cook Helper">Cook Helper</option>
                  <option value="Galley Utility">Galley Utility</option>
                  <option value="Kitchen Steward">Kitchen Steward</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                >
                  <option value="General">General</option>
                  <option value="Technical">Technical</option>
                  <option value="Safety">Safety</option>
                  <option value="Behavioral">Behavioral</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Difficulty</label>
                <select 
                  value={difficulty} 
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Target Keywords (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. USPH, sanitize, wash hands"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Question Text (English)</label>
                <textarea
                  placeholder="Write the interview question prompt..."
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full h-20 p-3 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 resize-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Question Text (Indonesian - Optional)</label>
                <textarea
                  placeholder="Tuliskan terjemahan pertanyaan dalam Bahasa Indonesia..."
                  value={questionTextIn}
                  onChange={(e) => setQuestionTextIn(e.target.value)}
                  className="w-full h-20 p-3 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Ideal Sample Answer (English)</label>
                <textarea
                  placeholder="Write a high-quality model response incorporating the keywords..."
                  value={sampleAnswer}
                  onChange={(e) => setSampleAnswer(e.target.value)}
                  className="w-full h-28 p-3 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 resize-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-350">Ideal Sample Answer (Indonesian - Optional)</label>
                <textarea
                  placeholder="Tuliskan terjemahan jawaban ideal dalam Bahasa Indonesia..."
                  value={sampleAnswerIn}
                  onChange={(e) => setSampleAnswerIn(e.target.value)}
                  className="w-full h-28 p-3 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-2 px-4 rounded-lg text-xs font-semibold text-muted-foreground hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2 px-5 rounded-lg text-xs font-semibold text-background bg-primary hover:bg-primary/95 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : (editingQuestionId ? "Update Question" : "Save Question")}
                </button>
              </div>
            </div>

          </form>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex space-x-2 border-b border-[rgba(38,79,130,0.15)] pb-1.5">
        {["All", "Cook Helper", "Galley Utility", "Kitchen Steward"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === tab
                ? "bg-slate-900 text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* QUESTIONS GRID LIST */}
      <div className="space-y-4">
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map((q) => {
            const isExpanded = expandedIds.has(q.id);
            return (
              <div 
                key={q.id}
                className="glass-panel p-5 rounded-xl border border-slate-850 bg-slate-900/25 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    {/* Meta info */}
                    <div className="flex items-center space-x-2 text-[10px]">
                      <span className="bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                        {q.role}
                      </span>
                      <span className="bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                        {q.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded border ${
                        q.difficulty === "Easy"
                          ? "bg-success/5 text-success border-success/10"
                          : q.difficulty === "Medium"
                          ? "bg-warning/5 text-warning border-warning/10"
                          : "bg-destructive/5 text-destructive border-destructive/10"
                      }`}>
                        {q.difficulty}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-slate-100 sm:text-base leading-snug">
                        {q.questionText}
                      </h3>
                      {q.questionTextIn && (
                        <p className="text-xs text-slate-400 italic">
                          ID: {q.questionTextIn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => startEdit(q)}
                          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all"
                          title="Edit Question"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-destructive/20 text-muted-foreground hover:text-destructive transition-all"
                          title="Delete Question"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => toggleExpand(q.id)}
                      className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all"
                      title={isExpanded ? "Hide Answer Details" : "View Answer Details"}
                    >
                      {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* EXPANDABLE SECTION (KEYWORDS AND SAMPLE ANSWER) */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-850/60 space-y-3.5 page-fade-in">
                    {/* Keywords */}
                    <div className="flex items-center space-x-2 text-xs">
                      <Tag className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span className="text-slate-400 font-semibold">Target Keywords:</span>
                      <div className="flex flex-wrap gap-1">
                        {q.keywords.split(",").map((k) => (
                          <span key={k} className="bg-slate-950 border border-slate-800 text-[10px] text-accent px-2 py-0.5 rounded">
                            {k.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Sample answer */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1 p-3 rounded-lg bg-slate-950/60 border border-slate-850 text-xs">
                        <div className="font-semibold text-slate-350 flex items-center space-x-1">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          <span>Ideal Sample Answer (EN):</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed italic pt-1">
                          &ldquo;{q.sampleAnswer}&rdquo;
                        </p>
                      </div>
                      {q.sampleAnswerIn && (
                        <div className="space-y-1 p-3 rounded-lg bg-slate-950/60 border border-slate-850 text-xs">
                          <div className="font-semibold text-slate-350 flex items-center space-x-1">
                            <BookOpen className="h-3.5 w-3.5 text-accent" />
                            <span>Jawaban Ideal (ID):</span>
                          </div>
                          <p className="text-slate-300 leading-relaxed italic pt-1">
                            &ldquo;{q.sampleAnswerIn}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="py-20 text-center text-sm text-muted-foreground border border-dashed border-slate-800 rounded-2xl">
            No questions found. Try adding a new question above.
          </div>
        )}
      </div>

    </div>
  );
}
