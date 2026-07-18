"use client";

import React from "react";
import { getScoreVisualProperties } from "@/lib/utils";

type FocusDialProps = {
  score: number;
  size?: number;
  showLabel?: boolean;
};

export function FocusDial({ score, size = 160, showLabel = true }: FocusDialProps) {
  // Normalize score
  const cleanScore = Math.min(100, Math.max(0, score));
  const { labelText } = getScoreVisualProperties(cleanScore);

  let gradientId = "highGradient";
  let labelClass = "text-primary border-primary/20 bg-primary/5";
  if (cleanScore < 40) {
    gradientId = "lowGradient";
    labelClass = "text-[#EF4444] border-[#EF4444]/20 bg-[#EF4444]/5";
  } else if (cleanScore < 70) {
    gradientId = "midGradient";
    labelClass = "text-amber-400 border-amber-400/20 bg-amber-400/5";
  } else {
    labelClass = "text-secondary border-secondary/20 bg-secondary/5";
  }

  // Ring parameters
  const radius = size * 0.35;
  const strokeWidth = size > 80 ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (cleanScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {/* SVG Aperture / Dial */}
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          <defs>
            {/* Low Score Gradient (Red to Orange) */}
            <linearGradient id="lowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
            {/* Mid Score Gradient (Orange to Fuchsia) */}
            <linearGradient id="midGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#D946EF" />
            </linearGradient>
            {/* High Score Gradient (Fuchsia to Cyan) */}
            <linearGradient id="highGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D946EF" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            {/* Outer ring filter glow */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Inner backing circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - strokeWidth}
            className="fill-[#0C061A]/70"
          />

          {/* Outer focus tick ring (dashed) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius + 12}
            fill="none"
            stroke="#A855F7"
            strokeWidth={1}
            strokeDasharray="3 6"
            className="opacity-25 animate-[spin_80s_linear_infinite]"
          />

          {/* Intermediate lens scale ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius + 6}
            fill="none"
            stroke="#06B6D4"
            strokeWidth={1}
            className="opacity-15"
          />

          {/* Background dial track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1D122E"
            strokeWidth={strokeWidth}
            className="opacity-70"
          />

          {/* Foreground active score arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter="url(#glow)"
            className="transition-all duration-1000 ease-out"
          />

          {/* Aperture blades simulation ticks */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => {
            const radian = (angle * Math.PI) / 180;
            const x1 = size / 2 + (radius - 10) * Math.cos(radian);
            const y1 = size / 2 + (radius - 10) * Math.sin(radian);
            const x2 = size / 2 + (radius - 5) * Math.cos(radian);
            const y2 = size / 2 + (radius - 5) * Math.sin(radian);
            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#C084FC"
                strokeWidth={1}
                className="opacity-20"
              />
            );
          })}
        </svg>

        {/* Text inside the dial */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-black text-foreground tracking-tight leading-none">
            {cleanScore}
          </span>
          <span className="text-[8px] font-mono tracking-widest text-muted-foreground/50 mt-1 font-bold">
            PTS
          </span>
        </div>
      </div>

      {showLabel && (
        <span className={`text-[9px] font-mono font-bold tracking-widest uppercase mt-4 px-3 py-1 rounded-full border ${labelClass}`}>
          {labelText}
        </span>
      )}
    </div>
  );
}
