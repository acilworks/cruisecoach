"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { 
  GraduationCap, 
  Plus, 
  Pencil, 
  Archive, 
  CheckCircle, 
  XCircle, 
  Loader2,
  FolderOpen
} from "lucide-react";

interface Program {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isArchived: boolean;
  createdAt: string;
  _count: {
    questions: number;
  };
}

export default function AdminProgramsDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals / forms
  const [showForm, setShowForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Auth Gating
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "admin") {
        router.push("/");
      }
    }
  }, [authLoading, user, router]);

  const fetchPrograms = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/programs");
      if (res.ok) {
        const data = await res.json();
        setPrograms(data);
      } else {
        setErrorMsg("Failed to retrieve programs.");
      }
    } catch {
      setErrorMsg("Error fetching training programs.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchPrograms();
    }
  }, [user]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Program name is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      id: editingProgram?.id,
      name,
      description,
    };

    try {
      const url = "/api/admin/programs";
      const method = editingProgram ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccessMsg(editingProgram ? "Program updated successfully!" : "Program created successfully!");
        closeForm();
        fetchPrograms();
      } else {
        const data = await res.json();
        setErrorMsg(data.error || "Failed to save program.");
      }
    } catch {
      setErrorMsg("Network error. Could not save program.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (program: Program) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/programs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: program.id,
          isActive: !program.isActive,
        }),
      });

      if (res.ok) {
        setSuccessMsg(`Program status updated successfully.`);
        fetchPrograms();
      } else {
        const data = await res.json();
        setErrorMsg(data.error || "Failed to update status.");
      }
    } catch {
      setErrorMsg("Network error.");
    }
  };

  const handleArchiveProgram = async (program: Program) => {
    if (!window.confirm(`Are you sure you want to archive "${program.name}"? Active students will no longer see it, but existing interview session records will be kept.`)) {
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/programs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: program.id,
          isArchived: true,
          isActive: false, // deactivate on archive
        }),
      });

      if (res.ok) {
        setSuccessMsg(`Program "${program.name}" has been archived.`);
        fetchPrograms();
      } else {
        const data = await res.json();
        setErrorMsg(data.error || "Failed to archive program.");
      }
    } catch {
      setErrorMsg("Network error.");
    }
  };

  const startEdit = (program: Program) => {
    setEditingProgram(program);
    setName(program.name);
    setDescription(program.description || "");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProgram(null);
    setName("");
    setDescription("");
  };

  if (isLoading || authLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-display font-semibold uppercase tracking-widest text-center">Loading Admin Panel...</p>
      </div>
    );
  }

  // Filter archived programs out from standard display
  const displayPrograms = programs.filter(p => !p.isArchived);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8 page-fade-in">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
              Training Program Management
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Manage the list of training programs. Active programs are listed in the student selector.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold text-background bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/10 hover:scale-[1.02] cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Create Program</span>
        </button>
      </div>

      {/* ALERT BOXES */}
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

      {/* FORM DIALOG / DRAWER FOR CREATE/EDIT */}
      {showForm && (
        <div className="glass-panel p-6 rounded-2xl border border-primary/20 bg-gradient-to-b from-slate-900/50 to-transparent">
          <h3 className="font-display font-bold text-lg text-white mb-4">
            {editingProgram ? `Edit Program: ${editingProgram.name}` : "Create New Training Program"}
          </h3>
          
          <form onSubmit={handleFormSubmit} className="space-y-4 max-w-xl">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-350">Program Name</label>
              <input
                type="text"
                placeholder="e.g. Bar Waiter, Galley Steward"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-350">Description</label>
              <textarea
                placeholder="Describe the focus area, targets, and content of this program..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full h-24 p-3 rounded-lg bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 resize-none"
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={closeForm}
                className="py-2 px-4 rounded-lg text-xs font-semibold text-muted-foreground hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="py-2 px-5 rounded-lg text-xs font-semibold text-background bg-primary hover:bg-primary/95 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Saving..." : "Save Program"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PROGRAMS TABLE LIST */}
      <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                <th className="px-6 py-4">Program Name</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Questions Seeding</th>
                <th className="px-6 py-4 text-center">Created At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {displayPrograms.length > 0 ? (
                displayPrograms.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/10 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">
                      {p.name}
                    </td>
                    <td className="px-6 py-4 max-w-sm truncate text-muted-foreground">
                      {p.description || "-"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer transition-all ${
                          p.isActive
                            ? "bg-success/5 border-success/20 text-success hover:bg-success/15"
                            : "bg-warning/5 border-warning/20 text-warning hover:bg-warning/15"
                        }`}
                        title="Click to toggle active status"
                      >
                        {p.isActive ? (
                          <>
                            <CheckCircle className="h-3 w-3" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-slate-200">
                      {p._count?.questions || 0} questions
                    </td>
                    <td className="px-6 py-4 text-center text-[10px] text-muted-foreground">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 shrink-0 whitespace-nowrap">
                      <button
                        onClick={() => startEdit(p)}
                        className="p-1.5 rounded bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-primary/20 text-muted-foreground hover:text-primary transition-all cursor-pointer"
                        title="Edit Details"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleArchiveProgram(p)}
                        className="p-1.5 rounded bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-destructive/20 text-muted-foreground hover:text-destructive transition-all cursor-pointer"
                        title="Archive Program"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <FolderOpen className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                    <span>No training programs found. Create one to begin.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
