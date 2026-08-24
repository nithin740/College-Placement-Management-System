import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Shield, Sparkles, User, Building, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isExpired = searchParams.get('expired');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}! 🎉`);
      navigate(getDashboardPath(user.role));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Demo Logins
  const handleQuickLogin = async (demoEmail, demoPassword) => {
    try {
      setSubmitting(true);
      setEmail(demoEmail);
      setPassword(demoPassword);
      const user = await login(demoEmail, demoPassword);
      toast.success(`Logged in as ${user.name} (${user.role})`);
      navigate(getDashboardPath(user.role));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 bg-slate-950 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Left Pane: Brand Highlight & Glowing Ambient Banner (visible on md+) */}
      <div className="hidden md:flex md:col-span-5 lg:col-span-6 bg-slate-950/80 border-r border-slate-900/60 relative items-center justify-center p-8 lg:p-12 overflow-hidden">
        {/* Glow ambient background meshes */}
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-gradient-to-tr from-indigo-600/25 via-purple-600/15 to-pink-600/10 rounded-full blur-[90px] animate-float-glow pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[280px] h-[280px] bg-blue-600/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

        <div className="max-w-md w-full relative z-10 space-y-8 text-center md:text-left">
          {/* Logo Brand */}
          <div className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl shadow-indigo-500/20">
              <Sparkles className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight shimmer-text block">NexPlacement</span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-bold uppercase tracking-widest">
                Drive Automation
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl lg:text-4xl xl:text-5xl font-black text-white tracking-tight leading-tight">
              Digitizing the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                Placement Lifecycle
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Experience the next generation of campus recruitments. Automate eligibility checkups, post-placement drives, schedule interviews, and audit student hires through high-fidelity visual statistics.
            </p>
          </div>

          {/* Core Feature Checklist */}
          <div className="space-y-3 pt-6 border-t border-slate-900/80">
            <div className="flex items-center gap-3 text-xs text-slate-300 font-bold">
              <span className="w-5 h-5 rounded-lg bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400 font-mono">1</span>
              <span>Dual-Layer Automated Eligibility Checking</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 font-bold">
              <span className="w-5 h-5 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 font-mono">2</span>
              <span>Interactive Application timelines & Scheduler</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 font-bold">
              <span className="w-5 h-5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 font-mono">3</span>
              <span>MERN Analytics & Dynamic Placements Report</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Pane: Login Card Form (visible on all screens) */}
      <div className="md:col-span-7 lg:col-span-6 flex items-center justify-center p-4 sm:p-8 lg:p-12 relative overflow-hidden">
        {/* Glow ambient background on mobile */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl md:hidden pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl md:hidden pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          
          {/* Header for mobile view */}
          <div className="text-center mb-8 md:hidden">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-xl shadow-indigo-500/10 mb-3">
              <Sparkles className="w-8 h-8 text-white animate-pulse" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight shimmer-text inline-block">NexPlacement Portal</h1>
            <p className="text-xs text-slate-400 mt-1">
              College Placement Management & Drive Automation System
            </p>
          </div>

          {isExpired && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Your session has expired. Please log in again.</span>
            </div>
          )}

          {/* Form container */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800/80 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-black text-white">Welcome Back!</h2>
              <p className="text-xs text-slate-400 mt-0.5">Please sign in to access your portal account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@college.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 hover:scale-[1.02] active:scale-95 duration-200"
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Access Buttons */}
            <div className="mt-8 pt-6 border-t border-slate-800/80">
              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest text-center mb-4">
                ⚡ Quick Demo Logins
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@college.com', 'Admin@123')}
                  disabled={submitting}
                  className="p-3 rounded-xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 hover:border-amber-500/40 text-amber-300 text-[11px] font-bold text-center transition-all duration-300 flex flex-col items-center justify-center gap-1 shadow-sm glow-shortlisted"
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>Admin</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('rahul.cse@college.com', 'Student@123')}
                  disabled={submitting}
                  className="p-3 rounded-xl bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-300 text-[11px] font-bold text-center transition-all duration-300 flex flex-col items-center justify-center gap-1 shadow-sm glow-interview"
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('recruiter.google@tech.com', 'Recruiter@123')}
                  disabled={submitting}
                  className="p-3 rounded-xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/20 hover:border-purple-500/40 text-purple-300 text-[11px] font-bold text-center transition-all duration-300 flex flex-col items-center justify-center gap-1 shadow-sm glow-test"
                >
                  <Building className="w-4 h-4 text-purple-400" />
                  <span>Recruiter</span>
                </button>
              </div>
            </div>

            <div className="mt-6 text-center text-xs text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
                Register Here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
