"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShieldAlert,
  CheckSquare,
  UserCheck,
  PhoneCall,
  FileText,
  Car,
  Home,
  CreditCard,
  Wrench,
  Bell,
  History,
  BarChart3,
  Settings,
  LogOut,
  Sparkles,
  RefreshCw,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/situations", label: "Situation Hub", icon: ShieldAlert, highlight: true },
  { href: "/dashboard/actions", label: "Action Center", icon: CheckSquare },
  { href: "/dashboard/vault", label: "Personal Vault", icon: UserCheck },
  { href: "/dashboard/contacts", label: "Emergency Contacts", icon: PhoneCall },
  { href: "/dashboard/documents", label: "Documents", icon: FileText },
  { href: "/dashboard/vehicles", label: "Vehicles", icon: Car },
  { href: "/dashboard/home", label: "Home & Utilities", icon: Home },
  { href: "/dashboard/finance", label: "Finance & Bills", icon: CreditCard },
  { href: "/dashboard/maintenance", label: "Maintenance", icon: Wrench },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/history", label: "Activity History", icon: History },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickSeedDemo = async () => {
    if (!confirm("Import full demo scenario? This will populate sample contacts, vehicle, documents, and an active accident workflow.")) return;
    setLoadingAction("seed");
    try {
      const res = await fetch("/api/demo", { method: "POST" });
      if (res.ok) {
        window.location.reload();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } border-r border-slate-800`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-slate-800/80">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-brand-400 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/25">
              LF
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">LifeFlow</span>
              <span className="block text-[10px] text-indigo-400 font-medium tracking-wider uppercase">
                Action Hub
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose()}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/20"
                    : item.highlight
                    ? "text-indigo-300 hover:text-white hover:bg-slate-800/80 bg-indigo-950/30 border border-indigo-900/40"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : item.highlight ? "text-indigo-400" : "text-slate-400"}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Demo Data Quick Trigger & User Controls */}
        <div className="p-3 border-t border-slate-800 space-y-2 bg-slate-900/80">
          <button
            onClick={handleQuickSeedDemo}
            disabled={loadingAction === "seed"}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-amber-300 bg-amber-950/40 hover:bg-amber-950/70 border border-amber-800/50 rounded-xl transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{loadingAction === "seed" ? "Importing..." : "Demo Data Import"}</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-slate-800/60 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
