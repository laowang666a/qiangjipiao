"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  count?: number;
}

export function FilterChip({ label, active, onClick, icon, count }: FilterChipProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium",
        "border transition-all duration-200 cursor-pointer select-none",
        active
          ? "bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-500/25"
          : "bg-background text-muted-foreground border-border hover:border-sky-300 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/30"
      )}
    >
      {icon && <span className="w-3.5 h-3.5 shrink-0 [&>svg]:w-full [&>svg]:h-full">{icon}</span>}
      <span>{label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "text-[10px] font-semibold rounded-full px-1.5 min-w-[18px] h-[18px] flex items-center justify-center",
            active ? "bg-white/25 text-white" : "bg-muted text-muted-foreground"
          )}
        >
          {count}
        </span>
      )}
    </motion.button>
  );
}
