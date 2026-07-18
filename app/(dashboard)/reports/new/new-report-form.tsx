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
    watch,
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

  const watchedIdeaText = watch("ideaText");
  const watchedMarket = watch("market");
  const watchedAudience = watch("audience");
  const watchedBudget = watch("budget");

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
      <div className="glass-panel border border-[#A855F7]/25 p-12 text-center flex flex-col items-center justify-center space-y-8 min-h-[500px] rounded-3xl relative overflow-hidden bg-card/10">
        {/* Animated optics visual loader background glow */}
        <div className="absolute w-40 h-40 rounded-full bg-primary/10 blur-3xl pointer-events-none animate-pulse"></div>

        <div className="relative w-28 h-28 flex items-center justify-center z-10">
          <div className="absolute inset-0 rounded-full border-4 border-dashed border-primary/20 animate-[spin_12s_linear_infinite]"></div>
          <div className="absolute inset-2 rounded-full border-2 border-secondary/35 animate-[spin_6s_linear_infinite]"></div>
          <div className="absolute inset-4 rounded-full border border-primary/60 border-t-transparent animate-[spin_2s_linear_infinite]"></div>
          <Eye className="h-8 w-8 text-primary animate-pulse" />
        </div>

        <div className="space-y-3 max-w-md z-10">
          <h3 className="text-lg font-black bg-gradient-to-r from-primary to-fuchsia-400 bg-clip-text text-transparent uppercase tracking-widest animate-pulse">
            DIAGNOSTIC SCAN IN PROGRESS
          </h3>
          <p className="text-[10px] text-muted-foreground/80 font-mono tracking-widest leading-none h-4 uppercase">
            {LOADING_STEPS[loadingStepIndex]}
          </p>
        </div>

        {/* Skeleton lines simulating background data processing */}
        <div className="w-full max-w-md space-y-3 pt-6 border-t border-white/5 z-10">
          <Skeleton className="h-2.5 w-3/4 mx-auto bg-white/5" />
          <Skeleton className="h-2.5 w-1/2 mx-auto bg-white/5" />
          <Skeleton className="h-2.5 w-5/6 mx-auto bg-white/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative z-10">
      {/* Navigation link */}
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground/80 hover:text-primary transition-colors focus:outline-none group">
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        <span>BACK TO OPERATION LOG</span>
      </Link>

      <div className="space-y-1">
        <h1 className="text-3xl font-black bg-gradient-to-r from-primary to-fuchsia-400 bg-clip-text text-transparent">
          Evaluation Intake
        </h1>
        <p className="text-[10px] font-mono text-muted-foreground/80 uppercase tracking-widest">
          Input operational target variables for feasibility analysis
        </p>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Holographic Preview Scanner Deck (4 cols) */}
        <div className="lg:col-span-5 glass-panel bg-[#0B0515]/80 p-6 rounded-3xl border border-white/10 flex flex-col justify-between min-h-[460px] relative overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]">
          <div className="absolute top-[-10%] right-[-10%] w-36 h-36 rounded-full bg-primary/10 blur-2xl pointer-events-none"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-36 h-36 rounded-full bg-secondary/10 blur-2xl pointer-events-none"></div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="text-[9px] font-mono font-bold text-muted-foreground/80 uppercase tracking-widest">
                [SCAN_PREVIEW_DECK]
              </span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 text-[9px] font-mono text-emerald-400 border border-emerald-500/25">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                STANDBY
              </div>
            </div>

            {/* Radar / Hologram Pulsing Visualizer */}
            <div className="py-6 flex justify-center">
              <div className="relative w-40 h-40 rounded-full border border-primary/20 flex items-center justify-center animate-[pulse_3s_ease-in-out_infinite]">
                <div className="absolute inset-4 rounded-full border border-secondary/20 flex items-center justify-center">
                  <div className="absolute inset-4 rounded-full border border-primary/10 border-dashed animate-[spin_15s_linear_infinite]"></div>
                  <Cpu className="h-9 w-9 text-primary animate-[spin_8s_linear_infinite] opacity-80" />
                </div>
                {/* Horizontal scanner light sweep line simulation */}
                <div className="absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C084FC] to-transparent top-1/2 -translate-y-1/2 animate-[bounce_4s_ease-in-out_infinite] opacity-60"></div>
              </div>
            </div>
          </div>

          {/* Live Parameter Telemetry Readout */}
          <div className="space-y-2 pt-4 border-t border-white/5">
            <span className="text-[8px] font-mono uppercase text-muted-foreground/50 tracking-wider">
              Real-time Scan Data Feed
            </span>
            <div className="font-mono text-[9px] text-muted-foreground/80 space-y-2 bg-[#06020A]/70 p-4 rounded-2xl border border-white/5 shadow-inner">
              <div className="flex justify-between items-center">
                <span className="text-primary font-bold">IDEA_LEN:</span>
                <span className="text-foreground">{watchedIdeaText?.length || 0} characters</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary font-bold">LOCATION:</span>
                <span className="text-foreground truncate max-w-[150px]">{watchedMarket || "Awaiting input..."}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-400 font-bold">AUDIENCE:</span>
                <span className="text-foreground truncate max-w-[150px]">{watchedAudience || "Awaiting input..."}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-amber-400 font-bold">BUDGET:</span>
                <span className="text-foreground truncate max-w-[150px]">{watchedBudget || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sleek minimal console parameter cards (7 cols) */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 md:p-8 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative overflow-hidden bg-card/5">

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative z-10">
            
            {/* Business Idea Description Field */}
            <div className="space-y-2 border-b border-white/5 pb-4">
              <Label htmlFor="ideaText" className="text-[10px] uppercase font-mono tracking-widest text-primary font-bold flex items-center gap-1.5 mb-1">
                <span>[01]</span>
                <span>Business Idea Description</span>
              </Label>
              <Textarea
                id="ideaText"
                rows={8}
                placeholder="Describe your business idea in detail. Detail the product/service and core value proposition..."
                className="bg-transparent border-0 ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground font-mono placeholder-muted-foreground/35 resize-none text-sm leading-relaxed w-full p-1"
                {...register("ideaText")}
              />
              {errors.ideaText ? (
                <p className="text-[10px] text-[#EF4444] font-mono uppercase tracking-wider mt-1.5 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.ideaText.message}
                </p>
              ) : (
                <p className="text-[9px] text-muted-foreground/40 font-mono uppercase tracking-wider mt-1">
                  Assessments improve significantly with model description.
                </p>
              )}
            </div>

            {/* Target Market Context Field */}
            <div className="space-y-2 border-b border-white/5 pb-4">
              <Label htmlFor="market" className="text-[10px] uppercase font-mono tracking-widest text-secondary font-bold flex items-center gap-1.5 mb-1">
                <span>[02]</span>
                <span>Target Market / Location Context</span>
              </Label>
              <Input
                id="market"
                type="text"
                placeholder="e.g. San Francisco Bay Area, or Online (SaaS)"
                className="bg-transparent border-0 ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground font-mono placeholder-muted-foreground/35 text-sm w-full p-1 h-12 focus:outline-none"
                {...register("market")}
              />
              {errors.market && (
                <p className="text-[10px] text-[#EF4444] font-mono uppercase tracking-wider mt-1.5 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.market.message}
                </p>
              )}
            </div>

            {/* Target Audience Demographic Field */}
            <div className="space-y-2 border-b border-white/5 pb-4">
              <Label htmlFor="audience" className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-bold flex items-center gap-1.5 mb-1">
                <span>[03]</span>
                <span>Target Audience Demographic</span>
              </Label>
              <Input
                id="audience"
                type="text"
                placeholder="e.g. Remote software developers, or college students aged 18-24"
                className="bg-transparent border-0 ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground font-mono placeholder-muted-foreground/35 text-sm w-full p-1 h-12 focus:outline-none"
                {...register("audience")}
              />
              {errors.audience && (
                <p className="text-[10px] text-[#EF4444] font-mono uppercase tracking-wider mt-1.5 flex items-center gap-1" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.audience.message}
                </p>
              )}
            </div>

            {/* Project Funding Budget Field */}
            <div className="space-y-2 pb-2">
              <Label htmlFor="budget" className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold flex items-center gap-1.5 mb-1">
                <span>[04]</span>
                <span>Project Funding Budget (Optional)</span>
              </Label>
              <div className="relative">
                <select
                  id="budget"
                  className="w-full rounded-xl border border-white/10 bg-[#0C0717]/85 py-3 px-4 text-sm font-mono text-foreground focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary appearance-none cursor-pointer placeholder-muted-foreground/40 transition-all duration-300 h-12"
                  {...register("budget")}
                >
                  <option value="" className="bg-[#0D0817] text-muted-foreground/50">Select capital budget range (optional)</option>
                  <option value="Under ₹1,00,000" className="bg-[#0D0817]">Under ₹1,00,000 (1 Lakh)</option>
                  <option value="₹1,00,000 - ₹5,00,000" className="bg-[#0D0817]">₹1,00,000 - ₹5,00,000 (1-5 Lakhs)</option>
                  <option value="₹5,00,000 - ₹20,00,000" className="bg-[#0D0817]">₹5,00,000 - ₹20,00,000 (5-20 Lakhs)</option>
                  <option value="₹20,00,000 - ₹1,00,00,000" className="bg-[#0D0817]">₹20,00,000 - ₹1,00,00,000 (20 L - 1 Cr)</option>
                  <option value="Over ₹1,00,00,000" className="bg-[#0D0817]">Over ₹1,00,00,000 (1 Cr+)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground/60">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {errors.budget && (
                <p className="text-[10px] text-[#EF4444] font-mono uppercase tracking-wider mt-1.5 flex items-center gap-1 border-t border-white/5 pt-2" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.budget.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary via-fuchsia-500 to-secondary text-primary-foreground hover:shadow-[0_0_25px_rgba(217,70,239,0.45)] transition-all duration-300 font-mono text-xs font-bold tracking-widest uppercase py-4.5 rounded-xl cursor-pointer"
            >
              EXECUTE FEASIBILITY SCAN
            </Button>

          </form>
        </div>
      </div>
    </div>
  );
}
