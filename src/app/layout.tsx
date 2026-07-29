import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProgramProvider } from "@/contexts/ProgramContext";
import AuthGate from "@/components/AuthGate";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cruise Interview Coach",
  description: "AI-Powered Galley Job Interview Simulator for Cook Helpers, Galley Utilities, and Kitchen Stewards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-background text-foreground antialiased selection:bg-primary/30 selection:text-white">
        <AuthProvider>
          <AuthGate>
            <ProgramProvider>
              <Navbar />
              <main className="flex-1 flex flex-col">
                {children}
              </main>

              {/* Footnote */}
              <footer className="py-6 border-t border-[rgba(38,79,130,0.15)] text-center text-xs text-muted-foreground bg-[rgba(6,13,23,0.4)]">
                <div className="max-w-7xl mx-auto px-4">
                  Cruise Interview Coach &copy; {new Date().getFullYear()} &bull; A project by <a href="https://acil.space">Acil Works.</a>
                </div>
              </footer>
            </ProgramProvider>
          </AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
