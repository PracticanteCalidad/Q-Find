import * as React from "react";

interface GaugeChartProps {
  value: number;
  ariaLabel: string;
  size?: "sm" | "md";
}

/** Dependency-free semi-gauge for dashboard KPIs. */
export function GaugeChart({ value, ariaLabel, size = "md" }: GaugeChartProps) {
  const percentage = Math.max(0, Math.min(100, Number(value) || 0));
  const arc = "M 18 102 A 82 82 0 0 1 182 102";
  const width = size === "sm" ? 150 : 210;
  const height = size === "sm" ? 92 : 122;
  return <svg viewBox="0 0 200 122" width={width} height={height} role="img" aria-label={ariaLabel}>
    <path d={arc} pathLength="100" fill="none" stroke="#fee2e2" strokeWidth="22" strokeDasharray="50 50" />
    <path d={arc} pathLength="100" fill="none" stroke="#fef3c7" strokeWidth="22" strokeDasharray="30 70" strokeDashoffset="-50" />
    <path d={arc} pathLength="100" fill="none" stroke="#dcfce7" strokeWidth="22" strokeDasharray="20 80" strokeDashoffset="-80" />
    <path d={arc} pathLength="100" fill="none" stroke="var(--atom-blue-500)" strokeWidth="7" strokeDasharray={`${percentage} 100`} />
    <text x="100" y="98" textAnchor="middle" style={{ fill: "var(--kpi-value)", fontSize: 18, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>{percentage.toFixed(1)}%</text>
  </svg>;
}
