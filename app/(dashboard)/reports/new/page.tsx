import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Navigation } from "@/components/navigation";
import NewReportForm from "./new-report-form";

export default async function NewReportPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#07040A] relative overflow-hidden">
      {/* Background aesthetic neon blur nebulas */}
      <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-primary/5 blur-[100px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none animate-float-slower"></div>

      <Navigation />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 z-10">
        <NewReportForm />
      </main>
    </div>
  );
}
