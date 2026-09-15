"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Clock,
  ArrowUpRight,
  TrendingDown,
  AlertCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function FinancePage() {
  const [data, setData] = useState<any>({ subscriptions: [], payments: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<"subscription" | "payment" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [subForm, setSubForm] = useState({
    name: "",
    category: "SOFTWARE",
    amount: "",
    billingFrequency: "MONTHLY",
    nextBillingDate: "",
    notes: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    name: "",
    amount: "",
    dueDate: "",
    category: "BILL",
    recipient: "",
    notes: "",
  });

  const fetchFinance = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/finance");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "subscription",
          ...subForm,
          amount: parseFloat(subForm.amount),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to add subscription");
      } else {
        setModalType(null);
        setSuccess("Subscription tracked");
        setTimeout(() => setSuccess(""), 3000);
        fetchFinance();
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "payment",
          ...paymentForm,
          amount: parseFloat(paymentForm.amount),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to schedule payment");
      } else {
        setModalType(null);
        setSuccess("Payment scheduled");
        setTimeout(() => setSuccess(""), 3000);
        fetchFinance();
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const togglePaymentPaid = async (payment: any) => {
    const nextStatus = payment.status === "PAID" ? "PENDING" : "PAID";
    try {
      const res = await fetch(`/api/finance/${payment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "payment", status: nextStatus }),
      });
      if (res.ok) {
        fetchFinance();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string, type: "subscription" | "payment") => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`/api/finance/${id}?type=${type}`, { method: "DELETE" });
      if (res.ok) {
        fetchFinance();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const stats = data?.stats || { monthlyBurn: 0, upcomingCount: 0, overdueCount: 0 };
  const monthlyBurn = typeof stats?.monthlyBurn === "number" ? stats.monthlyBurn : 0;

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Financial & Subscription Information
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Personal liability tracking, recurring commitments, and upcoming payment reminders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSubForm({
                name: "",
                category: "SOFTWARE",
                amount: "",
                billingFrequency: "MONTHLY",
                nextBillingDate: "",
                notes: "",
              });
              setError("");
              setModalType("subscription");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subscription</span>
          </button>

          <button
            onClick={() => {
              setPaymentForm({
                name: "",
                amount: "",
                dueDate: "",
                category: "BILL",
                recipient: "",
                notes: "",
              });
              setError("");
              setModalType("payment");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Payment</span>
          </button>
        </div>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Monthly Subscription Burn
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              ${monthlyBurn.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-medium">/ month</span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Across {data?.subscriptions?.length || 0} recurring services
          </span>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Upcoming Payments (7 Days)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-blue-600">{stats.upcomingCount}</span>
            <span className="text-xs text-slate-400 font-medium">bills due</span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Automatic alert active</span>
        </div>

        <div
          className={`border p-5 rounded-2xl shadow-xs ${
            stats.overdueCount > 0 ? "bg-red-50/40 border-red-200" : "bg-white border-slate-200/80"
          }`}
        >
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Overdue Payments
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-extrabold ${
                stats.overdueCount > 0 ? "text-red-600" : "text-slate-900"
              }`}
            >
              {stats.overdueCount}
            </span>
            <span className="text-xs text-slate-400 font-medium">unresolved</span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {stats.overdueCount > 0 ? "Immediate attention required" : "All payments current"}
          </span>
        </div>
      </div>

      {/* Two Columns: Payments Schedule & Active Subscriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payments List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Upcoming & Scheduled Payments</h2>
            <span className="text-xs text-slate-500">{data.payments?.length || 0} total</span>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>
              ))}
            </div>
          ) : data.payments?.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No payments scheduled"
              description="Track mortgage, rent, insurance premiums, or utility bills to avoid late fees."
              actionText="Schedule Payment"
              onAction={() => setModalType("payment")}
            />
          ) : (
            <div className="space-y-3">
              {data.payments.map((p: any) => (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                    p.status === "PAID"
                      ? "bg-slate-50 border-slate-200/60 opacity-75"
                      : p.status === "OVERDUE"
                      ? "bg-red-50/30 border-red-200"
                      : "bg-white border-slate-200/80 shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => togglePaymentPaid(p)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        p.status === "PAID"
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 hover:border-indigo-600 bg-white"
                      }`}
                      title="Toggle Paid Status"
                    >
                      {p.status === "PAID" && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>

                    <div>
                      <h4
                        className={`text-sm font-semibold ${
                          p.status === "PAID"
                            ? "line-through text-slate-500"
                            : "text-slate-900"
                        }`}
                      >
                        {p.name}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Due: {new Date(p.dueDate).toLocaleDateString()}
                        {p.recipient && ` • To: ${p.recipient}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 block">
                        ${(p.amount ?? 0).toFixed(2)}
                      </span>
                      <StatusBadge status={p.status} />
                    </div>

                    <button
                      onClick={() => handleDelete(p.id, "payment")}
                      className="p-1.5 text-slate-300 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subscriptions List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Active Subscriptions</h2>
            <span className="text-xs text-slate-500">{data.subscriptions?.length || 0} total</span>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>
              ))}
            </div>
          ) : data.subscriptions?.length === 0 ? (
            <EmptyState
              icon={DollarSign}
              title="No subscriptions tracked"
              description="Keep tabs on cloud storage, roadside assistance, security monitoring, and software tools."
              actionText="Add Subscription"
              onAction={() => setModalType("subscription")}
            />
          ) : (
            <div className="space-y-3">
              {data.subscriptions.map((s: any) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-sm transition-all flex items-center justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {s.category}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-900 mt-1">{s.name}</h4>
                    <p className="text-xs text-slate-500">
                      Next bill: {new Date(s.nextBillingDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 block">
                        ${(s.amount ?? 0).toFixed(2)}
                      </span>
                      <span className="text-[11px] text-slate-400 capitalize">
                        {s.billingFrequency.toLowerCase()}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(s.id, "subscription")}
                      className="p-1.5 text-slate-300 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal for New Subscription */}
      <Modal
        isOpen={modalType === "subscription"}
        onClose={() => setModalType(null)}
        title="Track Subscription"
        subtitle="Monitors recurring cost and calculates monthly burn rate"
      >
        <form onSubmit={handleCreateSubscription} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subscription Name
            </label>
            <input
              type="text"
              required
              value={subForm.name}
              onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
              placeholder="e.g. Cloud Storage 2TB, AAA Roadside"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                required
                value={subForm.category}
                onChange={(e) => setSubForm({ ...subForm, category: e.target.value })}
                placeholder="Software, Utility, Insurance"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recurring Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={subForm.amount}
                onChange={(e) => setSubForm({ ...subForm, amount: e.target.value })}
                placeholder="9.99"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Billing Frequency
              </label>
              <select
                value={subForm.billingFrequency}
                onChange={(e) => setSubForm({ ...subForm, billingFrequency: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Next Billing Date
              </label>
              <input
                type="date"
                required
                value={subForm.nextBillingDate}
                onChange={(e) => setSubForm({ ...subForm, nextBillingDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={subForm.notes}
              onChange={(e) => setSubForm({ ...subForm, notes: e.target.value })}
              placeholder="Card charged, renewal terms..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Record Subscription"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal for New Payment */}
      <Modal
        isOpen={modalType === "payment"}
        onClose={() => setModalType(null)}
        title="Schedule Payment"
        subtitle="Set due dates and receive notifications before charges are due"
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Title</label>
            <input
              type="text"
              required
              value={paymentForm.name}
              onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })}
              placeholder="e.g. Electric Utility Bill, Property Tax"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                placeholder="150.00"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={paymentForm.dueDate}
                onChange={(e) => setPaymentForm({ ...paymentForm, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                required
                value={paymentForm.category}
                onChange={(e) => setPaymentForm({ ...paymentForm, category: e.target.value })}
                placeholder="Bill, Rent, Tax, Loan"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recipient / Payee
              </label>
              <input
                type="text"
                value={paymentForm.recipient}
                onChange={(e) => setPaymentForm({ ...paymentForm, recipient: e.target.value })}
                placeholder="Utility Company, City Treasurer"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={paymentForm.notes}
              onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
              placeholder="Account reference, payment confirmation details..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Schedule Payment"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
