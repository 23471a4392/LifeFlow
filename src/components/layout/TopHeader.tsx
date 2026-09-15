"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, Bell, ShieldAlert, User, CheckCircle2 } from "lucide-react";

interface TopHeaderProps {
  onMenuClick: () => void;
}

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [userName, setUserName] = useState<string>("User");

  useEffect(() => {
    async function loadHeaderData() {
      try {
        const [notifRes, userRes] = await Promise.all([
          fetch("/api/notifications"),
          fetch("/api/auth/me"),
        ]);
        if (notifRes.ok) {
          const data = await notifRes.json();
          setUnreadCount(data.unreadCount || 0);
        }
        if (userRes.ok) {
          const data = await userRes.json();
          if (data.user?.name) setUserName(data.user.name);
        }
      } catch (e) {
        // silent fallback
      }
    }
    loadHeaderData();
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>LifeFlow Protection Active</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Emergency Trigger Button */}
        <Link
          href="/dashboard/situations"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm shadow-red-600/20 transition-all"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Start Situation</span>
        </Link>

        {/* Notifications Icon with Badge */}
        <Link
          href="/dashboard/notifications"
          className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

        {/* Profile Link */}
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200/60"
        >
          <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-medium text-slate-700 hidden md:inline max-w-[120px] truncate">
            {userName}
          </span>
        </Link>
      </div>
    </header>
  );
}
