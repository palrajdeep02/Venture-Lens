import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import SignupFormClient from "./signup-form-client";

export default async function SignupPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-[#07040A]">
      {/* Background aesthetic neon blur nebulas */}
      <div className="absolute -top-[10%] -left-[10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none animate-float-slow"></div>
      <div className="absolute -bottom-[10%] -right-[10%] w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] rounded-full bg-secondary/15 blur-[140px] pointer-events-none animate-float-slower"></div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black bg-gradient-to-r from-primary via-[#C084FC] to-secondary bg-clip-text text-transparent tracking-tight mb-2">
            VENTURE LENS
          </h1>
          <p className="text-[10px] font-mono text-secondary-foreground/60 uppercase tracking-widest">
            AI-POWERED STARTUP FEASIBILITY SYSTEM
          </p>
        </div>

        <div className="glass-panel p-8 rounded-2xl relative">
          {/* Subtle neon glowing accent stripe in corner */}
          <div className="absolute top-0 right-6 h-[3px] w-16 bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_15px_rgba(217,70,239,0.5)]"></div>
          
          <SignupFormClient />
        </div>
      </div>
    </main>
  );
}
