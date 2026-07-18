"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reportFormSchema } from "@/lib/validation";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import Link from "next/link";
import { ArrowLeft, Loader2, Cpu, Eye, Gauge, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type ReportFormValues = z.infer<typeof reportFormSchema>;

const LOADING_STEPS = [
  "INITIALIZING APERTURE CALIBRATION...",
  "ALIGNING OPTICAL LENS ARRAYS...",
  "EXTRACTING BUSINESS MODEL LOGIC...",
  "ANALYZING TARGET MARKET DYNAMICS...",
  "MAPPING COMPETITIVE LANDSCAPE FRONTIERS...",
  "ISOLATING CONSTRAINTS & RISKS...",
  "COMPILING FINAL ANALYTICAL VERDICT..."
];

export default function NewReportForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      ideaText: "",
      market: "",
      audience: "",
      budget: "",
    },
  });

  // Cycle through loading steps when generating
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setLoadingStepIndex(prev => (prev + 1) % LOADING_STEPS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  const onSubmit = async (data: ReportFormValues) => {
    setIsLoading(true);
    setLoadingStepIndex(0);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || "System evaluation run failed");
      } else {
        toast.success("Analysis report generated successfully");
        router.refresh();
        router.push(`/reports/${result.id}`);
      }
    } catch (error) {
      toast.error("An error occurred during evaluation scan.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="border border-border rounded-lg bg-card p-12 text-center flex flex-col items-center justify-center space-y-8 min-h-[500px]">
        {/* Animated optics visual loader */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-dashed border-primary/20 animate-[spin_12s_linear_infinite]"></div>
          <div className="absolute inset-2 rounded-full border-2 border-primary/40 animate-[spin_6s_linear_infinite]"></div>
          <div className="absolute inset-4 rounded-full border border-primary/60 border-t-transparent animate-[spin_2s_linear_infinite]"></div>
          <Eye className="h-8 w-8 text-primary animate-pulse" />
        </div>

        <div className="space-y-3 max-w-md">
          <h3 className="text-lg font-serif font-semibold text-primary uppercase tracking-widest animate-pulse">
            DIAGNOSTIC SCAN IN PROGRESS
          </h3>
          <p className="text-xs text-secondary font-mono tracking-widest leading-none h-4 uppercase">
            {LOADING_STEPS[loadingStepIndex]}
          </p>
        </div>

        {/* Skeleton lines simulating background data processing */}
        <div className="w-full max-w-md space-y-3 pt-6 border-t border-border/40">
          <Skeleton className="h-3 w-3/4 mx-auto bg-muted/30" />
          <Skeleton className="h-3 w-1/2 mx-auto bg-muted/20" />
          <Skeleton className="h-3 w-5/6 mx-auto bg-muted/20" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation link */}
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-secondary hover:text-primary transition-colors focus:outline-none">
        <ArrowLeft className="h-3.5 w-3.5" />
        BACK TO OPERATION LOG
      </Link>

      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Evaluation Intake
        </h1>
        <p className="text-xs font-mono text-secondary uppercase tracking-widest">
          Input operational target variables for feasibility analysis
        </p>
      </div>

      <div className="border border-border rounded-lg bg-card p-8 shadow-2xl relative">
        {/* Subtle brass indicator in corner */}
        <div className="absolute top-0 right-4 h-[2px] w-12 bg-primary"></div>

        {/* Labeled intake form in lab-intake style */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="space-y-6">
            
            {/* Business Idea Description Field */}
            <div className="space-y-2">
              <Label htmlFor="ideaText" className="text-xs uppercase font-mono tracking-widest text-secondary font-bold block">
                [01] Business Idea Description (min 20 chars)
              </Label>
              <Textarea
                id="ideaText"
                rows={6}
                placeholder="Describe your business idea in detail. Detail the product/service and core value proposition..."
                className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground/50 resize-none text-xs leading-relaxed"
                {...register("ideaText")}
              />
              {errors.ideaText ? (
                <p className="text-[10px] text-destructive font-mono uppercase tracking-wider mt-1 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.ideaText.message}
                </p>
              ) : (
                <p className="text-[10px] text-secondary/60 font-mono uppercase tracking-wider">
                  Be descriptive. AI assessments improve with detail.
                </p>
              )}
            </div>

            {/* Target Market Field */}
            <div className="space-y-2">
              <Label htmlFor="market" className="text-xs uppercase font-mono tracking-widest text-secondary font-bold block">
                [02] Target Market / Location Context
              </Label>
              <Input
                id="market"
                type="text"
                placeholder="e.g. San Francisco Bay Area, or Online (SaaS)"
                className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground/50 text-xs"
                {...register("market")}
              />
              {errors.market && (
                <p className="text-[10px] text-destructive font-mono uppercase tracking-wider mt-1 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.market.message}
                </p>
              )}
            </div>

            {/* Target Audience Field */}
            <div className="space-y-2">
              <Label htmlFor="audience" className="text-xs uppercase font-mono tracking-widest text-secondary font-bold block">
                [03] Target Audience Demographic
              </Label>
              <Input
                id="audience"
                type="text"
                placeholder="e.g. Remote software developers, or college students aged 18-24"
                className="bg-[#0C1520] border-border text-foreground font-mono focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground/50 text-xs"
                {...register("audience")}
              />
              {errors.audience && (
                <p className="text-[10px] text-destructive font-mono uppercase tracking-wider mt-1 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.audience.message}
                </p>
              )}
            </div>

            {/* Budget Range Dropdown Field */}
            <div className="space-y-2">
              <Label htmlFor="budget" className="text-xs uppercase font-mono tracking-widest text-secondary font-bold block">
                [04] Project Funding Budget (Optional)
              </Label>
              <div className="relative">
                <select
                  id="budget"
                  className="w-full rounded-md border border-border bg-[#0C1520] py-2 px-3 text-xs font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                  {...register("budget")}
                >
                  <option value="" className="bg-card text-muted-foreground">Select capital budget range (optional)</option>
                  <option value="Under ₹1,00,000" className="bg-card">Under ₹1,00,000 (1 Lakh)</option>
                  <option value="₹1,00,000 - ₹5,00,000" className="bg-card">₹1,00,000 - ₹5,00,000 (1-5 Lakhs)</option>
                  <option value="₹5,00,000 - ₹20,00,000" className="bg-card">₹5,00,000 - ₹20,00,000 (5-20 Lakhs)</option>
                  <option value="₹20,00,000 - ₹1,00,00,000" className="bg-card">₹20,00,000 - ₹1,00,00,000 (20 L - 1 Cr)</option>
                  <option value="Over ₹1,00,00,000" className="bg-card">Over ₹1,00,00,000 (1 Cr+)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-secondary">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {errors.budget && (
                <p className="text-[10px] text-destructive font-mono uppercase tracking-wider mt-1 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.budget.message}
                </p>
              )}
            </div>

          </div>

          <Button
            type="submit"
            className="w-full bg-primary hover:bg-[#B59140] text-primary-foreground font-mono text-sm tracking-widest uppercase transition-all duration-200"
          >
            EXECUTE FEASIBILITY SCAN
          </Button>
        </form>
      </div>
    </div>
  );
}
