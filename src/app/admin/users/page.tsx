"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Users, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  Shield, 
  UserCheck, 
  UserX, 
  Ban, 
  Trash2, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown,
  MoreVertical,
  Loader2
} from "lucide-react";

interface UserProfile {
  id: string;
  username: string;
  name: string;
  role: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy: string | null;
  lastLoginAt: string | null;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function AdminUsersPage() {
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const router = useRouter();

  // Page data states
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  // Filters and sorting states
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState(""); // local input for debounce/submit
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  // Selected user detail modal state
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // Confirmation modal states
  const [confirmAction, setConfirmAction] = useState<{
    type: "approve" | "reject" | "suspend" | "reactivate" | "role" | "delete";
    userId: string;
    userName: string;
    targetRole?: string;
  } | null>(null);

  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  // Route security check: redirect if not admin
  useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== "admin")) {
      router.push("/");
    }
  }, [authLoading, currentUser, router]);

  // Fetch users from API
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search,
        status: statusFilter,
        sortBy,
        sortOrder,
        page: page.toString(),
        limit: "10",
      });

      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setPagination(data.pagination);
      } else {
        console.error("Failed to load users");
      }
    } catch (e) {
      console.error("Error loading users:", e);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    if (currentUser?.role === "admin") {
      fetchUsers();
    }
  }, [currentUser, fetchUsers]);

  // Handle local search submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1); // reset to first page
  };

  // Handle Sort Change
  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  };

  // Perform Administrator API Actions
  const handleExecuteAction = async () => {
    if (!confirmAction) return;
    setActionSubmitting(true);
    setActionError("");

    const { type, userId, targetRole } = confirmAction;

    try {
      if (type === "delete") {
        const res = await fetch(`/api/admin/users?userId=${userId}`, {
          method: "DELETE",
        });

        if (res.ok) {
          if (selectedUser?.id === userId) setSelectedUser(null);
          setConfirmAction(null);
          fetchUsers();
        } else {
          const err = await res.json();
          setActionError(err.error || "Failed to delete user.");
        }
      } else {
        // Status/Role updates (PUT)
        const payload: any = { userId };
        if (type === "approve") payload.status = "ACTIVE";
        else if (type === "reject") payload.status = "REJECTED";
        else if (type === "suspend") payload.status = "SUSPENDED";
        else if (type === "reactivate") payload.status = "ACTIVE";
        else if (type === "role" && targetRole) payload.role = targetRole;

        const res = await fetch("/api/admin/users", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const updated = await res.json();
          // Update selected user view if open
          if (selectedUser?.id === userId) {
            setSelectedUser(updated);
          }
          setConfirmAction(null);
          fetchUsers();
        } else {
          const err = await res.json();
          setActionError(err.error || "Failed to update user.");
        }
      }
    } catch (e) {
      setActionError("Connection error. Please try again.");
    } finally {
      setActionSubmitting(false);
    }
  };

  if (authLoading || !currentUser || currentUser.role !== "admin") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground animate-pulse font-display uppercase tracking-widest font-semibold">Loading admin modules...</p>
      </div>
    );
  }

  // Get status badge colors
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-success/10 text-success border-success/20";
      case "PENDING":
        return "bg-warning/10 text-warning border-warning/20";
      case "REJECTED":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "SUSPENDED":
        return "bg-rose-500/10 text-rose-455 border-rose-500/20";
      default:
        return "bg-slate-800 text-slate-400 border-slate-700";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8 page-fade-in relative">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
              User Management
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Approve registered accounts, suspend access, manage roles, and review sailor activity.
          </p>
        </div>
      </div>

      {/* FILTER & SEARCH CONTROLS */}
      <div className="glass-panel p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md w-full relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or username..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-xs text-slate-200 placeholder-slate-600 transition-all"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg text-[10px] font-bold text-background bg-primary hover:bg-primary/90 transition-all cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 text-xs text-slate-350"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACTIVE">Active</option>
              <option value="REJECTED">Rejected</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

        </div>
      </div>

      {/* USER LIST TABLE */}
      <div className="glass-panel rounded-2xl border overflow-hidden">
        {loading ? (
          <div className="py-24 text-center">
            <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
            <p className="mt-3 text-xs text-muted-foreground animate-pulse uppercase tracking-wider font-semibold">Syncing crew profiles...</p>
          </div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/10 text-muted-foreground font-semibold">
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("name")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Name</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("username")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Username</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("createdAt")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Registration Date</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("status")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Status</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("lastLoginAt")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Last Login</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort("role")}>
                    <span className="flex items-center space-x-1.5">
                      <span>Role</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {users.map((item) => (
                  <tr 
                    key={item.id}
                    className="hover:bg-slate-900/15 transition-all group"
                  >
                    <td className="p-4 font-semibold text-white">
                      {item.name}
                    </td>
                    <td className="p-4 text-slate-350">
                      @{item.username}
                    </td>
                    <td className="p-4 text-muted-foreground flex items-center space-x-1 mt-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {item.lastLoginAt ? (
                        <span className="flex items-center space-x-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{new Date(item.lastLoginAt).toLocaleString()}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] italic text-slate-600">Never logged in</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${
                        item.role === "admin" 
                          ? "bg-primary/10 text-primary border-primary/20" 
                          : "bg-slate-950 text-slate-400 border-slate-800"
                      }`}>
                        {item.role}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => setSelectedUser(item)}
                        className="px-3 py-1.5 rounded-lg text-[10px] font-bold border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-900/50 transition-all cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center text-sm text-muted-foreground border border-dashed border-slate-850 rounded-2xl">
            No users found matching the filter criteria.
          </div>
        )}

        {/* PAGINATION FOOTER */}
        {!loading && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-slate-850 flex items-center justify-between gap-4 bg-[rgba(6,13,23,0.3)]">
            <span className="text-[10px] text-muted-foreground">
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
            </span>
            <div className="flex items-center space-x-1">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:border-slate-750 hover:bg-slate-900/30 transition-all disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    p === page
                      ? "bg-primary text-background border border-primary"
                      : "border border-slate-800 text-slate-400 hover:text-white hover:border-slate-750"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                disabled={page === pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:border-slate-750 hover:bg-slate-900/30 transition-all disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* USER DETAIL MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm page-fade-in">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-primary/10 overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-850 flex items-center justify-between bg-slate-900/10">
              <h3 className="font-display text-lg font-bold text-white flex items-center space-x-2">
                <Shield className="h-4.5 w-4.5 text-primary" />
                <span>Crew Profile Details</span>
              </h3>
              <button 
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-slate-800/40 border border-transparent transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              
              {/* Profile Card Summary */}
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-slate-950/60 border border-slate-850">
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-primary">
                  <Users className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <div className="font-display font-bold text-white text-base leading-tight">{selectedUser.name}</div>
                  <div className="text-xs text-muted-foreground">@{selectedUser.username}</div>
                </div>
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                
                <div className="space-y-1">
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">User Role</span>
                  <span className="font-semibold text-white">{selectedUser.role.toUpperCase()}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Access Status</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(selectedUser.status)}`}>
                    {selectedUser.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Registration Date</span>
                  <span className="text-slate-200">{new Date(selectedUser.createdAt).toLocaleString()}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Last Login Activity</span>
                  <span className="text-slate-200">
                    {selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString() : "Never logged in"}
                  </span>
                </div>

                {selectedUser.approvedBy && (
                  <>
                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Status Handled By</span>
                      <span className="text-slate-200">{selectedUser.approvedBy}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Handling Date</span>
                      <span className="text-slate-200">
                        {selectedUser.approvedAt ? new Date(selectedUser.approvedAt).toLocaleString() : "-"}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Action Operations Block */}
              <div className="pt-4 border-t border-slate-850 space-y-3.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">Administrative Actions</span>
                
                <div className="flex flex-wrap gap-2.5">
                  {/* PENDING ACTIONS */}
                  {selectedUser.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => setConfirmAction({ type: "approve", userId: selectedUser.id, userName: selectedUser.name })}
                        className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-success text-background hover:scale-[1.02] hover:shadow-lg hover:shadow-success/15 transition-all cursor-pointer"
                      >
                        <UserCheck className="h-4 w-4" />
                        <span>Approve User</span>
                      </button>

                      <button
                        onClick={() => setConfirmAction({ type: "reject", userId: selectedUser.id, userName: selectedUser.name })}
                        className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-destructive text-white hover:scale-[1.02] hover:shadow-lg hover:shadow-destructive/15 transition-all cursor-pointer"
                      >
                        <UserX className="h-4 w-4" />
                        <span>Reject User</span>
                      </button>
                    </>
                  )}

                  {/* ACTIVE ACTIONS */}
                  {selectedUser.status === "ACTIVE" && (
                    <button
                      onClick={() => setConfirmAction({ type: "suspend", userId: selectedUser.id, userName: selectedUser.name })}
                      className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-warning text-background hover:scale-[1.02] hover:shadow-lg hover:shadow-warning/15 transition-all cursor-pointer"
                    >
                      <Ban className="h-4 w-4" />
                      <span>Suspend Access</span>
                    </button>
                  )}

                  {/* SUSPENDED / REJECTED ACTIONS */}
                  {(selectedUser.status === "SUSPENDED" || selectedUser.status === "REJECTED") && (
                    <button
                      onClick={() => setConfirmAction({ type: "reactivate", userId: selectedUser.id, userName: selectedUser.name })}
                      className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-success text-background hover:scale-[1.02] hover:shadow-lg hover:shadow-success/15 transition-all cursor-pointer"
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Reactivate Access</span>
                    </button>
                  )}

                  {/* ROLE MODIFICATION (Toggle) */}
                  <button
                    onClick={() => setConfirmAction({ 
                      type: "role", 
                      userId: selectedUser.id, 
                      userName: selectedUser.name,
                      targetRole: selectedUser.role === "admin" ? "user" : "admin" 
                    })}
                    className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold border border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                  >
                    <Shield className="h-4 w-4 text-primary" />
                    <span>Change to {selectedUser.role === "admin" ? "User" : "Admin"}</span>
                  </button>

                  {/* DELETE USER (Only if not current user) */}
                  {selectedUser.id !== currentUser.id && (
                    <button
                      onClick={() => setConfirmAction({ type: "delete", userId: selectedUser.id, userName: selectedUser.name })}
                      className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold border border-destructive/20 text-destructive hover:bg-destructive/10 hover:border-destructive/30 transition-all ml-auto cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG MODAL */}
      {confirmAction && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm page-fade-in">
          <div className="w-full max-w-sm glass-panel rounded-2xl border border-destructive/10 p-6 space-y-6 shadow-2xl">
            
            {/* Modal Head */}
            <div className="text-center space-y-3">
              <div className={`mx-auto inline-flex p-3 rounded-full border ${
                confirmAction.type === "delete" || confirmAction.type === "reject"
                  ? "bg-destructive/10 border-destructive/20 text-destructive"
                  : "bg-warning/10 border-warning/20 text-warning"
              }`}>
                {confirmAction.type === "delete" ? <Trash2 className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
              </div>
              <h3 className="font-display font-bold text-white text-base">Confirm Admin Action</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Are you sure you want to <strong>{confirmAction.type === "role" ? `change role of ${confirmAction.userName} to ${confirmAction.targetRole}` : `${confirmAction.type} ${confirmAction.userName}`}</strong>? 
                This action will modify application permissions immediately.
              </p>
            </div>

            {/* Error messaging */}
            {actionError && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive text-center font-medium">
                {actionError}
              </div>
            )}

            {/* Actions Footer */}
            <div className="flex space-x-3">
              <button
                disabled={actionSubmitting}
                onClick={() => {
                  setConfirmAction(null);
                  setActionError("");
                }}
                className="w-1/2 py-2.5 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900 transition-all disabled:opacity-40 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={actionSubmitting}
                onClick={handleExecuteAction}
                className={`w-1/2 py-2.5 rounded-xl text-xs font-bold text-background hover:scale-[1.01] transition-all disabled:opacity-40 flex items-center justify-center space-x-1.5 cursor-pointer ${
                  confirmAction.type === "delete" || confirmAction.type === "reject"
                    ? "bg-destructive text-white hover:shadow-lg hover:shadow-destructive/15"
                    : "bg-primary text-background hover:shadow-lg hover:shadow-primary/15"
                }`}
              >
                {actionSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Confirm</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
