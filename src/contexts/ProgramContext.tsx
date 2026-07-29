"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";

export interface TrainingProgram {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

interface ProgramContextType {
  currentProgram: TrainingProgram | null;
  allPrograms: TrainingProgram[];
  isLoading: boolean;
  selectProgram: (id: string) => void;
  setDefaultProgram: (id: string) => Promise<boolean>;
}

const ProgramContext = createContext<ProgramContextType>({
  currentProgram: null,
  allPrograms: [],
  isLoading: true,
  selectProgram: () => {},
  setDefaultProgram: async () => false,
});

export function useProgram() {
  return useContext(ProgramContext);
}

export function ProgramProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [currentProgram, setCurrentProgram] = useState<TrainingProgram | null>(null);
  const [allPrograms, setAllPrograms] = useState<TrainingProgram[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load programs
  useEffect(() => {
    async function loadPrograms() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/programs");
        if (res.ok) {
          const activePrograms: TrainingProgram[] = await res.json();
          setAllPrograms(activePrograms);

          if (activePrograms.length > 0) {
            // Resolution precedence:
            // 1. Session Storage (active selection in tab session)
            const savedId = sessionStorage.getItem("selectedProgramId");
            if (savedId) {
              const matched = activePrograms.find((p) => p.id === savedId);
              if (matched) {
                setCurrentProgram(matched);
                setIsLoading(false);
                return;
              }
            }

            // 2. User preference (default program from DB user profile)
            if (user && user.defaultTrainingProgramId) {
              const matched = activePrograms.find((p) => p.id === user.defaultTrainingProgramId);
              if (matched) {
                setCurrentProgram(matched);
                setIsLoading(false);
                return;
              }
            }

            // 3. Fallback to first available active program
            setCurrentProgram(activePrograms[0]);
          }
        }
      } catch (e) {
        console.error("Error loading programs context:", e);
      } finally {
        setIsLoading(false);
      }
    }

    if (user && user.status === "ACTIVE") {
      loadPrograms();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const selectProgram = useCallback((id: string) => {
    const matched = allPrograms.find((p) => p.id === id);
    if (matched) {
      setCurrentProgram(matched);
      sessionStorage.setItem("selectedProgramId", id);
    }
  }, [allPrograms]);

  const setDefaultProgram = useCallback(async (id: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/default-program", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: id }),
      });

      if (res.ok) {
        // If the user's default program was successfully saved in the DB, 
        // we can also update their cached preference.
        if (user) {
          user.defaultTrainingProgramId = id;
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to persist default program:", e);
      return false;
    }
  }, [user]);

  return (
    <ProgramContext.Provider value={{ currentProgram, allPrograms, isLoading, selectProgram, setDefaultProgram }}>
      {children}
    </ProgramContext.Provider>
  );
}
