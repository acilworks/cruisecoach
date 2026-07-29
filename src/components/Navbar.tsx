"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ship, History, Database, LayoutDashboard, LogOut, LogIn, User, Headphones, Users, GraduationCap, ChevronDown, Check, Star, Loader2, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useProgram } from "@/contexts/ProgramContext";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();
  const { currentProgram, allPrograms, selectProgram, setDefaultProgram } = useProgram();
  const [isProgramDropdownOpen, setIsProgramDropdownOpen] = useState(false);
  const [defaultSavingId, setDefaultSavingId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/listening", label: "Listening Practice", icon: Headphones },
    { href: "/history", label: "History", icon: History },
    { href: "/questions", label: "Question Bank", icon: Database },
  ];

  const activeNavItems = [
    ...navItems,
    ...(user?.role === "admin" ? [
      { href: "/admin/users", label: "User Management", icon: Users },
      { href: "/admin/programs", label: "Training Programs", icon: GraduationCap }
    ] : [])
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[rgba(38,79,130,0.25)] bg-[rgba(6,13,23,0.75)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* LOGO (LEFT) */}
        <Link href="/" className="flex items-center space-x-2.5 group shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary text-background shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
            <Ship className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg leading-tight bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
              CIC
            </span>
          </div>
        </Link>

        {/* CENTER NAVIGATION (DESKTOP ONLY - lg:flex) */}
        {user && (
          <nav className="hidden lg:flex items-center space-x-1.5 flex-1 justify-center">
            {activeNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                    ? "bg-gradient-to-r from-[rgba(0,229,255,0.1)] to-[rgba(59,130,246,0.1)] text-primary border border-[rgba(0,229,255,0.2)] shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-[rgba(255,255,255,0.03)] border border-transparent"
                    }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* RIGHT AREA ACTIONS (DESKTOP & MOBILE) */}
        <div className="flex items-center space-x-3 shrink-0">
          {/* PROGRAM SELECTOR DROPDOWN */}
          {user && user.status === "ACTIVE" && currentProgram && (
            <div className="relative">
              <button
                onClick={() => setIsProgramDropdownOpen(!isProgramDropdownOpen)}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-350 hover:text-white bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer select-none"
              >
                <GraduationCap className="h-4.5 w-4.5 text-primary" />
                <span className="max-w-[120px] truncate hidden sm:inline">{currentProgram.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {isProgramDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProgramDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-800 bg-slate-950/95 backdrop-blur-md shadow-2xl p-2 z-50 space-y-1 page-fade-in">
                    <div className="px-3 py-1.5 text-[9px] uppercase tracking-wider font-extrabold text-muted-foreground border-b border-slate-900 mb-1">
                      Select Training Program
                    </div>
                    {allPrograms.map((p) => {
                      const isSelected = p.id === currentProgram.id;
                      const isDefault = p.id === user?.defaultTrainingProgramId;
                      const isSaving = defaultSavingId === p.id;

                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${isSelected
                            ? "bg-primary/10 text-primary border border-primary/10"
                            : "text-slate-350 hover:bg-slate-900/60 hover:text-white border border-transparent"
                            }`}
                        >
                          <button
                            onClick={() => {
                              selectProgram(p.id);
                              setIsProgramDropdownOpen(false);
                            }}
                            className="flex-1 text-left truncate cursor-pointer pr-2 text-xs font-medium"
                            title={p.description || p.name}
                          >
                            {p.name}
                          </button>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                            <button
                              onClick={async () => {
                                if (isSaving) return;
                                setDefaultSavingId(p.id);
                                await setDefaultProgram(p.id);
                                setDefaultSavingId(null);
                              }}
                              className={`p-1 rounded hover:bg-slate-800 transition-all cursor-pointer ${isDefault
                                ? "text-amber-400"
                                : "text-slate-600 hover:text-amber-400/80"
                                }`}
                              title={isDefault ? "Preferred default program" : "Set as default program"}
                            >
                              {isSaving ? (
                                <Loader2 className="h-3 w-3 animate-spin text-amber-400" />
                              ) : (
                                <Star className={`h-3 w-3 ${isDefault ? "fill-amber-400" : ""}`} />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* USER PROFILE INFO (DESKTOP ONLY - lg:flex) */}
          {!isLoading && (
            <div className="hidden lg:flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      {user.name}
                      {user.role === "admin" && (
                        <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                          Admin
                        </span>
                      )}
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all cursor-pointer"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold text-background bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/10"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          )}

          {/* HAMBURGER MENU TOGGLE BUTTON (MOBILE ONLY - lg:hidden) */}
          {user && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 lg:hidden rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {/* MOBILE MENU DRAWER OVERLAY (lg:hidden) */}
      {user && isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[rgba(38,79,130,0.2)] bg-slate-950/95 backdrop-blur-lg px-4 py-5 space-y-4 shadow-2xl page-fade-in absolute w-full left-0 z-30">
          <nav className="flex flex-col space-y-1">
            {activeNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive
                    ? "bg-gradient-to-r from-[rgba(0,229,255,0.1)] to-[rgba(59,130,246,0.1)] text-primary border border-[rgba(0,229,255,0.2)] shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/60 border border-transparent"
                    }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-900 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white leading-none flex items-center gap-1.5">
                  {user.name}
                  {user.role === "admin" && (
                    <span className="text-[8px] font-extrabold text-primary bg-primary/10 border border-primary/20 px-1 py-0.5 rounded uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5 capitalize">{user.role} account</span>
              </div>
            </div>
            
            <button
              onClick={() => {
                logout();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-semibold text-destructive bg-destructive/10 border border-destructive/20 hover:bg-destructive/20 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
