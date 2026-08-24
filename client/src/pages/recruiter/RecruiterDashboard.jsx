import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  Award,
  CalendarDays,
  PlusCircle,
  FileCheck2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const RecruiterDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getRecruiterDashboard();
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load recruiter dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <Loader fullScreen message="Loading Recruiter Portal..." />;

  const { company, cards, drives, recentApplicants, upcomingInterviews } = data || {};

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/40">
        <div className="flex items-center gap-4">
          {company?.logo ? (
            <img
              src={company.logo}
              alt={company.companyName}
              className="w-16 h-16 object-contain rounded-2xl p-1.5 bg-white shadow-xl"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center font-bold text-2xl text-purple-400">
              {company?.companyName?.[0] || 'R'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">{company?.companyName || 'Recruiter Portal'}</h1>
              {company?.verified ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Campus Partner
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Verification Pending Admin Review
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {company?.industry} • {company?.location}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/recruiter/create-job"
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Placement Drive</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Active Drives</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white">{cards?.activeDrives || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Live campus drives</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Applicants</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-blue-400">{cards?.totalApplicants || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Candidate profiles</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Shortlisted</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{cards?.shortlisted || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Moved to test/interview</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Interviews</span>
            <CalendarDays className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-indigo-400">{cards?.interviewsScheduled || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Rounds scheduled</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Candidates Selected</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{cards?.selected || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Offers extended</span>
        </div>
      </div>

      {/* Main Grid: Recent Applicants & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applicants */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Candidate Applications</h3>
            </div>
            <Link to="/recruiter/applicants" className="text-xs text-purple-400 hover:text-purple-300 font-semibold">
              Manage All Applicants
            </Link>
          </div>

          {recentApplicants?.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">No candidate applications received yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Candidate Name</th>
                    <th className="pb-3 font-semibold">Branch & CGPA</th>
                    <th className="pb-3 font-semibold">Applied Role</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentApplicants?.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 font-bold text-white">
                        {app.studentId?.userId?.name || 'Candidate'}
                      </td>
                      <td className="py-3 text-slate-300">
                        {app.studentId?.department} • <span className="text-emerald-400 font-bold">{app.studentId?.cgpa} CGPA</span>
                      </td>
                      <td className="py-3 text-indigo-400 font-semibold">{app.jobId?.title}</td>
                      <td className="py-3">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Upcoming Interview Sessions */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Upcoming Interviews</h3>
            </div>
            <Link to="/recruiter/interviews" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
              Scheduler
            </Link>
          </div>

          {upcomingInterviews?.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">No scheduled interviews today.</div>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews?.map((item) => (
                <div key={item._id} className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {item.applicationId?.studentId?.userId?.name || 'Candidate'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                      {item.round} Round
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {new Date(item.date).toLocaleDateString()} at {item.time}
                  </p>
                  {item.meetingLink && (
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 mt-1"
                    >
                      <span>Join Meeting</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
