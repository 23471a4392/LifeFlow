import Link from "next/link";
import {
  ShieldAlert,
  FileCheck2,
  CheckCircle2,
  Lock,
  ArrowRight,
  Car,
  Home,
  PhoneCall,
  FileText,
  Activity,
  Layers,
  Sparkles,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-brand-400 flex items-center justify-center text-white font-extrabold shadow-lg shadow-indigo-500/20 text-lg">
              LF
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">LifeFlow</span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-indigo-950 text-indigo-300 border border-indigo-800/60 rounded-full">
                Action Hub
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 px-6 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))]"></div>
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-medium text-indigo-300 mb-8 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Smart Personal Emergency & Important-Actions Hub</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            When life gets complicated, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-brand-300 to-indigo-200">
              know exactly what to do.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            LifeFlow organizes your important information and turns unexpected situations into
            clear, actionable workflows.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-xl shadow-indigo-600/30 transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all"
            >
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Diagram Section */}
      <section className="py-20 px-6 border-y border-slate-800 bg-slate-950/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-3">
              The LifeFlow Philosophy
            </h2>
            <p className="text-3xl font-bold text-white tracking-tight">
              Information alone is passive. LifeFlow makes it actionable.
            </p>
          </div>

          {/* Workflow Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center hover:border-slate-700 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-800/50 font-bold">
                1
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Store Information</h3>
              <p className="text-xs text-slate-400">
                Safely catalogue vehicles, insurance policies, contacts & documents.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center hover:border-slate-700 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-800/50 font-bold">
                2
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Choose Situation</h3>
              <p className="text-xs text-slate-400">
                Select from Vehicle Accident, Home Flood, Travel Issue, or Medical emergency.
              </p>
            </div>

            <div className="bg-slate-900 border border-indigo-600/40 rounded-2xl p-6 text-center shadow-lg shadow-indigo-600/10 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-4 font-bold">
                3
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Connect Information</h3>
              <p className="text-xs text-indigo-200">
                LifeFlow automatically cross-checks your records and identifies missing info.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center hover:border-slate-700 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-800/50 font-bold">
                4
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Get Action Plan</h3>
              <p className="text-xs text-slate-400">
                Generate an immediate checklist prioritized by urgency and legal needs.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center hover:border-slate-700 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-800/50 font-bold">
                5
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Track Resolution</h3>
              <p className="text-xs text-slate-400">
                Execute tasks, dial contacts directly, submit claims, and audit history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-3">
            Platform Capabilities
          </h2>
          <p className="text-3xl font-bold text-white tracking-tight">
            Engineered for real-world preparedness
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-red-950/60 border border-red-800/50 text-red-400 flex items-center justify-center mb-5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Emergency Action Center</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every emergency workflow transforms into trackable, prioritized tasks. Reopen, edit notes, or reschedule actions directly.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-indigo-950/60 border border-indigo-800/50 text-indigo-400 flex items-center justify-center mb-5">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Personal Information Vault</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Securely store identification, allergies, medical directives, and home shutoff valve instructions in one accessible place.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-amber-950/60 border border-amber-800/50 text-amber-400 flex items-center justify-center mb-5">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Automated Expiry Tracking</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Real-time countdowns for passports, driver's licenses, and auto insurance with proactive notifications before deadlines expire.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-blue-950/60 border border-blue-800/50 text-blue-400 flex items-center justify-center mb-5">
              <PhoneCall className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Emergency Contacts Dispatch</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Rank emergency contacts by priority, assign primary next-of-kin, and link contacts directly to incident workflows.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 flex items-center justify-center mb-5">
              <Car className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Vehicle & Home Asset Linking</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Store registration, insurance policy details, plumber/electrician contacts, and shutoff procedures for instant access during emergencies.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all">
            <div className="w-11 h-11 rounded-xl bg-purple-950/60 border border-purple-800/50 text-purple-400 flex items-center justify-center mb-5">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Personal Readiness Analytics</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Visual breakdowns of document validity, task completion rates, recurring financial obligations, and situation audit logs.
            </p>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 px-6 border-t border-slate-800 bg-slate-950/40">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-800/60 text-indigo-400 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            Security and Privacy First
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed mb-8">
            Your personal emergency records belong exclusively to you. Accounts start completely clean
            without fake sample records. Passwords are encrypted with bcrypt, sessions are signed with
            cryptographic JWTs in HTTP-only cookies, and every database query strictly verifies user ownership.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
              <div className="text-indigo-400 font-bold text-sm mb-1">Protected Account</div>
              <div className="text-xs text-slate-500">Bcrypt password hashing & session revocation</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
              <div className="text-indigo-400 font-bold text-sm mb-1">Strict Isolation</div>
              <div className="text-xs text-slate-500">No cross-user access or data leakage</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
              <div className="text-indigo-400 font-bold text-sm mb-1">Audit Trail</div>
              <div className="text-xs text-slate-500">Chronological history of all modifications</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
              <div className="text-indigo-400 font-bold text-sm mb-1">Data Ownership</div>
              <div className="text-xs text-slate-500">One-click data wipe or account removal</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>© 2026 LifeFlow — Smart Personal Emergency & Important-Actions Hub. Built for resilience.</p>
      </footer>
    </div>
  );
}
