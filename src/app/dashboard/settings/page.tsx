"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  User,
  Lock,
  Sparkles,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Shield,
  Save,
  LogOut,
  Bell,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [wipeLoading, setWipeLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const json = await res.json();
        setUser(json.user);
        setProfileForm({
          name: json.user?.name || "",
          phone: json.user?.phone || "",
          address: json.user?.address || "",
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });

      if (res.ok) {
        setMessage("Profile updated successfully");
        setTimeout(() => setMessage(""), 3000);
        fetchProfile();
      } else {
        const json = await res.json();
        setError(json.error || "Failed to update profile");
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImportDemo = async () => {
    if (
      !confirm(
        "Import full LifeFlow demonstration scenario? This will create realistic vehicles, insurance documents, emergency contacts, utility records, and a live Vehicle Accident emergency workflow."
      )
    )
      return;

    setDemoLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/demo", { method: "POST" });
      const json = await res.json();
      if (res.ok) {
        setMessage("Demo scenario imported successfully! Redirecting to Overview...");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      } else {
        setError(json.error || "Failed to import demo data");
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setDemoLoading(false);
    }
  };

  const handleWipeData = async () => {
    if (
      !confirm(
        "CAUTION: Are you sure you want to wipe all your operational records (documents, vehicles, actions, situations, contacts)? Your user login will remain, but the account will return to a completely empty state."
      )
    )
      return;

    setWipeLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/demo", { method: "DELETE" });
      if (res.ok) {
        setMessage("All operational records wiped. Account is now completely clean.");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      }
    } catch (err) {
      setError("Failed to wipe data.");
    } finally {
      setWipeLoading(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl animate-pulse">
        <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
        <div className="h-64 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile & Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal details, account security, and demonstration controls.
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Demonstration Scenario Controls */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 to-slate-900 text-white border border-indigo-900/60 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Demonstration Scenario Controller</span>
            </div>
            <h3 className="text-lg font-bold">Try the Full LifeFlow Emergency Experience</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              New accounts start strictly empty. You can intentionally import our realistic
              demonstration dataset to test the full lifecycle: Vehicle, Insurance Policy, Emergency
              Contacts, and an active Vehicle Accident workflow.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
          <button
            onClick={handleImportDemo}
            disabled={demoLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{demoLoading ? "Importing Scenario..." : "Import Demo Data Scenario"}</span>
          </button>

          <button
            onClick={handleWipeData}
            disabled={wipeLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-red-950/80 hover:text-red-300 border border-slate-700 text-slate-300 text-xs font-semibold transition-all disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{wipeLoading ? "Wiping Data..." : "Reset / Wipe All Records"}</span>
          </button>
        </div>
      </div>

      {/* Section 2: Account Profile */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Account Details</h3>
            <p className="text-xs text-slate-500">Primary user contact details</p>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Residence Address
              </label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                placeholder="123 Street, City, State"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end pt-3">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingProfile ? "Saving..." : "Save Profile Details"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Section 3: Session Security */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Session & Security</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Securely sign out of your account on this device.
            </p>
          </div>

          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
