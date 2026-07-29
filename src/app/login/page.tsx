"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Ship, Loader2, User, Lock, UserPlus, LogIn, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const { login, register, isLoading: authLoading } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isRegistrationSuccess, setIsRegistrationSuccess] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    let result: string | null;
    if (isRegisterMode) {
      if (!name.trim()) {
        setError("Please enter your full name.");
        setIsSubmitting(false);
        return;
      }
      result = await register(username, password, name);
    } else {
      result = await login(username, password);
    }

    if (result) {
      setError(result);
    } else if (isRegisterMode) {
      setIsRegistrationSuccess(true);
      setName("");
      setUsername("");
      setPassword("");
    }
    setIsSubmitting(false);
  };

  if (authLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-16 page-fade-in">
      <div className="w-full max-w-md space-y-8">

        {/* Logo & Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-secondary text-background shadow-lg shadow-primary/20">
            <Ship className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
              {isRegisterMode ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isRegisterMode
                ? "Register to start your cruise interview preparation journey."
                : "Sign in to continue your interview training."}
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="glass-panel p-8 rounded-2xl border border-primary/15 bg-gradient-to-b from-slate-900/50 to-transparent">
          {isRegistrationSuccess ? (
            <div className="space-y-6 text-center py-4 page-fade-in">
              <div className="inline-flex p-3.5 rounded-2xl bg-success/10 text-success border border-success/15 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div className="space-y-2.5">
                <h3 className="font-display text-lg font-bold text-white">Registration Successful</h3>
                <p className="text-xs text-muted-foreground leading-relaxed px-1">
                  Your account has been created successfully. Your account is currently waiting for administrator approval before it can be used.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsRegistrationSuccess(false);
                  setIsRegisterMode(false);
                  setError("");
                }}
                className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl text-sm font-bold text-background bg-gradient-to-r from-primary to-accent hover:scale-[1.01] shadow-lg shadow-primary/15 transition-all duration-200 cursor-pointer"
              >
                <span>Sign In Now</span>
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name field (register only) */}
                {isRegisterMode && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-350">Full Name</label>
                    <div className="relative">
                      <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Please enter your full name"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-sm text-slate-200 placeholder-slate-600"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Username */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-350">Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-sm text-slate-200 placeholder-slate-600"
                      required
                      minLength={3}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-350">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-primary/45 focus:ring-1 focus:ring-primary/25 text-sm text-slate-200 placeholder-slate-600"
                      required
                      minLength={4}
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium">
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl text-sm font-bold text-background bg-gradient-to-r from-primary to-accent hover:scale-[1.01] shadow-lg shadow-primary/15 transition-all duration-200 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      <span>{isRegisterMode ? "Creating account..." : "Signing in..."}</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4.5 w-4.5" />
                      <span>{isRegisterMode ? "Create Account" : "Sign In"}</span>
                    </>
                  )}
                </button>
              </form>

              {/* Toggle */}
              <div className="mt-6 pt-5 border-t border-slate-800 text-center">
                <p className="text-xs text-muted-foreground">
                  {isRegisterMode ? "Already have an account?" : "Don\u2019t have an account?"}
                  <button
                    onClick={() => {
                      setIsRegisterMode(!isRegisterMode);
                      setError("");
                    }}
                    className="ml-1.5 text-primary font-semibold hover:text-primary/80 transition-colors cursor-pointer"
                  >
                    {isRegisterMode ? "Sign In" : "Create one"}
                  </button>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
