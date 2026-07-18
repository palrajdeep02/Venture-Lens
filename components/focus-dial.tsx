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
  const { strokeColor, labelText } = getScoreVisualProperties(cleanScore);

  let labelClass = "text-primary";
  if (cleanScore < 40) {
    labelClass = "text-destructive";
  } else if (cleanScore < 70) {
    labelClass = "text-amber-500/80";
  }

  // Ring parameters
  const radius = size * 0.35;
  const strokeWidth = 8;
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
          {/* Inner backing circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - strokeWidth}
            className="fill-[#0C1520]/60"
          />

          {/* Outer focus tick ring (dashed) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius + 12}
            fill="none"
            stroke="#5B7A99"
            strokeWidth={1}
            strokeDasharray="4 8"
            className="opacity-40 animate-[spin_60s_linear_infinite]"
          />

          {/* Intermediate lens scale ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius + 6}
            fill="none"
            stroke="#5B7A99"
            strokeWidth={1}
            className="opacity-20"
          />

          {/* Background dial track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1C2E42"
            strokeWidth={strokeWidth}
            className="opacity-60"
          />

          {/* Foreground active score arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />

          {/* Aperture blades simulation ticks */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => {
            const radian = (angle * Math.PI) / 180;
            const x1 = size / 2 + (radius - 12) * Math.cos(radian);
            const y1 = size / 2 + (radius - 12) * Math.sin(radian);
            const x2 = size / 2 + (radius - 6) * Math.cos(radian);
            const y2 = size / 2 + (radius - 6) * Math.sin(radian);
            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#5B7A99"
                strokeWidth={1.5}
                className="opacity-30"
              />
            );
          })}
        </svg>

        {/* Text inside the dial */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-serif font-bold text-foreground font-mono leading-none">
            {cleanScore}
          </span>
          <span className="text-[10px] font-mono tracking-widest text-secondary mt-1 font-bold">
            PTS
          </span>
        </div>
      </div>

      {showLabel && (
        <span className={`text-[10px] font-mono font-bold tracking-widest uppercase mt-2 ${labelClass}`}>
          {labelText}
        </span>
      )}
    </div>
  );
}
