"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  FileText,
  Clock,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Car,
  Home,
  PhoneCall,
  Sparkles,
  ChevronRight,
  AlertCircle,
  Activity,
  Plus,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SITUATION_CATALOG } from "@/lib/situations/catalog";

export default function DashboardOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, userRes] = await Promise.all([
        fetch("/api/dashboard/summary"),
        fetch("/api/auth/me"),
      ]);

      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setData(summaryData);
      }
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData.user);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 rounded-xl w-64"></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-72 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  const summary = data?.summary || {
    pendingActionsCount: 0,
    expiringDocsCount: 0,
    upcomingRemindersCount: 0,
    activeSituationsCount: 0,
    criticalAlertsCount: 0,
    monthlySubscriptionBurn: 0,
    overduePaymentsCount: 0,
  };

  const isBrandNewAccount =
    summary.pendingActionsCount === 0 &&
    summary.expiringDocsCount === 0 &&
    summary.activeSituationsCount === 0 &&
    (data?.recentActivities?.length || 0) <= 1;

  return (
    <div className="space-y-8">
      {/* Top Banner & Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            {getGreeting()}, {user?.name || "Member"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            LifeFlow Personal Emergency & Important-Actions Hub overview
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/situations"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-md shadow-red-600/20 transition-all"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Launch Emergency Workflow</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Pending Actions */}
        <Link
          href="/dashboard/actions"
          className="group relative bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Actions
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {String(summary.pendingActionsCount).padStart(2, "0")}
            </span>
            <span className="text-xs text-slate-400 font-medium">tasks</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-indigo-600 font-medium group-hover:translate-x-0.5 transition-transform">
            <span>Review action queue</span>
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </div>
        </Link>

        {/* Expiring Docs */}
        <Link
          href="/dashboard/documents"
          className="group relative bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-amber-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Expiring Docs
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {String(summary.expiringDocsCount).padStart(2, "0")}
            </span>
            <span className="text-xs text-slate-400 font-medium">&lt; 30 days</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-amber-600 font-medium group-hover:translate-x-0.5 transition-transform">
            <span>Inspect documents</span>
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </div>
        </Link>

        {/* Upcoming Deadlines */}
        <Link
          href="/dashboard/finance"
          className="group relative bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Upcoming Reminders
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {String(summary.upcomingRemindersCount).padStart(2, "0")}
            </span>
            <span className="text-xs text-slate-400 font-medium">due soon</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-blue-600 font-medium group-hover:translate-x-0.5 transition-transform">
            <span>View deadlines</span>
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </div>
        </Link>

        {/* Active Situations */}
        <Link
          href="/dashboard/situations"
          className={`group relative bg-white border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all ${
            summary.activeSituationsCount > 0
              ? "border-red-300 bg-red-50/20"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Situations
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                summary.activeSituationsCount > 0
                  ? "bg-red-100 text-red-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold ${
                summary.activeSituationsCount > 0 ? "text-red-600" : "text-slate-900"
              }`}
            >
              {String(summary.activeSituationsCount).padStart(2, "0")}
            </span>
            <span className="text-xs text-slate-400 font-medium">active</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-red-600 font-medium group-hover:translate-x-0.5 transition-transform">
            <span>Manage situations</span>
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </div>
        </Link>
      </div>

      {/* Fresh Account Helper Card (if brand new and empty) */}
      {isBrandNewAccount && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-800/80 text-indigo-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Clean Account Ready</span>
            </div>
            <h3 className="text-lg font-bold">Welcome to LifeFlow! Your account starts empty.</h3>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              Start adding your vehicle, emergency contacts, and identification documents to activate
              real-time protection. Or trigger the Demo Data Import anytime from Settings to explore with a full scenario.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/vault"
              className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-white text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Fill Personal Vault
            </Link>
            <Link
              href="/dashboard/contacts"
              className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-indigo-700/80 text-white hover:bg-indigo-700 transition-colors"
            >
              Add Contact
            </Link>
          </div>
        </div>
      )}

      {/* Active Situations Callout (if any are active) */}
      {data?.activeSituations && data.activeSituations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <h2 className="text-base font-bold text-slate-900">Active Emergency Workflows</h2>
            </div>
            <Link
              href="/dashboard/situations"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all ({data.activeSituations.length})
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.activeSituations.map((sit: any) => (
              <div
                key={sit.id}
                className="bg-white border border-red-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                      {sit.severity} Emergency
                    </span>
                    <StatusBadge status={sit.status} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{sit.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{sit.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {sit.actions?.filter((a: any) => a.status === "COMPLETED").length || 0} /{" "}
                      {sit.actions?.length || 0}
                    </span>
                    <span>actions completed</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-end">
                  <Link
                    href={`/dashboard/situations/${sit.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all"
                  >
                    <span>Execute Checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fast Situation Selector Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Rapid Situation Selector</h2>
            <p className="text-xs text-slate-500">
              Select an incident to run information detection and generate immediate checklist
            </p>
          </div>
          <Link
            href="/dashboard/situations"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Catalog &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-3">
          {SITUATION_CATALOG.map((sit) => (
            <Link
              key={sit.key}
              href={`/dashboard/situations?select=${sit.key}`}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/40 text-center transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-indigo-100 text-slate-700 group-hover:text-indigo-700 flex items-center justify-center font-bold text-lg mb-2 shadow-xs transition-colors">
                {sit.key === "VEHICLE_ACCIDENT" && "🚗"}
                {sit.key === "HOME_EMERGENCY" && "🏠"}
                {sit.key === "TRAVEL_PROBLEM" && "✈️"}
                {sit.key === "FINANCIAL_ISSUE" && "💳"}
                {sit.key === "DOCUMENT_EXPIRY" && "📄"}
                {sit.key === "SECURITY_ISSUE" && "🔐"}
                {sit.key === "DELIVERY_DISPUTE" && "📦"}
                {sit.key === "MAINTENANCE_EMERGENCY" && "🛠️"}
                {sit.key === "PERSONAL_EMERGENCY" && "📞"}
              </div>
              <span className="text-[11px] font-semibold text-slate-700 group-hover:text-indigo-900 line-clamp-1">
                {sit.title.split(" ")[0]}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Two Column Section: Expiring Documents & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Documents Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Expiring Documents</h2>
              <Link
                href="/dashboard/documents"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage Vault &rarr;
              </Link>
            </div>

            {data?.expiringDocs && data.expiringDocs.length > 0 ? (
              <div className="space-y-3">
                {data.expiringDocs.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900">{doc.name}</h4>
                        <p className="text-[11px] text-slate-500">
                          {doc.documentNumber || doc.issuingOrg || "Stored document"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={doc.status} />
                      <div className="text-[10px] text-slate-400 mt-1">
                        {doc.expiryDate
                          ? new Date(doc.expiryDate).toLocaleDateString()
                          : "No expiry"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="No documents expiring"
                description="Your monitored identification cards and insurance policies are currently up to date."
                actionText="Add Document"
                onAction={() => {
                  window.location.href = "/dashboard/documents";
                }}
              />
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
              <Link
                href="/dashboard/history"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Full Audit &rarr;
              </Link>
            </div>

            {data?.recentActivities && data.recentActivities.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {data.recentActivities.map((act: any) => (
                  <div key={act.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 leading-snug">
                        {act.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                        <span className="font-semibold uppercase text-slate-500 tracking-wider">
                          {act.module}
                        </span>
                        <span>•</span>
                        <span>{new Date(act.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Activity}
                title="No recent activity"
                description="Activities will record automatically when you create assets, schedule tasks, or execute emergency actions."
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
