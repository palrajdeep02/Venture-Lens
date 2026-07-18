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
    <main className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-[#0F1B2B]">
      {/* Background aesthetic grid markings */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#5B7A99_1px,transparent_1px),linear-gradient(to_bottom,#5B7A99_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
      
      {/* Accent rings simulation */}
      <div className="absolute -top-64 -right-64 w-96 h-96 rounded-full border border-primary/10 pointer-events-none"></div>
      <div className="absolute -bottom-64 -left-64 w-96 h-96 rounded-full border border-secondary/10 pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-semibold text-primary tracking-wide mb-2">
            VENTURE LENS
          </h1>
          <p className="text-xs font-mono text-secondary uppercase tracking-widest">
            AI-POWERED BUSINESS FEASIBILITY SYSTEM
          </p>
        </div>

        <div className="border border-border rounded-lg bg-card p-8 shadow-2xl relative">
          {/* Subtle brass indicator in corner */}
          <div className="absolute top-0 right-4 h-[2px] w-12 bg-primary"></div>
          
          <SignupFormClient />
        </div>
      </div>
    </main>
  );
}
