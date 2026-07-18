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
    <div className="flex flex-col min-h-screen bg-[#0F1B2B] relative">
      {/* Background grid markings */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#5B7A99_1px,transparent_1px),linear-gradient(to_bottom,#5B7A99_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

      <Navigation />

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-8 z-10">
        <NewReportForm />
      </main>
    </div>
  );
}
