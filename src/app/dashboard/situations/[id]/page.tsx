"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  Phone,
  FileText,
  ArrowLeft,
  CheckSquare,
  AlertCircle,
  HelpCircle,
  Check,
  RotateCcw,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function SituationWorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [situation, setSituation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchSituation = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/situations/${id}`);
      if (res.ok) {
        const json = await res.json();
        setSituation(json.situation);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchSituation();
  }, [id]);

  const toggleActionStatus = async (action: any) => {
    const nextStatus = action.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    try {
      setUpdating(true);
      const res = await fetch(`/api/actions/${action.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        fetchSituation();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(false);
    }
  };

  const handleResolveSituation = async () => {
    if (!confirm("Mark this emergency situation as completely resolved?")) return;
    try {
      const res = await fetch(`/api/situations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RESOLVED" }),
      });
      if (res.ok) {
        fetchSituation();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReopenSituation = async () => {
    try {
      const res = await fetch(`/api/situations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ACTIVE" }),
      });
      if (res.ok) {
        fetchSituation();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-5xl animate-pulse">
        <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
        <div className="h-40 bg-slate-200 rounded-2xl"></div>
        <div className="h-96 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  if (!situation) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Situation workflow not found.</p>
        <Link
          href="/dashboard/situations"
          className="text-xs font-semibold text-indigo-600 mt-2 inline-block"
        >
          &larr; Back to Situation Center
        </Link>
      </div>
    );
  }

  const actions = situation.actions || [];
  const completedCount = actions.filter((a: any) => a.status === "COMPLETED").length;
  const totalCount = actions.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  let triageData = {};
  try {
    triageData = JSON.parse(situation.triageAnswers || "{}");
  } catch (e) {}

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Back button */}
      <Link
        href="/dashboard/situations"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Situation Center</span>
      </Link>

      {/* Incident Header Command Bar */}
      <div
        className={`p-6 sm:p-8 rounded-3xl border transition-all ${
          situation.status === "ACTIVE"
            ? "bg-gradient-to-br from-slate-900 to-slate-950 text-white border-slate-800 shadow-xl"
            : "bg-white border-slate-200 text-slate-900 shadow-sm"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  situation.status === "ACTIVE"
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {situation.severity} Emergency
              </span>
              <StatusBadge status={situation.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {situation.title}
            </h1>
            <p
              className={`text-xs sm:text-sm mt-1 max-w-2xl ${
                situation.status === "ACTIVE" ? "text-slate-300" : "text-slate-500"
              }`}
            >
              {situation.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {situation.status === "ACTIVE" ? (
              <button
                onClick={handleResolveSituation}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Situation Resolved</span>
              </button>
            ) : (
              <button
                onClick={handleReopenSituation}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reopen Workflow</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800/60">
          <div className="flex items-center justify-between text-xs mb-2">
            <span
              className={`font-semibold ${
                situation.status === "ACTIVE" ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Resolution Progress
            </span>
            <span className="font-mono font-bold">
              {completedCount} of {totalCount} completed ({pct}%)
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300 shadow-sm"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Two Column Layout: Action Items Checklist & Incident Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Checklist Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Generated Action Checklist ({actions.length})
            </h2>
            <span className="text-xs text-slate-500">Sorted by Priority</span>
          </div>

          <div className="space-y-3">
            {actions.map((action: any, idx: number) => (
              <div
                key={action.id}
                className={`p-5 rounded-2xl border transition-all ${
                  action.status === "COMPLETED"
                    ? "bg-slate-50/80 border-slate-200 opacity-75"
                    : "bg-white border-slate-200/90 shadow-xs hover:shadow-md"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Status Checkbox */}
                  <button
                    onClick={() => toggleActionStatus(action)}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors mt-0.5 ${
                      action.status === "COMPLETED"
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                        : "border-slate-300 hover:border-indigo-600 bg-white"
                    }`}
                    title="Toggle Task Status"
                  >
                    {action.status === "COMPLETED" && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-slate-400">#{idx + 1}</span>
                      <StatusBadge status={action.priority} />
                      <StatusBadge status={action.status} />
                    </div>

                    <h3
                      className={`text-sm font-bold ${
                        action.status === "COMPLETED"
                          ? "line-through text-slate-500"
                          : "text-slate-900"
                      }`}
                    >
                      {action.title}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {action.description}
                    </p>

                    {/* Linked Assets (Contact, Document) */}
                    {(action.linkedContact || action.linkedDoc) && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        {action.linkedContact && (
                          <a
                            href={`tel:${action.linkedContact.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>
                              Call {action.linkedContact.name} ({action.linkedContact.phone})
                            </span>
                          </a>
                        )}

                        {action.linkedDoc && (
                          <Link
                            href="/dashboard/documents"
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Inspect {action.linkedDoc.name}</span>
                          </Link>
                        )}
                      </div>
                    )}

                    {action.notes && (
                      <p className="text-xs text-slate-500 mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100 italic">
                        "{action.notes}"
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Info Column */}
        <div className="space-y-6">
          {/* Triage Responses Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Triage Assessment Responses
            </h3>
            <div className="space-y-2.5 text-xs">
              {Object.entries(triageData).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between pb-2 border-b border-slate-100 last:border-0 last:pb-0">
                  <span className="text-slate-500 capitalize">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Action Center Reference */}
          <div className="bg-indigo-50/60 rounded-2xl p-5 border border-indigo-100 text-xs text-indigo-900 leading-relaxed">
            <div className="flex items-center gap-2 font-bold mb-1.5 text-indigo-950">
              <CheckSquare className="w-4 h-4 text-indigo-600" />
              <span>Synced with Central Action Center</span>
            </div>
            <p>
              All tasks shown here are also managed in your unified Action Center. Completing an
              action updates your global activity logs and personal analytics.
            </p>
            <Link
              href="/dashboard/actions"
              className="mt-3 inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900"
            >
              <span>Go to Central Action Center</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
