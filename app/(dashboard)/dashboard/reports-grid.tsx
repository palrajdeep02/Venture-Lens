"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Trash2, ExternalLink, Calendar, Users, Globe, Coins, FileSpreadsheet } from "lucide-react";
import { FocusDial } from "@/components/focus-dial";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Define TypeScript type matching our reports table structure
type Report = {
  id: string;
  userId: string;
  ideaText: string;
  market: string;
  audience: string;
  budget: string | null;
  feasibilityScore: number;
  marketDemand: string;
  competition: string;
  risks: any;
  verdict: string;
  createdAt: Date;
};

type ReportsGridProps = {
  initialReports: Report[];
};

export default function ReportsGrid({ initialReports }: ReportsGridProps) {
  const router = useRouter();
  const [reportsList, setReportsList] = useState<Report[]>(initialReports);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setReportToDelete(id);
  };

  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/reports/${reportToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to delete report");
      } else {
        toast.success("Operational reading purged successfully");
        setReportsList(prev => prev.filter(r => r.id !== reportToDelete));
        router.refresh();
      }
    } catch (err) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsDeleting(false);
      setReportToDelete(null);
    }
  };

  if (reportsList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center glass-panel border-dashed border-[#A855F7]/30 p-16 rounded-3xl text-center bg-card/10">
        {/* Dimmed dial graphic representing empty state */}
        <div className="opacity-15 mb-6 transform scale-75">
          <FocusDial score={0} size={140} showLabel={false} />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-1">No Readings Logged</h3>
        <p className="text-xs text-muted-foreground/80 font-mono max-w-sm mb-6">
          THE ANALYSIS REGISTER IS CURRENTLY VACANT. INITIATE A NEW EVALUATION INTAKE.
        </p>
        <Link href="/reports/new">
          <Button className="bg-gradient-to-r from-primary to-secondary hover:shadow-[0_0_20px_rgba(217,70,239,0.3)] text-primary-foreground font-mono text-xs font-bold tracking-widest uppercase py-2.5 px-6 rounded-xl cursor-pointer">
            RUN SYSTEM TEST
          </Button>
        </Link>
      </div>
    );
  }

  // Calculate statistics
  const avgScore = Math.round(
    reportsList.reduce((acc, r) => acc + r.feasibilityScore, 0) / reportsList.length
  );

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] group hover:border-[#D946EF]/30 transition-all duration-300">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-[#D946EF]/10 blur-2xl group-hover:bg-[#D946EF]/20 transition-all duration-300"></div>
          
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground/80 uppercase">
                Registry Size
              </span>
              <h4 className="text-4xl font-black text-foreground mt-2 tracking-tight group-hover:scale-105 transition-transform duration-300">
                {String(reportsList.length).padStart(3, "0")}
              </h4>
            </div>
            <div className="p-3 rounded-xl bg-[#D946EF]/10 border border-[#D946EF]/20 text-[#D946EF] shadow-[0_0_15px_rgba(217,70,239,0.1)]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground/60 mt-4 uppercase">
            Active evaluation readings
          </span>
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] group hover:border-[#06B6D4]/30 transition-all duration-300">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-[#06B6D4]/10 blur-2xl group-hover:bg-[#06B6D4]/20 transition-all duration-300"></div>
          
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground/80 uppercase">
                Composite Rating
              </span>
              <h4 className="text-4xl font-black bg-gradient-to-r from-primary to-[#C084FC] bg-clip-text text-transparent mt-2 tracking-tight group-hover:scale-105 transition-transform duration-300">
                {avgScore}%
              </h4>
            </div>
            <div className="p-3 rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/20 text-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.1)]">
              <Coins className="h-5 w-5" />
            </div>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground/60 mt-4 uppercase">
            Mean feasibility score
          </span>
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] group hover:border-[#10B981]/30 transition-all duration-300">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-[#10B981]/10 blur-2xl group-hover:bg-[#10B981]/20 transition-all duration-300"></div>
          
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground/80 uppercase">
                Scan Quality
              </span>
              <h4 className="text-4xl font-black text-emerald-400 mt-2 tracking-tight group-hover:scale-105 transition-transform duration-300">
                OPTIMAL
              </h4>
            </div>
            <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/20 text-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <Globe className="h-5 w-5" />
            </div>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground/60 mt-4 uppercase">
            System running at capacity
          </span>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportsList.map(report => {
          // Truncate idea text
          const truncatedIdea =
            report.ideaText.length > 140
              ? `${report.ideaText.substring(0, 140).trim()}...`
              : report.ideaText;

          return (
            <Card
              key={report.id}
              className="glass-panel hover:bg-[#150F24]/30 hover:border-primary/35 transition-all duration-300 relative group rounded-2xl border border-white/5 overflow-hidden flex flex-col"
            >
              {/* Dial showcase container (Top section like marketplace art thumbnail) */}
              <div className="relative h-36 w-full bg-[#10091C]/70 flex items-center justify-center overflow-hidden border-b border-white/5">
                {/* Radial glow matches rating color */}
                <div className={`absolute w-28 h-28 rounded-full blur-[25px] opacity-20 ${
                  report.feasibilityScore >= 70 ? "bg-emerald-500" : report.feasibilityScore >= 40 ? "bg-amber-500" : "bg-red-500"
                }`}></div>
                <div className="z-10 group-hover:scale-110 transition-transform duration-300">
                  <FocusDial score={report.feasibilityScore} size={95} showLabel={true} />
                </div>
                {/* Date label in top corner */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#07040C]/60 text-[9px] font-mono text-muted-foreground/90 border border-white/5 flex items-center gap-1">
                  <Calendar className="h-2.5 w-2.5 text-primary" />
                  <span>{formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}</span>
                </div>
                {/* Purge button floating in top right */}
                <button
                  onClick={e => handleDeleteClick(report.id, e)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#07040C]/60 text-muted-foreground hover:text-[#EF4444] hover:bg-[#EF4444]/10 border border-white/5 transition-colors cursor-pointer"
                  aria-label="Purge"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Card Body */}
              <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <CardTitle className="text-base font-black text-foreground line-clamp-1 tracking-tight">
                    {report.ideaText}
                  </CardTitle>

                  <p className="text-xs text-muted-foreground/90 font-mono leading-relaxed line-clamp-2 italic">
                    &ldquo;{truncatedIdea}&rdquo;
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Metadata Row */}
                  <div className="grid grid-cols-2 gap-2 border-t border-border/20 pt-3.5 text-[9px] font-mono text-muted-foreground/80">
                    <div className="flex items-center gap-1.5 bg-[#0C0617]/50 py-1.5 px-2.5 rounded-lg border border-white/5">
                      <Globe className="h-3 w-3 text-secondary" />
                      <span className="truncate">{report.market}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-[#0C0617]/50 py-1.5 px-2.5 rounded-lg border border-white/5">
                      <Users className="h-3 w-3 text-primary" />
                      <span className="truncate">{report.audience}</span>
                    </div>
                    {report.budget && (
                      <div className="flex items-center gap-1.5 bg-[#0C0617]/50 py-1.5 px-2.5 rounded-lg border border-white/5 col-span-2">
                        <Coins className="h-3 w-3 text-amber-400" />
                        <span className="truncate">BUDGET: {report.budget}</span>
                      </div>
                    )}
                  </div>

                  {/* Place Bid style CTA Button */}
                  <div className="border-t border-border/20 pt-3.5">
                    <Link href={`/reports/${report.id}`} className="w-full block focus:outline-none">
                      <Button
                        className="w-full bg-gradient-to-r from-primary to-fuchsia-600 hover:shadow-[0_0_20px_rgba(217,70,239,0.4)] text-primary-foreground text-xs font-bold tracking-widest uppercase py-2.5 rounded-xl transition-all duration-300 cursor-pointer text-center"
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-1 inline-block" />
                        VIEW FULL ANALYSIS
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={reportToDelete !== null} onOpenChange={open => !open && setReportToDelete(null)}>
        <DialogContent className="glass-panel bg-[#0D0814]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.25)] text-foreground font-mono">
          <DialogHeader>
            <DialogTitle className="font-bold text-lg text-foreground uppercase tracking-wide">
              Confirm Data Purge
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground/80 mt-2">
              WARNING: THIS ACTION CANNOT BE UNDONE. PURGING THIS RECORD WILL PERMANENTLY ERASE THE
              FEASIBILITY DATA AND HISTORICAL READOUTS FROM SYSTEM DATABASE.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setReportToDelete(null)}
              className="bg-[#10071C] border-border/40 hover:bg-muted/10 font-mono text-xs rounded-xl"
              disabled={isDeleting}
            >
              ABORT
            </Button>
            <Button
              onClick={handleConfirmDelete}
              className="bg-gradient-to-r from-red-600 to-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] text-foreground font-mono text-xs rounded-xl cursor-pointer"
              disabled={isDeleting}
            >
              {isDeleting ? "PURGING..." : "EXECUTE PURGE"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
