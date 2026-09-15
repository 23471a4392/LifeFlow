"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  ShieldAlert,
  FileText,
  DollarSign,
  Wrench,
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await fetch("/api/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl animate-pulse">
        <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-200 rounded-2xl"></div>
          <div className="h-80 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const hasData = (data?.totalActions || 0) > 0 || (data?.spendingByCategory?.length || 0) > 0;

  if (!hasData) {
    return (
      <div className="space-y-6 max-w-6xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Personal Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time performance metrics on emergency preparedness and task completion.
          </p>
        </div>
        <EmptyState
          icon={BarChart3}
          title="No analytics available yet"
          description="Analytics are generated dynamically from your real documents, active emergency actions, and recorded expenses."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Personal Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">
          Dynamic metrics calculated from your real personal vault, situations, and action center.
        </p>
      </div>

      {/* Top Stat Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Actions</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{data.totalActions}</div>
          <span className="text-[11px] text-slate-400">Created from situations</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Completed Tasks</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {data.completedActions}
          </div>
          <span className="text-[11px] text-slate-400">Successfully handled</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Situations Resolved</span>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">
            {data.situationsOverview?.resolved || 0}
          </div>
          <span className="text-[11px] text-slate-400">
            {data.situationsOverview?.active || 0} active currently
          </span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Completion Rate
          </span>
          <div className="text-2xl font-extrabold text-brand-600 mt-1">
            {data.totalActions > 0
              ? Math.round((data.completedActions / data.totalActions) * 100)
              : 0}
            %
          </div>
          <span className="text-[11px] text-slate-400">Preparedness score</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Action Tasks by Priority */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Actions by Priority Level</h3>
          <p className="text-xs text-slate-500 mb-4">Total tasks generated vs completed</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.priorityDistribution}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" name="Total Tasks" fill="#93c5fd" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Document Validity Distribution */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Document Expiration Health</h3>
          <p className="text-xs text-slate-500 mb-4">
            Status distribution of monitored IDs and policies
          </p>

          <div className="h-64 flex items-center justify-center">
            {data.docStatusData?.some((d: any) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.docStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.docStatusData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No documents in vault yet.</p>
            )}
          </div>
        </div>

        {/* Chart 3: Monthly Expenses by Category */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Monthly Subscription Burn</h3>
          <p className="text-xs text-slate-500 mb-4">Recurring expenses by category ($/month)</p>

          <div className="h-64">
            {data.spendingByCategory?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.spendingByCategory}>
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    formatter={(val: any) => `$${val}`}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No active subscriptions tracked.
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Maintenance Health Breakdown */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Maintenance Task Status</h3>
          <p className="text-xs text-slate-500 mb-4">Preventive inspections and tune-ups</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.maintenanceOverview}>
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
