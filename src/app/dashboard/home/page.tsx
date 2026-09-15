"use client";

import React, { useState, useEffect } from "react";
import {
  Home,
  Plus,
  Wrench,
  Zap,
  Droplets,
  Flame,
  Phone,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit2,
  Shield,
  UserCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function HomePage() {
  const [homes, setHomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    propertyType: "HOUSE",
    emergencyShutoffNotes: "",
  });

  const [contactFormData, setContactFormData] = useState({
    serviceType: "PLUMBER",
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    notes: "",
  });

  const fetchHomes = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/home");
      if (res.ok) {
        const data = await res.json();
        setHomes(data.homes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomes();
  }, []);

  const openCreateHomeModal = () => {
    setFormData({
      name: "",
      address: "",
      propertyType: "HOUSE",
      emergencyShutoffNotes: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openAddContactModal = (homeId: string) => {
    setSelectedHomeId(homeId);
    setContactFormData({
      serviceType: "PLUMBER",
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      notes: "",
    });
    setError("");
    setContactModalOpen(true);
  };

  const handleSaveHome = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/home", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save property");
      } else {
        setModalOpen(false);
        setSuccess("Property added successfully");
        setTimeout(() => setSuccess(""), 3000);
        fetchHomes();
      }
    } catch (err) {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHomeId) return;
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/home/${selectedHomeId}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactFormData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add service contact");
      } else {
        setContactModalOpen(false);
        setSuccess("Emergency contractor added");
        setTimeout(() => setSuccess(""), 3000);
        fetchHomes();
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHome = async (id: string, name: string) => {
    if (!confirm(`Delete property ${name} and its linked contacts?`)) return;
    try {
      const res = await fetch(`/api/home/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccess("Property deleted");
        setTimeout(() => setSuccess(""), 3000);
        fetchHomes();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Home & Utilities</h1>
          <p className="text-sm text-slate-500 mt-1">
            Emergency shutoff instructions, utility accounts, and 24/7 service technicians.
          </p>
        </div>

        <button
          onClick={openCreateHomeModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Property</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-64 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      ) : homes.length === 0 ? (
        <EmptyState
          icon={Home}
          title="No property records stored"
          description="Catalogue your primary home to log water/gas/electric shutoff locations and connect plumbers and electricians to emergency workflows."
          actionText="Add Primary Residence"
          onAction={openCreateHomeModal}
        />
      ) : (
        <div className="space-y-6">
          {homes.map((home) => (
            <div
              key={home.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-sm transition-all"
            >
              {/* Home Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{home.name}</h3>
                    <p className="text-xs text-slate-500">{home.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
                    {home.propertyType}
                  </span>
                  <button
                    onClick={() => handleDeleteHome(home.id, home.name)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Property"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Emergency Shutoff Directives */}
              <div className="mt-4 p-4 rounded-xl bg-amber-50/50 border border-amber-200/60">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-xs mb-1">
                  <Shield className="w-4 h-4 text-amber-600" />
                  <span>Emergency Shutoff Directives (Water / Power / Gas)</span>
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {home.emergencyShutoffNotes ||
                    "No shutoff notes recorded. Click edit to record location of water main and breaker panel."}
                </p>
              </div>

              {/* Linked Service Contractors */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Emergency Service Technicians ({home.serviceContacts?.length || 0})
                  </h4>
                  <button
                    onClick={() => openAddContactModal(home.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Technician</span>
                  </button>
                </div>

                {home.serviceContacts && home.serviceContacts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {home.serviceContacts.map((c: any) => (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white transition-all flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 inline-block mb-1.5">
                            {c.serviceType}
                          </span>
                          <h5 className="text-xs font-bold text-slate-900">{c.companyName}</h5>
                          {c.contactPerson && (
                            <p className="text-[11px] text-slate-500">{c.contactPerson}</p>
                          )}
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                          <a
                            href={`tel:${c.phone}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 font-mono"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{c.phone}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    No emergency technicians registered yet. Add a plumber, electrician, or HVAC contact.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for New Property */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Property"
        subtitle="Catalog address and emergency shutoff valves"
      >
        <form onSubmit={handleSaveHome} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Property Name / Label
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Primary Residence, Downtown Condo"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Address</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="742 Evergreen Terrace, Springfield, OR"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Type</label>
            <select
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              <option value="HOUSE">Single Family House</option>
              <option value="APARTMENT">Apartment</option>
              <option value="CONDO">Condominium</option>
              <option value="TOWNHOUSE">Townhouse</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Emergency Shutoff Instructions
            </label>
            <textarea
              rows={3}
              value={formData.emergencyShutoffNotes}
              onChange={(e) =>
                setFormData({ ...formData, emergencyShutoffNotes: e.target.value })
              }
              placeholder="Water main shutoff: basement northeast corner. Electric panel: garage left wall. Gas shutoff valve: meter outside southeast exterior."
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
              {saving ? "Saving..." : "Save Property"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal for Service Contact */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Add Emergency Technician"
        subtitle="Saved technician will link to home emergency workflows"
      >
        <form onSubmit={handleSaveContact} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Service Specialty
              </label>
              <select
                value={contactFormData.serviceType}
                onChange={(e) =>
                  setContactFormData({ ...contactFormData, serviceType: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value="PLUMBER">Plumber (Leaks & Pipes)</option>
                <option value="ELECTRICIAN">Electrician (Power & Breaker)</option>
                <option value="AC_SERVICE">HVAC / Heating / AC</option>
                <option value="APPLIANCE_REPAIR">Appliance Repair</option>
                <option value="INTERNET">Internet / ISP</option>
                <option value="LOCKSMITH">Locksmith</option>
                <option value="ROOFING">Roofing / Storm Repair</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Service Name
              </label>
              <input
                type="text"
                required
                value={contactFormData.companyName}
                onChange={(e) =>
                  setContactFormData({ ...contactFormData, companyName: e.target.value })
                }
                placeholder="Apex 24/7 Rapid Plumbing"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                24/7 Phone Number
              </label>
              <input
                type="tel"
                required
                value={contactFormData.phone}
                onChange={(e) =>
                  setContactFormData({ ...contactFormData, phone: e.target.value })
                }
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person (Optional)
              </label>
              <input
                type="text"
                value={contactFormData.contactPerson}
                onChange={(e) =>
                  setContactFormData({ ...contactFormData, contactPerson: e.target.value })
                }
                placeholder="Mark Sullivan"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={contactFormData.notes}
              onChange={(e) =>
                setContactFormData({ ...contactFormData, notes: e.target.value })
              }
              placeholder="Has 60-min emergency guarantee, license #EC-48821"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setContactModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Technician"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
