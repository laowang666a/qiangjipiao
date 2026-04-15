"use client";

import { motion } from "framer-motion";
import { cn, scoreColor, scoreGlow, scoreLabel } from "@/lib/utils";

interface ValueScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  animated?: boolean;
}

export function ValueScoreBadge({
  score,
  size = "md",
  showLabel = true,
  animated = true,
}: ValueScoreBadgeProps) {
  const color = scoreColor(score);
  const glow = scoreGlow(score);
  const label = scoreLabel(score);

  const radius = size === "lg" ? 22 : size === "md" ? 18 : 14;
  const strokeWidth = size === "lg" ? 3 : 2.5;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  const svgSize = (radius + strokeWidth + 2) * 2;

  const ringColor =
    score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  const trackColor =
    score >= 75
      ? "rgba(16,185,129,0.15)"
      : score >= 50
      ? "rgba(245,158,11,0.15)"
      : "rgba(239,68,68,0.15)";

  const fontSize =
    size === "lg" ? "text-lg font-bold" : size === "md" ? "text-sm font-bold" : "text-xs font-semibold";

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className={cn("relative flex items-center justify-center rounded-full", glow)}>
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="-rotate-90"
        >
          {/* Track */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={animated ? { strokeDashoffset: circumference } : undefined}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        {/* Number */}
        <span className={cn("absolute", fontSize, color)}>{score}</span>
      </div>
      {showLabel && (
        <span className={cn("text-[10px] font-medium", color)}>{label}</span>
      )}
    </div>
  );
}
