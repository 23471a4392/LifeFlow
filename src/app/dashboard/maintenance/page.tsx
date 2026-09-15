"use client";

import React, { useState, useEffect } from "react";
import {
  Wrench,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Edit2,
  Repeat,
  CheckSquare,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    category: "HOME",
    dueDate: "",
    priority: "MEDIUM",
    recurrence: "NONE",
    notes: "",
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/maintenance");
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      category: "HOME",
      dueDate: "",
      priority: "MEDIUM",
      recurrence: "NONE",
      notes: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (task: any) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      category: task.category,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      priority: task.priority,
      recurrence: task.recurrence,
      notes: task.notes || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingTask ? `/api/maintenance/${editingTask.id}` : "/api/maintenance";
      const method = editingTask ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save task");
      } else {
        setModalOpen(false);
        setSuccess(editingTask ? "Task updated" : "Maintenance task scheduled");
        setTimeout(() => setSuccess(""), 3000);
        fetchTasks();
      }
    } catch (err) {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const toggleTaskComplete = async (task: any) => {
    const nextStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    try {
      const res = await fetch(`/api/maintenance/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          category: task.category,
          dueDate: task.dueDate,
          priority: task.priority,
          recurrence: task.recurrence,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete maintenance task "${title}"?`)) return;
    try {
      const res = await fetch(`/api/maintenance/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccess("Task deleted");
        setTimeout(() => setSuccess(""), 3000);
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Maintenance Module</h1>
          <p className="text-sm text-slate-500 mt-1">
            Preventive inspections, vehicle tune-ups, filter replacements, and scheduled upkeep.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Task</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance scheduled"
          description="Create recurring reminders for AC service, smoke detector battery checks, water filter changes, or car tire rotation."
          actionText="Schedule First Task"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                task.status === "COMPLETED"
                  ? "bg-slate-50 border-slate-200/60 opacity-80"
                  : task.status === "OVERDUE"
                  ? "bg-red-50/20 border-red-200 shadow-xs"
                  : "bg-white border-slate-200/80 shadow-xs hover:shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <button
                  onClick={() => toggleTaskComplete(task)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    task.status === "COMPLETED"
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-slate-300 hover:border-indigo-600 bg-white"
                  }`}
                  title="Mark Complete"
                >
                  {task.status === "COMPLETED" && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                      {task.category}
                    </span>
                    <StatusBadge status={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>

                  <h3
                    className={`text-sm font-semibold ${
                      task.status === "COMPLETED"
                        ? "line-through text-slate-500"
                        : "text-slate-900"
                    }`}
                  >
                    {task.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>

                    {task.recurrence !== "NONE" && (
                      <div className="flex items-center gap-1 text-indigo-600">
                        <Repeat className="w-3.5 h-3.5" />
                        <span className="capitalize">{task.recurrence.toLowerCase()}</span>
                      </div>
                    )}
                  </div>

                  {task.notes && (
                    <p className="text-xs text-slate-500 mt-1.5 italic">"{task.notes}"</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(task)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(task.id, task.title)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Add / Edit */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Edit Maintenance Task" : "Schedule Maintenance"}
        subtitle="Set preventive maintenance and receive automated alerts before due dates"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. HVAC Filter Replacement, Tire Rotation"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="HOME">Home</option>
                <option value="VEHICLE">Vehicle</option>
                <option value="APPLIANCE">Appliance</option>
                <option value="DOCUMENT">Document Renewal</option>
                <option value="HEALTH">Health Checkup</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recurrence Schedule
              </label>
              <select
                value={formData.recurrence}
                onChange={(e) => setFormData({ ...formData, recurrence: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="NONE">One-Time Only</option>
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly (Every 3 mos)</option>
                <option value="BIANNUALLY">Biannually (Every 6 mos)</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes & Technical Specs
            </label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Model number, filter dimensions, technician instructions..."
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
              {saving ? "Saving..." : editingTask ? "Save Changes" : "Schedule Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
