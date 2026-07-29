"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ship, History, Database, LayoutDashboard, LogOut, LogIn, User, Headphones, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/listening", label: "Listening Practice", icon: Headphones },
    { href: "/history", label: "History", icon: History },
    { href: "/questions", label: "Question Bank", icon: Database },
  ];

  const activeNavItems = [
    ...navItems,
    ...(user?.role === "admin" ? [{ href: "/admin/users", label: "User Management", icon: Users }] : [])
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[rgba(38,79,130,0.3)] bg-[rgba(6,13,23,0.7)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary text-background shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
            <Ship className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg leading-tight bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
              Cruise Coach
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest leading-none mt-0.5">
              Interview Simulator
            </span>
          </div>
        </Link>

        <div className="flex items-center space-x-4">
          {/* NAVIGATION */}
          {user && (
            <nav className="flex space-x-1 sm:space-x-2">
              {activeNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-[rgba(0,229,255,0.1)] to-[rgba(59,130,246,0.1)] text-primary border border-[rgba(0,229,255,0.2)] shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-[rgba(255,255,255,0.03)] border border-transparent"
                    }`}
                  >
                    <Icon className={`h-4.5 w-4.5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* USER SECTION */}
          {!isLoading && (
            <>
              {user ? (
                <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold text-slate-300 flex items-center gap-1.5">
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
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all"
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
            </>
          )}
        </div>
      </div>
    </header>
  );
}
