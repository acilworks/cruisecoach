"use client";

import { useEffect, useState, useCallback } from "react";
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
  Trash2,
  Upload,
  Download,
  AlertTriangle,
  FileSpreadsheet
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useProgram } from "@/contexts/ProgramContext";
import * as XLSX from "xlsx";

interface Question {
  id: string;
  trainingProgramId: string;
  trainingProgram?: {
    id: string;
    name: string;
  };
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
  const { allPrograms, currentProgram } = useProgram();
  const isAdmin = user?.role === "admin";
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("All");
  
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  
  const [trainingProgramId, setTrainingProgramId] = useState("");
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

  // Import States
  const [showImportSection, setShowImportSection] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [importStats, setImportStats] = useState<{
    total: number;
    valid: number;
    invalid: number;
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    imported: number;
    skipped: number;
    errors: number;
  } | null>(null);

  const resetImport = () => {
    setImportFile(null);
    setImportErrors([]);
    setParsedData([]);
    setImportStats(null);
  };

  const handleDownloadTemplate = () => {
    const headers = [
      "Training Program",
      "Category",
      "Difficulty",
      "Question (English)",
      "Question (Indonesia)",
      "Sample Answer (English)",
      "Sample Answer (Indonesia)",
      "Keywords"
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    XLSX.utils.book_append_sheet(wb, ws, "Questions");
    XLSX.writeFile(wb, "QuestionBank_Template.xlsx");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'xlsx') {
      setErrorMsg("Supported file format is .xlsx only.");
      setImportFile(null);
      return;
    }

    setImportFile(file);
    setErrorMsg("");
    setSuccessMsg("");
    setImportErrors([]);
    setParsedData([]);
    setImportStats(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
        
        if (rows.length === 0) {
          setImportErrors(["The selected spreadsheet is empty."]);
          return;
        }

        const headers = rows[0];
        const expectedHeaders = [
          "Training Program",
          "Category",
          "Difficulty",
          "Question (English)",
          "Question (Indonesia)",
          "Sample Answer (English)",
          "Sample Answer (Indonesia)",
          "Keywords"
        ];

        const isHeaderValid = expectedHeaders.every((h, i) => {
          return String(headers[i] || '').trim().toLowerCase() === h.toLowerCase();
        });

        if (!isHeaderValid) {
          setImportErrors(["Invalid template format. The columns must match the template exactly in order and name."]);
          return;
        }

        const activeProgramNames = allPrograms.map(p => p.name.toLowerCase().trim());
        const allowedCategories = ["general", "technical", "behavioral", "safety"];
        const allowedDifficulties = ["easy", "medium", "hard"];

        const errorsList: string[] = [];
        const validRows: any[] = [];

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0 || row.every(cell => cell === undefined || cell === null || String(cell).trim() === '')) {
            continue;
          }

          const rowNum = i + 1;
          const trainingProgram = String(row[0] || '').trim();
          const category = String(row[1] || '').trim();
          const difficulty = String(row[2] || '').trim();
          const questionText = String(row[3] || '').trim();
          const questionTextIn = String(row[4] || '').trim();
          const sampleAnswer = String(row[5] || '').trim();
          const sampleAnswerIn = String(row[6] || '').trim();
          const keywords = String(row[7] || '').trim();

          const rowErrors: string[] = [];

          if (!trainingProgram) rowErrors.push("Training Program is required");
          if (!category) rowErrors.push("Category is required");
          if (!difficulty) rowErrors.push("Difficulty is required");
          if (!questionText) rowErrors.push("Question (English) is required");
          if (!questionTextIn) rowErrors.push("Question (Indonesia) is required");
          if (!sampleAnswer) rowErrors.push("Sample Answer (English) is required");
          if (!sampleAnswerIn) rowErrors.push("Sample Answer (Indonesia) is required");
          if (!keywords) rowErrors.push("Keywords are required");

          if (trainingProgram && !activeProgramNames.includes(trainingProgram.toLowerCase())) {
            const match = allPrograms.find(p => p.name.toLowerCase().includes(trainingProgram.toLowerCase()) || trainingProgram.toLowerCase().includes(p.name.toLowerCase()));
            if (match) {
              rowErrors.push(`Unknown Training Program "${trainingProgram}". Use "${match.name}".`);
            } else {
              rowErrors.push(`Unknown Training Program "${trainingProgram}".`);
            }
          }

          if (category && !allowedCategories.includes(category.toLowerCase())) {
            rowErrors.push(`Unknown Category "${category}". Use: General, Technical, Behavioral, or Safety.`);
          }

          if (difficulty && !allowedDifficulties.includes(difficulty.toLowerCase())) {
            rowErrors.push(`Unknown Difficulty "${difficulty}". Use: Easy, Medium, or Hard.`);
          }

          if (rowErrors.length > 0) {
            errorsList.push(`Row ${rowNum}: ${rowErrors.join(", ")}.`);
          } else {
            validRows.push({
              trainingProgram,
              category,
              difficulty,
              questionText,
              questionTextIn,
              sampleAnswer,
              sampleAnswerIn,
              keywords
            });
          }
        }

        const totalRows = rows.length - 1;
        setImportStats({
          total: totalRows,
          valid: validRows.length,
          invalid: errorsList.length
        });

        if (errorsList.length > 0) {
          setImportErrors(errorsList);
        } else {
          setParsedData(validRows);
        }
      } catch (err) {
        console.error("Error reading excel file:", err);
        setImportErrors(["Could not parse Excel file. Please make sure the file is not corrupted."]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleConfirmImport = async () => {
    if (parsedData.length === 0) return;
    
    setImporting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/questions/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ questions: parsedData })
      });

      if (res.ok) {
        const result = await res.json();
        setImportResult({
          success: true,
          imported: result.importedCount,
          skipped: result.skippedCount,
          errors: 0
        });
        setSuccessMsg("Questions imported successfully!");
        fetchQuestions();
        resetImport();
        setShowImportSection(false);
      } else {
        const err = await res.json();
        setErrorMsg(err.error || "Failed to import questions.");
      }
    } catch {
      setErrorMsg("Connection error. Could not complete import.");
    } finally {
      setImporting(false);
    }
  };

  // Track expanded question IDs (to show sample answers)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Set initial program in form on mount
  useEffect(() => {
    if (allPrograms.length > 0 && !trainingProgramId) {
      setTrainingProgramId(allPrograms[0].id);
    }
  }, [allPrograms, trainingProgramId]);

  const fetchQuestions = useCallback(async () => {
    try {
      setIsLoading(true);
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
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Set default tab to current contextual program if active
  useEffect(() => {
    if (currentProgram) {
      setActiveTab(currentProgram.name);
    }
  }, [currentProgram]);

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
    if (!trainingProgramId || !questionText || !sampleAnswer || !keywords) {
      setErrorMsg("Please fill out all required fields.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      trainingProgramId,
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
    setTrainingProgramId(q.trainingProgramId);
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
    setTrainingProgramId(allPrograms.length > 0 ? allPrograms[0].id : "");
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
    : questions.filter(q => q.trainingProgram?.name === activeTab);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-display font-semibold uppercase tracking-widest text-center">Loading question templates...</p>
      </div>
    );
  }

  const tabs = ["All", ...allPrograms.map((p) => p.name)];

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
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setShowImportSection(!showImportSection);
                resetForm();
                resetImport();
                setImportResult(null);
              }}
              className="flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold border border-slate-800 text-slate-350 hover:text-white hover:bg-slate-900 transition-all shadow-md cursor-pointer"
            >
              <Upload className="h-4 w-4 text-primary" />
              <span>Import Questions</span>
            </button>
            <button
              onClick={() => {
                if (showAddForm) {
                  resetForm();
                } else {
                  setShowAddForm(true);
                  setShowImportSection(false);
                  resetImport();
                  setImportResult(null);
                }
              }}
              className="flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold text-background bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/10 hover:scale-[1.02] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{editingQuestionId ? "Cancel Edit" : "Add New Question"}</span>
            </button>
          </div>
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

      {/* IMPORT SUCCESS RESULT DISPLAY */}
      {isAdmin && importResult && (
        <div className="glass-panel p-6 rounded-2xl border border-success/30 bg-gradient-to-b from-slate-900/50 to-transparent space-y-4 animate-fade-in">
          <div className="flex items-center space-x-2 text-success">
            <CheckCircle className="h-5 w-5" />
            <h3 className="font-display font-bold text-lg text-white">Import Successful</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center max-w-md">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-900">
              <span className="text-xs text-muted-foreground block">Imported</span>
              <span className="text-xl font-bold text-success">{importResult.imported} Questions</span>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-900">
              <span className="text-xs text-muted-foreground block">Skipped</span>
              <span className="text-xl font-bold text-warning">{importResult.skipped}</span>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-900">
              <span className="text-xs text-muted-foreground block">Errors</span>
              <span className="text-xl font-bold text-destructive">{importResult.errors}</span>
            </div>
          </div>
          <button
            onClick={() => setImportResult(null)}
            className="py-1.5 px-4 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* IMPORT QUESTIONS BOX */}
      {isAdmin && showImportSection && (
        <div className="glass-panel p-6 rounded-2xl border border-primary/20 bg-gradient-to-b from-slate-900/50 to-transparent space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Import Questions via Excel</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Upload a .xlsx file containing questions to add them to the database.</p>
            </div>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-350 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Download Template</span>
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-800 border-dashed rounded-xl cursor-pointer bg-slate-950/40 hover:bg-slate-950/70 hover:border-slate-700 transition-all group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-slate-500 group-hover:text-primary transition-colors mb-2" />
                  <p className="text-xs text-slate-300">
                    <span className="font-semibold text-primary">Click to select file</span> or drag and drop
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">Excel file only (.xlsx)</p>
                </div>
                <input 
                  type="file" 
                  accept=".xlsx" 
                  onChange={handleFileChange}
                  className="hidden" 
                />
              </label>
            </div>

            {importFile && (
              <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-slate-300">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                  <span className="font-medium">{importFile.name}</span>
                  <span className="text-[10px] text-muted-foreground">({(importFile.size / 1024).toFixed(1)} KB)</span>
                </div>
                <button 
                  onClick={resetImport}
                  className="text-[10px] font-semibold text-destructive hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            {/* STATS PREVIEW */}
            {importStats && (
              <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-lg space-y-3">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Spreadsheet Summary</h4>
                <div className="grid grid-cols-3 gap-4 text-center text-xs">
                  <div className="p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-muted-foreground block text-[10px]">Total Rows</span>
                    <span className="font-bold text-white text-sm">{importStats.total}</span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-muted-foreground block text-[10px] text-emerald-500">Valid Rows</span>
                    <span className="font-bold text-emerald-500 text-sm">{importStats.valid}</span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850">
                    <span className="text-muted-foreground block text-[10px] text-destructive">Invalid Rows</span>
                    <span className="font-bold text-destructive text-sm">{importStats.invalid}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ERROR LIST */}
            {importErrors.length > 0 && (
              <div className="p-4 bg-destructive/5 border border-destructive/15 rounded-lg space-y-2">
                <div className="flex items-center space-x-1.5 text-xs text-destructive font-semibold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Validation Errors Found ({importErrors.length})</span>
                </div>
                <ul className="text-[11px] text-slate-350 list-disc list-inside max-h-40 overflow-y-auto space-y-1 scrollbar-thin">
                  {importErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
                <p className="text-[10px] text-muted-foreground italic">Please correct all errors in your Excel file and upload again.</p>
              </div>
            )}

            {/* PREVIEW TABLE */}
            {parsedData.length > 0 && importErrors.length === 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Questions Preview</h4>
                <div className="border border-slate-900 rounded-lg overflow-x-auto max-h-60 scrollbar-thin">
                  <table className="w-full text-left border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 font-bold border-b border-slate-900">
                        <th className="p-2.5">Program</th>
                        <th className="p-2.5">Category</th>
                        <th className="p-2.5">Diff</th>
                        <th className="p-2.5">Question (EN)</th>
                        <th className="p-2.5">Sample Answer (EN)</th>
                        <th className="p-2.5">Keywords</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-950 text-slate-300">
                      {parsedData.map((row, index) => (
                        <tr key={index} className="hover:bg-slate-950/20">
                          <td className="p-2.5 font-medium whitespace-nowrap">{row.trainingProgram}</td>
                          <td className="p-2.5">{row.category}</td>
                          <td className="p-2.5">{row.difficulty}</td>
                          <td className="p-2.5 max-w-xs truncate" title={row.questionText}>{row.questionText}</td>
                          <td className="p-2.5 max-w-xs truncate" title={row.sampleAnswer}>{row.sampleAnswer}</td>
                          <td className="p-2.5 max-w-xs truncate" title={row.keywords}>{row.keywords}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              onClick={() => {
                setShowImportSection(false);
                resetImport();
              }}
              className="py-2 px-4 rounded-lg text-xs font-semibold text-muted-foreground hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={importing || parsedData.length === 0 || importErrors.length > 0}
              className="py-2 px-5 rounded-lg text-xs font-semibold text-background bg-primary hover:bg-primary/95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {importing ? "Importing..." : "Confirm Import"}
            </button>
          </div>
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
                <label className="block text-xs font-semibold text-slate-350">Target Program</label>
                <select 
                  value={trainingProgramId} 
                  onChange={(e) => setTrainingProgramId(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                >
                  {allPrograms.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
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
                  className="py-2 px-4 rounded-lg text-xs font-semibold text-muted-foreground hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2 px-5 rounded-lg text-xs font-semibold text-background bg-primary hover:bg-primary/95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Saving..." : (editingQuestionId ? "Update Question" : "Save Question")}
                </button>
              </div>
            </div>

          </form>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex space-x-2 border-b border-[rgba(38,79,130,0.15)] pb-1.5 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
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
                      <span className="bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-semibold">
                        {q.trainingProgram?.name || "Unassigned"}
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
                          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all cursor-pointer"
                          title="Edit Question"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-destructive/20 text-muted-foreground hover:text-destructive transition-all cursor-pointer"
                          title="Delete Question"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => toggleExpand(q.id)}
                      className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all cursor-pointer"
                      title={isExpanded ? "Hide Answer Details" : "View Answer Details"}
                    >
                      {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* EXPANDABLE SECTION (KEYWORDS AND SAMPLE ANSWER) */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-855 space-y-3.5 page-fade-in">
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
                          <div className="font-semibold text-slate-355 flex items-center space-x-1">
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
            No questions found for the selected program.
          </div>
        )}
      </div>

    </div>
  );
}
