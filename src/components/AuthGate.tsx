"use client";

import { useAuth } from "@/contexts/AuthContext";
import { usePathname } from "next/navigation";
import { Clock, XCircle, Ban, LogOut, MessageCircle, Loader2 } from "lucide-react";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();

  // If loading auth state, show a clean loading spinner
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32 w-full">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-xs text-muted-foreground animate-pulse uppercase tracking-widest font-semibold font-display">
          Verifying credentials...
        </p>
      </div>
    );
  }

  // Always allow access to the login page
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // Intercept access if user is logged in but status is not ACTIVE
  if (user && user.status !== "ACTIVE") {
    let title = "Account Pending Approval";
    let message = "Your account has been registered successfully, but it has not been activated yet. Please contact the administrator to activate your account.";
    let Icon = Clock;
    let statusStyle = "text-warning border-warning/20 bg-warning/5 shadow-[0_0_20px_rgba(245,158,11,0.15)]";
    let textGlow = "glow-text-primary text-warning";

    if (user.status === "REJECTED") {
      title = "Registration Rejected";
      message = "Your registration request has been rejected. Please contact the administrator for further information.";
      Icon = XCircle;
      statusStyle = "text-destructive border-destructive/20 bg-destructive/5 shadow-[0_0_20px_rgba(239,68,68,0.15)]";
      textGlow = "text-destructive";
    } else if (user.status === "SUSPENDED") {
      title = "Account Suspended";
      message = "Your account has been suspended. Please contact the administrator.";
      Icon = Ban;
      statusStyle = "text-destructive border-destructive/20 bg-destructive/5 shadow-[0_0_20px_rgba(239,68,68,0.15)]";
      textGlow = "text-destructive";
    }

    const waLink = "https://api.whatsapp.com/send/?phone=6281241248191&text=Hi%20Acil,%20I%20registered%20on%20your%20app.%20Please%20accept%20me.";

    return (
      <div className="flex-1 flex items-center justify-center px-4 py-20 w-full page-fade-in">
        <div className="w-full max-w-md space-y-8 text-center">
          
          {/* Status Badge Icon */}
          <div className={`inline-flex p-5 rounded-3xl border transition-all duration-300 hover:scale-105 ${statusStyle}`}>
            <Icon className="h-10 w-10" />
          </div>

          {/* Alert Header */}
          <div className="space-y-3">
            <h1 className={`font-display text-3xl font-extrabold tracking-tight ${textGlow}`}>
              {title}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {message}
            </p>
          </div>

          {/* Action Box */}
          <div className="glass-panel p-6 rounded-2xl border border-primary/10 bg-gradient-to-b from-slate-900/40 to-transparent space-y-4">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center space-x-2.5 py-3.5 px-4 rounded-xl text-sm font-bold text-background bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/10 hover:scale-[1.01] transition-all duration-300 cursor-pointer"
            >
              <MessageCircle className="h-4.5 w-4.5" />
              <span>Contact Administrator via WhatsApp</span>
            </a>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 border border-slate-800 hover:border-destructive/20 transition-all duration-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out / Use Another Account</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  return <>{children}</>;
}
