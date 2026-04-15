"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { PricePoint } from "@/types/flight";
import { formatPrice } from "@/lib/utils";

interface PriceTrendChartProps {
  data: PricePoint[];
  currentPrice: number;
  avgPrice: number;
  height?: number;
}

export function PriceTrendChart({
  data,
  currentPrice,
  avgPrice,
  height = 120,
}: PriceTrendChartProps) {
  const { points, minPrice, maxPrice, avgY, svgPath, areaPath, width } =
    useMemo(() => {
      if (!data.length) return null as never;

      const W = 400;
      const H = height;
      const PAD = { top: 12, bottom: 24, left: 8, right: 8 };

      const prices = data.map((d) => d.price);
      const minP = Math.min(...prices) * 0.96;
      const maxP = Math.max(...prices) * 1.04;

      const toX = (i: number) =>
        PAD.left + (i / (data.length - 1)) * (W - PAD.left - PAD.right);
      const toY = (p: number) =>
        PAD.top +
        ((maxP - p) / (maxP - minP)) * (H - PAD.top - PAD.bottom);

      const pts = data.map((d, i) => ({ x: toX(i), y: toY(d.price), price: d.price, date: d.date }));

      // SVG polyline path
      const svgPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

      // Area path (closed)
      const areaPath =
        svgPath +
        ` L${pts[pts.length - 1].x},${H - PAD.bottom} L${pts[0].x},${H - PAD.bottom} Z`;

      // Avg line Y
      const avgY = toY(avgPrice);

      return { points: pts, minPrice: minP, maxPrice: maxP, avgY, svgPath, areaPath, width: W };
    }, [data, height, avgPrice]);

  if (!points) return null;

  const lastPt = points[points.length - 1];
  const isLow = currentPrice <= avgPrice;

  return (
    <div className="w-full">
      {/* Price legend */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full bg-sky-500 inline-block" />
            <span className="text-muted-foreground">价格走势</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-px border-t border-dashed border-amber-400 inline-block" />
            <span className="text-muted-foreground">30日均价 {formatPrice(avgPrice)}</span>
          </span>
        </div>
        <span className={isLow ? "text-emerald-500 font-medium" : "text-red-500 font-medium"}>
          {isLow ? "▼ 低于均价" : "▲ 高于均价"}
        </span>
      </div>

      {/* SVG Chart */}
      <div className="relative w-full overflow-hidden rounded-xl bg-muted/30">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          style={{ height }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>

          {/* Avg price dashed line */}
          <line
            x1={0}
            y1={avgY}
            x2={width}
            y2={avgY}
            stroke="#f59e0b"
            strokeWidth={1}
            strokeDasharray="4 3"
            opacity={0.7}
          />

          {/* Area fill */}
          <path d={areaPath} fill="url(#areaGrad)" />

          {/* Line */}
          <motion.path
            d={svgPath}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />

          {/* Data point dots (first, last, min) */}
          {points.map((pt, i) => {
            const isLast = i === points.length - 1;
            const isMin = pt.price === Math.min(...points.map((p) => p.price));
            if (!isLast && !isMin) return null;
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={4} fill={isLast ? "#0ea5e9" : "#10b981"} />
                <circle cx={pt.x} cy={pt.y} r={7} fill={isLast ? "#0ea5e9" : "#10b981"} opacity={0.2} />
              </g>
            );
          })}

          {/* Current price label */}
          <text
            x={lastPt.x - 2}
            y={lastPt.y - 10}
            textAnchor="end"
            fontSize={9}
            fill="#0ea5e9"
            fontWeight="600"
          >
            {formatPrice(currentPrice)}
          </text>
        </svg>
      </div>

      {/* Date range */}
      <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}
