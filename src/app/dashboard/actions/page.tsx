"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Plus,
  Filter,
  Check,
  RotateCcw,
  Calendar,
  Clock,
  Phone,
  FileText,
  Trash2,
  Edit2,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ActionCenterPage() {
  const [actions, setActions] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "HIGH",
    dueDate: "",
    notes: "",
  });

  const fetchActions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (priorityFilter) params.set("priority", priorityFilter);
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/actions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setActions(data.actions || []);
        setStats(data.stats || {});
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActions();
  }, [priorityFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingAction(null);
    setFormData({
      title: "",
      description: "",
      priority: "HIGH",
      dueDate: "",
      notes: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (action: any) => {
    setEditingAction(action);
    setFormData({
      title: action.title,
      description: action.description || "",
      priority: action.priority,
      dueDate: action.dueDate ? action.dueDate.split("T")[0] : "",
      notes: action.notes || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingAction ? `/api/actions/${editingAction.id}` : "/api/actions";
      const method = editingAction ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save action");
      } else {
        setModalOpen(false);
        setSuccess(editingAction ? "Action updated" : "Action task created");
        setTimeout(() => setSuccess(""), 3000);
        fetchActions();
      }
    } catch (err) {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const updateActionStatus = async (action: any, newStatus: string) => {
    try {
      const res = await fetch(`/api/actions/${action.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchActions();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete action task "${title}"?`)) return;
    try {
      const res = await fetch(`/api/actions/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchActions();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header & New Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Action Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            Central execution command for all incident response tasks, checklists, and follow-ups.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Action Task</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {/* Priority Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase">Critical Priority</span>
          <div className="text-2xl font-extrabold text-red-600 mt-1">
            {stats.criticalCount || 0}
          </div>
          <span className="text-[11px] text-slate-500">Immediate action needed</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase">High Priority</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.highCount || 0}</div>
          <span className="text-[11px] text-slate-500">Handle promptly</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase">Pending In Queue</span>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">
            {stats.pendingCount || 0}
          </div>
          <span className="text-[11px] text-slate-500">Active operational items</span>
        </div>

        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 uppercase">Completed Tasks</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {stats.completedCount || 0}
          </div>
          <span className="text-[11px] text-slate-500">Audited in activity log</span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Priorities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="SKIPPED">Skipped</option>
        </select>
      </div>

      {/* Action Items List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      ) : actions.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No action tasks found"
          description="When you start an emergency situation or create custom tasks, they appear here prioritized by urgency."
          actionText="Create Action Task"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-3">
          {actions.map((act) => (
            <div
              key={act.id}
              className={`p-5 rounded-2xl border transition-all ${
                act.status === "COMPLETED"
                  ? "bg-slate-50/80 border-slate-200 opacity-80"
                  : act.priority === "CRITICAL"
                  ? "bg-red-50/20 border-red-200/80 shadow-xs"
                  : "bg-white border-slate-200/80 shadow-xs hover:shadow-sm"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 flex-1">
                  <button
                    onClick={() =>
                      updateActionStatus(
                        act,
                        act.status === "COMPLETED" ? "PENDING" : "COMPLETED"
                      )
                    }
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors mt-0.5 ${
                      act.status === "COMPLETED"
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                        : "border-slate-300 hover:border-indigo-600 bg-white"
                    }`}
                    title="Mark Complete"
                  >
                    {act.status === "COMPLETED" && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <StatusBadge status={act.priority} />
                      <StatusBadge status={act.status} />

                      {act.situation && (
                        <Link
                          href={`/dashboard/situations/${act.situation.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 hover:bg-indigo-100"
                        >
                          <ShieldAlert className="w-3 h-3" />
                          <span>{act.situation.title}</span>
                        </Link>
                      )}
                    </div>

                    <h3
                      className={`text-sm font-bold ${
                        act.status === "COMPLETED"
                          ? "line-through text-slate-500"
                          : "text-slate-900"
                      }`}
                    >
                      {act.title}
                    </h3>

                    {act.description && (
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {act.description}
                      </p>
                    )}

                    {/* Linked Contact / Document Links */}
                    {(act.linkedContact || act.linkedDoc) && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {act.linkedContact && (
                          <a
                            href={`tel:${act.linkedContact.phone}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>
                              Call {act.linkedContact.name} ({act.linkedContact.phone})
                            </span>
                          </a>
                        )}

                        {act.linkedDoc && (
                          <Link
                            href="/dashboard/documents"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>View {act.linkedDoc.name}</span>
                          </Link>
                        )}
                      </div>
                    )}

                    {act.notes && (
                      <p className="text-xs text-slate-500 mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100 italic">
                        "{act.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Right controls: Due date, skip, edit, delete */}
                <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-2 text-right">
                  {act.dueDate && (
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <Clock className="w-3 h-3" />
                      <span>Due: {new Date(act.dueDate).toLocaleDateString()}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    {act.status !== "SKIPPED" && act.status !== "COMPLETED" && (
                      <button
                        onClick={() => updateActionStatus(act, "SKIPPED")}
                        className="px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 bg-slate-100 rounded-lg"
                      >
                        Skip
                      </button>
                    )}

                    <button
                      onClick={() => openEditModal(act)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(act.id, act.title)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for New / Edit Action */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAction ? "Edit Action Task" : "Create Action Task"}
        subtitle="Track critical steps and set priorities for swift execution"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Action Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Call Insurance Adjuster with Case #"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="CRITICAL">Critical (Immediate)</option>
                <option value="HIGH">High (Within hours)</option>
                <option value="MEDIUM">Medium (Within days)</option>
                <option value="LOW">Low (When convenient)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed steps, phone numbers to dial, or documentation required..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Logs</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Record progress updates or adjuster claim numbers..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : editingAction ? "Save Changes" : "Create Action"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
