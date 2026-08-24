import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  Users,
  Building2,
  Award,
  Calendar,
  BarChart3,
  TrendingUp,
  FileCheck2,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { isAuthenticated, role, getDashboardPath } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-['Plus_Jakarta_Sans',sans-serif] selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/20 to-pink-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[800px] -left-40 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 glass-card border-b border-slate-800/80 px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg text-white tracking-tight">NexPlacement</span>
            <span className="text-[10px] text-indigo-400 block font-bold uppercase tracking-wider -mt-1">
              Campus Recruitment Portal
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to={getDashboardPath(role)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 pb-16 px-4 sm:px-6 max-w-6xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-6 animate-pulse">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Next-Gen MERN Campus Placement Management</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15] max-w-4xl mx-auto">
          Revolutionize Campus Placements with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            Automated Intelligence
          </span>
        </h1>

        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto mt-6 leading-relaxed">
          Digitize the complete recruitment lifecycle: Profile building, automated eligibility checking, corporate placement drives, live interview scheduling, multi-stage status tracking, and executive analytics.
        </p>

        {/* Hero CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold shadow-xl shadow-indigo-600/30 transition flex items-center justify-center gap-2"
          >
            <span>Register as Student / Recruiter</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl glass-card hover:bg-slate-800/80 text-slate-200 text-sm font-bold border border-slate-700 transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4 text-indigo-400" />
            <span>Sign In with Demo Accounts</span>
          </Link>
        </div>

        {/* Live Metrics Ticker */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <p className="text-2xl sm:text-3xl font-black text-emerald-400">94.8%</p>
            <p className="text-xs text-slate-400 font-medium mt-1">Placement Conversion</p>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <p className="text-2xl sm:text-3xl font-black text-indigo-400">₹32 LPA</p>
            <p className="text-xs text-slate-400 font-medium mt-1">Highest Package</p>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <p className="text-2xl sm:text-3xl font-black text-purple-400">120+</p>
            <p className="text-xs text-slate-400 font-medium mt-1">Corporate Partners</p>
          </div>
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <p className="text-2xl sm:text-3xl font-black text-amber-400">100%</p>
            <p className="text-xs text-slate-400 font-medium mt-1">Automated Eligibility</p>
          </div>
        </div>
      </section>

      {/* Corporate Partners Banner */}
      <section className="py-8 border-y border-slate-800/80 bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
            Trusted by Top Industry Recruiters & Global Tech Giants
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-80">
            <div className="flex items-center gap-2 font-black text-lg text-slate-300">
              <span className="w-3 h-3 rounded-full bg-blue-500" /> Google
            </div>
            <div className="flex items-center gap-2 font-black text-lg text-slate-300">
              <span className="w-3 h-3 rounded-full bg-teal-400" /> Microsoft
            </div>
            <div className="flex items-center gap-2 font-black text-lg text-slate-300">
              <span className="w-3 h-3 rounded-full bg-amber-400" /> Amazon
            </div>
            <div className="flex items-center gap-2 font-black text-lg text-slate-300">
              <span className="w-3 h-3 rounded-full bg-indigo-400" /> TCS Digital
            </div>
            <div className="flex items-center gap-2 font-black text-lg text-slate-300">
              <span className="w-3 h-3 rounded-full bg-purple-400" /> Infosys
            </div>
          </div>
        </div>
      </section>

      {/* Key Feature Pillars */}
      <section className="py-20 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Designed for Every Stakeholder
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Tailored experiences for Placement Officers, Corporate Recruiters, and Student Candidates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Student */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col justify-between hover:border-indigo-500/40 transition">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Student Candidates</h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Build academic profile & upload PDF resume</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Instant real-time drive eligibility evaluation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Visual multi-stage application timeline tracking</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Upcoming interview call notifications & links</span>
                </li>
              </ul>
            </div>
            <Link
              to="/login?role=STUDENT"
              className="mt-6 pt-4 border-t border-slate-800 text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center justify-between"
            >
              <span>Explore Student Portal</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2: Recruiter */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col justify-between hover:border-purple-500/40 transition">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Corporate Recruiters</h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>Post campus drives with automated eligibility criteria</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>Filter candidate pool by CGPA, branch, and backlogs</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>Schedule interview rounds & meeting links</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>Log interviewer scores & extend final offers</span>
                </li>
              </ul>
            </div>
            <Link
              to="/login?role=RECRUITER"
              className="mt-6 pt-4 border-t border-slate-800 text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center justify-between"
            >
              <span>Explore Recruiter Portal</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 3: Admin */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col justify-between hover:border-amber-500/40 transition">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Placement Officers</h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Executive dashboards with Recharts analytics</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Department-wise conversion & salary tier distribution</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Master audit of drives, applications & interviews</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>One-click CSV placement report exports</span>
                </li>
              </ul>
            </div>
            <Link
              to="/login?role=ADMIN"
              className="mt-6 pt-4 border-t border-slate-800 text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center justify-between"
            >
              <span>Explore Admin Portal</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Workflow Stepper */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto bg-slate-900/60 rounded-3xl border border-slate-800/80 p-8 sm:p-12 my-12">
        <h2 className="text-xl sm:text-3xl font-black text-white text-center mb-10">
          How the Placement Process Works
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-lg shadow-indigo-600/30">
              1
            </span>
            <h4 className="text-sm font-bold text-white">Profile & Resume</h4>
            <p className="text-xs text-slate-400">
              Students upload academic scores, backlogs, skills, and PDF resume.
            </p>
          </div>

          <div className="space-y-2">
            <span className="w-8 h-8 rounded-xl bg-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-lg shadow-purple-600/30">
              2
            </span>
            <h4 className="text-sm font-bold text-white">Drive Announcement</h4>
            <p className="text-xs text-slate-400">
              Recruiters announce drives; Automated Engine checks student eligibility.
            </p>
          </div>

          <div className="space-y-2">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-lg shadow-blue-600/30">
              3
            </span>
            <h4 className="text-sm font-bold text-white">Test & Interview</h4>
            <p className="text-xs text-slate-400">
              Candidates complete online tests and video interview rounds with score cards.
            </p>
          </div>

          <div className="space-y-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-lg shadow-emerald-600/30">
              4
            </span>
            <h4 className="text-sm font-bold text-white">Selection & Report</h4>
            <p className="text-xs text-slate-400">
              Offers extended, students marked Placed, and reports exported.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-white">NexPlacement Portal</span>
            <span>© {new Date().getFullYear()} All Rights Reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/login" className="hover:text-slate-300">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-slate-300">
              Register
            </Link>
            <Link to="/login?admin=true" className="hover:text-slate-300">
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
