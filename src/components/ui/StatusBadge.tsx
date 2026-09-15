import React from "react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const normalized = status.toUpperCase().replace(/\s+/g, "_");

  let colorClasses = "bg-slate-100 text-slate-700 border-slate-200";

  switch (normalized) {
    case "CRITICAL":
    case "EXPIRED":
    case "OVERDUE":
    case "EMERGENCY":
      colorClasses = "bg-red-50 text-red-700 border-red-200";
      break;
    case "HIGH":
    case "EXPIRING_SOON":
    case "WARNING":
      colorClasses = "bg-amber-50 text-amber-700 border-amber-200";
      break;
    case "MEDIUM":
    case "IN_PROGRESS":
      colorClasses = "bg-blue-50 text-blue-700 border-blue-200";
      break;
    case "LOW":
    case "INFO":
      colorClasses = "bg-slate-50 text-slate-600 border-slate-200";
      break;
    case "COMPLETED":
    case "VALID":
    case "PAID":
    case "ACTIVE":
    case "RESOLVED":
    case "SUCCESS":
      colorClasses = "bg-emerald-50 text-emerald-700 border-emerald-200";
      break;
    case "PENDING":
      colorClasses = "bg-indigo-50 text-indigo-700 border-indigo-200";
      break;
    case "SKIPPED":
    case "PAUSED":
    case "CANCELLED":
    case "ABANDONED":
      colorClasses = "bg-zinc-100 text-zinc-500 border-zinc-200";
      break;
  }

  const label = status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClasses} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 mr-1.5 rounded-full ${
          normalized === "CRITICAL" || normalized === "EXPIRED" || normalized === "OVERDUE"
            ? "bg-red-500 animate-pulse"
            : normalized === "COMPLETED" || normalized === "VALID" || normalized === "ACTIVE"
            ? "bg-emerald-500"
            : normalized === "HIGH" || normalized === "EXPIRING_SOON"
            ? "bg-amber-500"
            : "bg-indigo-500"
        }`}
      />
      {label}
    </span>
  );
}
