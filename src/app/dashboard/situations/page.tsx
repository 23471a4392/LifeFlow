"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ShieldAlert,
  Car,
  Home,
  Plane,
  CreditCard,
  FileText,
  Lock,
  Package,
  Wrench,
  HeartPulse,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Phone,
  Layers,
  AlertCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { SITUATION_CATALOG } from "@/lib/situations/catalog";
import { SituationDefinition, SituationKey } from "@/types";

function SituationsHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselected = searchParams.get("select") as SituationKey | null;

  const [activeSituations, setActiveSituations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Wizard state
  const [selectedSituation, setSelectedSituation] = useState<SituationDefinition | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [triageAnswers, setTriageAnswers] = useState<Record<string, any>>({});
  const [detectedAssets, setDetectedAssets] = useState<any[]>([]);
  const [detecting, setDetecting] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [wizardError, setWizardError] = useState("");

  const fetchSituations = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/situations");
      if (res.ok) {
        const data = await res.json();
        setActiveSituations(data.situations || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSituations();
  }, []);

  useEffect(() => {
    if (preselected) {
      const def = SITUATION_CATALOG.find((s) => s.key === preselected);
      if (def) startTriageWizard(def);
    }
  }, [preselected]);

  const startTriageWizard = (def: SituationDefinition) => {
    setSelectedSituation(def);
    setWizardStep(1);
    setWizardError("");

    // Initialize default answers
    const initial: Record<string, any> = {};
    def.questions.forEach((q) => {
      initial[q.id] = q.type === "boolean" ? false : q.options?.[0]?.value || "";
    });
    setTriageAnswers(initial);
  };

  const handleNextToAnalysis = async () => {
    if (!selectedSituation) return;
    setWizardStep(2);
    setDetecting(true);

    try {
      const res = await fetch("/api/situations/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ situationKey: selectedSituation.key }),
      });

      if (res.ok) {
        const json = await res.json();
        setDetectedAssets(json.assets || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDetecting(false);
    }
  };

  const handleLaunchWorkflow = async () => {
    if (!selectedSituation) return;
    setLaunching(true);
    setWizardError("");

    try {
      const res = await fetch("/api/situations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          situationKey: selectedSituation.key,
          triageAnswers,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setWizardError(json.error || "Failed to initiate workflow");
        setLaunching(false);
        return;
      }

      // Route directly to the generated situation command center
      setSelectedSituation(null);
      router.push(`/dashboard/situations/${json.situation.id}`);
    } catch (err) {
      setWizardError("Network error while generating action plan.");
      setLaunching(false);
    }
  };

  const getSituationIcon = (key: string) => {
    switch (key) {
      case "VEHICLE_ACCIDENT":
        return <Car className="w-6 h-6 text-red-600" />;
      case "HOME_EMERGENCY":
        return <Home className="w-6 h-6 text-amber-600" />;
      case "TRAVEL_PROBLEM":
        return <Plane className="w-6 h-6 text-blue-600" />;
      case "FINANCIAL_ISSUE":
        return <CreditCard className="w-6 h-6 text-purple-600" />;
      case "DOCUMENT_EXPIRY":
        return <FileText className="w-6 h-6 text-indigo-600" />;
      case "SECURITY_ISSUE":
        return <Lock className="w-6 h-6 text-red-600" />;
      case "DELIVERY_DISPUTE":
        return <Package className="w-6 h-6 text-slate-600" />;
      case "MAINTENANCE_EMERGENCY":
        return <Wrench className="w-6 h-6 text-amber-600" />;
      case "PERSONAL_EMERGENCY":
        return <HeartPulse className="w-6 h-6 text-rose-600" />;
      default:
        return <ShieldAlert className="w-6 h-6 text-indigo-600" />;
    }
  };

  return (
    <div className="space-y-10 max-w-6xl">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold mb-3 border border-red-200">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Core Emergency Intelligence Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Situation Center
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
          Select an incident to triage the situation, audit your stored assets, and automatically
          generate a prioritized, legal, and operational action checklist.
        </p>
      </div>

      {/* Active Workflows Section */}
      {activeSituations.filter((s) => s.status === "ACTIVE").length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
            <h2 className="text-base font-bold text-slate-900">Ongoing Active Situations</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeSituations
              .filter((s) => s.status === "ACTIVE")
              .map((sit) => {
                const completedCount =
                  sit.actions?.filter((a: any) => a.status === "COMPLETED").length || 0;
                const totalCount = sit.actions?.length || 0;
                const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

                return (
                  <div
                    key={sit.id}
                    className="p-5 rounded-2xl bg-white border border-red-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-red-700 uppercase tracking-wider">
                          {sit.severity} Emergency
                        </span>
                        <StatusBadge status={sit.status} />
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{sit.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{sit.description}</p>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
                          <span className="font-semibold">Action Plan Progress</span>
                          <span className="font-mono">
                            {completedCount} of {totalCount} completed ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Started: {new Date(sit.startedAt).toLocaleString()}
                      </span>
                      <Link
                        href={`/dashboard/situations/${sit.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-all"
                      >
                        <span>Open Command Center</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Catalog of Situations */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Choose a Life Situation to Handle</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SITUATION_CATALOG.map((item) => (
            <div
              key={item.key}
              onClick={() => startTriageWizard(item)}
              className="group cursor-pointer bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 group-hover:bg-indigo-50 border border-slate-100 group-hover:border-indigo-100 flex items-center justify-center transition-colors">
                    {getSituationIcon(item.key)}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      item.category === "EMERGENCY"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : item.category === "URGENT"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {item.category}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 font-semibold block mb-1.5 uppercase tracking-wider">
                    Required Assets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.requiredInformation.map((req, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium"
                      >
                        {req.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                <span>Start Triage Workflow</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Multi-Step Triage Wizard Modal */}
      <Modal
        isOpen={!!selectedSituation}
        onClose={() => setSelectedSituation(null)}
        title={selectedSituation ? `Triage: ${selectedSituation.title}` : ""}
        subtitle={
          wizardStep === 1
            ? "Step 1 of 3: Incident Context & Severity Assessment"
            : wizardStep === 2
            ? "Step 2 of 3: Vault Information & Asset Audit"
            : "Step 3 of 3: Action Checklist Preview & Launch"
        }
        maxWidth="xl"
      >
        {selectedSituation && (
          <div className="space-y-6">
            {wizardError && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{wizardError}</span>
              </div>
            )}

            {/* STEP 1: Context Questionnaire */}
            {wizardStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  Answer these rapid triage questions so LifeFlow can dynamically determine urgency,
                  contact the correct authorities, and configure your response checklist.
                </p>

                <div className="space-y-3">
                  {selectedSituation.questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors"
                    >
                      <label className="block text-xs font-semibold text-slate-800 mb-2">
                        {q.question}
                      </label>

                      {q.type === "boolean" ? (
                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="radio"
                              name={q.id}
                              checked={triageAnswers[q.id] === true}
                              onChange={() =>
                                setTriageAnswers({ ...triageAnswers, [q.id]: true })
                              }
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>Yes</span>
                          </label>

                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="radio"
                              name={q.id}
                              checked={triageAnswers[q.id] === false}
                              onChange={() =>
                                setTriageAnswers({ ...triageAnswers, [q.id]: false })
                              }
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>No</span>
                          </label>
                        </div>
                      ) : q.type === "select" ? (
                        <select
                          value={triageAnswers[q.id]}
                          onChange={(e) =>
                            setTriageAnswers({ ...triageAnswers, [q.id]: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {q.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedSituation(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleNextToAnalysis}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
                  >
                    <span>Analyze Stored Assets</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Smart Information Detection Audit */}
            {wizardStep === 2 && (
              <div className="space-y-4">
                <div className="bg-indigo-50/70 p-3.5 rounded-xl border border-indigo-100 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-indigo-900 leading-relaxed">
                    <span className="font-bold">LifeFlow Smart Information Analysis</span>
                    <p className="mt-0.5 text-indigo-700">
                      Cross-referencing your personal vault, emergency contacts, registered vehicles,
                      and documents against the incident requirements.
                    </p>
                  </div>
                </div>

                {detecting ? (
                  <div className="py-12 text-center text-xs text-slate-500 animate-pulse space-y-2">
                    <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto"></div>
                    <p>Connecting relevant information...</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {detectedAssets.map((asset, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                          asset.found
                            ? "bg-emerald-50/40 border-emerald-200 text-emerald-900"
                            : "bg-amber-50/50 border-amber-200 text-amber-900"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {asset.found ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold">{asset.label}</span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  asset.found
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {asset.found ? "Available ✓" : "Missing ⚠"}
                              </span>
                            </div>

                            {asset.found && asset.itemDetails ? (
                              <p className="text-xs text-slate-700 font-medium mt-1">
                                {asset.itemDetails.name}{" "}
                                {asset.itemDetails.detail && (
                                  <span className="text-slate-500">({asset.itemDetails.detail})</span>
                                )}
                              </p>
                            ) : (
                              <p className="text-xs text-amber-800 mt-1">{asset.recommendation}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Back to Questions
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    disabled={detecting}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
                  >
                    <span>Preview Action Checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Action Checklist Preview & Confirm Launch */}
            {wizardStep === 3 && (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Generated Action Plan Preview ({selectedSituation.actionTemplates.length} Tasks)
                  </h4>
                  <p className="text-xs text-slate-500">
                    These items will be created into your live Action Center with priority rankings
                    and direct linkages.
                  </p>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {selectedSituation.actionTemplates.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-start gap-3"
                    >
                      <span className="text-xs font-mono font-bold text-slate-400 w-5">
                        #{idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-semibold text-slate-900">{item.title}</h5>
                          <StatusBadge status={item.priority} />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Back to Asset Audit
                  </button>
                  <button
                    type="button"
                    onClick={handleLaunchWorkflow}
                    disabled={launching}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md shadow-red-600/20 transition-all disabled:opacity-50"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>{launching ? "Generating Checklist..." : "Launch Emergency Action Plan"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function SituationsHubPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-6xl animate-pulse py-8">
          <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      }
    >
      <SituationsHubContent />
    </Suspense>
  );
}

