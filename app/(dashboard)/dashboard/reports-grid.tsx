"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Trash2, ExternalLink, Calendar, Users, Globe, Coins } from "lucide-react";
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
      <div className="flex flex-col items-center justify-center border border-dashed border-border rounded-lg bg-card/40 p-16 text-center">
        {/* Dimmed dial graphic representing empty state */}
        <div className="opacity-20 mb-6 transform scale-75">
          <FocusDial score={0} size={140} showLabel={false} />
        </div>
        <h3 className="text-lg font-serif text-foreground mb-1">No Readings Logged</h3>
        <p className="text-xs text-secondary font-mono max-w-sm mb-6">
          THE ANALYSIS REGISTER IS CURRENTLY VACANT. INITIATE A NEW EVALUATION INTAKE.
        </p>
        <Link href="/reports/new">
          <Button className="bg-primary hover:bg-[#B59140] text-primary-foreground font-mono text-xs tracking-widest uppercase">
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
        <div className="border border-border bg-card/60 p-6 rounded-lg relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-primary"></div>
          <span className="text-[10px] font-mono tracking-widest text-secondary uppercase">
            REGISTRY SIZE
          </span>
          <span className="text-3xl font-mono font-bold mt-2 text-foreground">
            {String(reportsList.length).padStart(3, "0")}
          </span>
          <span className="text-[10px] font-mono text-secondary mt-1 uppercase">
            Active evaluation readings
          </span>
        </div>

        <div className="border border-border bg-card/60 p-6 rounded-lg relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-emerald-500"></div>
          <span className="text-[10px] font-mono tracking-widest text-secondary uppercase">
            COMPOSITE RATING
          </span>
          <span className="text-3xl font-mono font-bold mt-2 text-primary">
            {avgScore}%
          </span>
          <span className="text-[10px] font-mono text-secondary mt-1 uppercase">
            Mean feasibility rating
          </span>
        </div>

        <div className="border border-border bg-card/60 p-6 rounded-lg relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-secondary"></div>
          <span className="text-[10px] font-mono tracking-widest text-secondary uppercase">
            SCAN QUALITY
          </span>
          <span className="text-3xl font-mono font-bold mt-2 text-foreground">
            OPTIMAL
          </span>
          <span className="text-[10px] font-mono text-secondary mt-1 uppercase">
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

          // Determine risk/score levels
          let badgeBorderColor = "border-primary/30";
          let badgeTextClass = "text-primary";
          if (report.feasibilityScore < 40) {
            badgeBorderColor = "border-destructive/30";
            badgeTextClass = "text-destructive";
          } else if (report.feasibilityScore < 70) {
            badgeBorderColor = "border-amber-500/30";
            badgeTextClass = "text-amber-500/90";
          }

          return (
            <Card
              key={report.id}
              className="bg-card hover:bg-[#20344A]/80 border-border hover:border-primary/50 transition-all duration-300 relative group"
            >
              {/* Subtle top indicator */}
              <div className="absolute top-0 left-4 right-4 h-[1px] bg-border group-hover:bg-primary/50 transition-colors"></div>

              <CardHeader className="flex flex-row items-start justify-between pb-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-secondary">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <CardTitle className="text-base font-serif text-foreground line-clamp-1 mt-1 pr-6">
                    {report.ideaText}
                  </CardTitle>
                </div>
                <div className="flex-shrink-0 mt-[-4px]">
                  <FocusDial score={report.feasibilityScore} size={70} showLabel={false} />
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-xs text-secondary font-mono leading-relaxed line-clamp-2 italic">
                  &ldquo;{truncatedIdea}&rdquo;
                </p>

                {/* Metadata Row */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border/40 pt-3 text-[10px] font-mono text-secondary">
                  <div className="flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    <span className="uppercase">Market:</span>
                    <span className="text-foreground truncate max-w-[100px]">{report.market}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    <span className="uppercase">Audience:</span>
                    <span className="text-foreground truncate max-w-[100px]">{report.audience}</span>
                  </div>
                  {report.budget && (
                    <div className="flex items-center gap-1">
                      <Coins className="h-3.5 w-3.5 text-primary" />
                      <span className="uppercase">Budget:</span>
                      <span className="text-foreground truncate max-w-[100px]">{report.budget}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between border-t border-border/40 pt-3">
                  <Link href={`/reports/${report.id}`} className="focus:outline-none">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs font-mono text-primary hover:text-[#B59140] hover:bg-[#C9A24B]/10 p-0 h-auto gap-1"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      VIEW REPORT
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={e => handleDeleteClick(report.id, e)}
                    className="text-xs font-mono text-secondary hover:text-destructive hover:bg-destructive/10 p-2 h-auto gap-1"
                    aria-label={`Delete record for ${report.ideaText.substring(0, 20)}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    PURGE
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={reportToDelete !== null} onOpenChange={open => !open && setReportToDelete(null)}>
        <DialogContent className="bg-card border-border text-foreground font-mono">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-foreground uppercase tracking-wide">
              Confirm Data Purge
            </DialogTitle>
            <DialogDescription className="text-xs text-secondary mt-2">
              WARNING: THIS ACTION CANNOT BE UNDONE. PURGING THIS RECORD WILL PERMANENTLY ERASE THE
              FEASIBILITY DATA AND HISTORICAL READOUTS FROM SYSTEM DATABASE.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setReportToDelete(null)}
              className="bg-[#0C1520] border-border hover:bg-muted font-mono text-xs"
              disabled={isDeleting}
            >
              ABORT
            </Button>
            <Button
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-[#C93B3B] text-foreground font-mono text-xs"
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
