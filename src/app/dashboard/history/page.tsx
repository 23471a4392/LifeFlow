"use client";

import React, { useState, useEffect } from "react";
import {
  History,
  Filter,
  Activity,
  CheckCircle2,
  PlusCircle,
  Edit,
  Trash2,
  ShieldAlert,
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

const MODULES = [
  "AUTH",
  "VAULT",
  "CONTACTS",
  "DOCUMENTS",
  "VEHICLES",
  "HOME",
  "FINANCE",
  "MAINTENANCE",
  "SITUATIONS",
  "ACTIONS",
];

export default function ActivityHistoryPage() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const url = moduleFilter
        ? `/api/activity?module=${encodeURIComponent(moduleFilter)}`
        : "/api/activity";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setActivities(data.activities || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [moduleFilter]);

  const getActionBadge = (action: string) => {
    switch (action) {
      case "COMPLETE":
      case "RESOLVE_SITUATION":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">COMPLETE</span>;
      case "CREATE":
      case "START_SITUATION":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">CREATE</span>;
      case "UPDATE":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">UPDATE</span>;
      case "DELETE":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">DELETE</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">{action}</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Activity History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Chronological audit log tracking all modifications, documents, and emergency workflows.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Categories</option>
            {MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity recorded"
          description="LifeFlow logs all meaningful changes, situation executions, and task completions."
        />
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs divide-y divide-slate-100">
          {activities.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Activity className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {getActionBadge(item.action)}
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {item.module}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900 leading-snug">
                  {item.description}
                </p>

                <span className="text-[11px] text-slate-400 mt-1 block">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
