import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Sparkles,
  CalendarDays,
  Award,
  Briefcase,
  ArrowRight,
  TrendingUp,
  Clock,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import JobCard from '../../components/JobCard';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getStudentDashboard();
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <Loader fullScreen message="Loading Student Dashboard..." />;

  const { cards, student, upcomingInterviews, recentApplications, availableEligibleDrives } = data || {};

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 relative overflow-hidden bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Student Portal
              </span>
              <StatusBadge status={student?.placementStatus || 'UNPLACED'} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back, {student?.userId?.name || 'Student'}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Roll No: <span className="font-mono text-indigo-300">{student?.rollNumber}</span> • {student?.department} Dept • Batch of {student?.batch}
            </p>
          </div>

          {/* Profile Completeness Pill */}
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 min-w-[240px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium">Profile Readiness</span>
              <span className="font-bold text-indigo-400">{cards?.profileCompleteness || 0}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mb-2">
              <div
                className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${cards?.profileCompleteness || 0}%` }}
              />
            </div>
            <Link
              to="/student/profile"
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>Update Profile & Resume</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Applications</span>
            <FileCheck2 className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white">{cards?.totalApplications || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Total applied drives</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Shortlisted</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{cards?.shortlistedCount || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">In test/interview</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Interviews</span>
            <CalendarDays className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-indigo-400">{cards?.upcomingInterviewsCount || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Upcoming rounds</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Job Offers</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{cards?.selectedOffersCount || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Final selections</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Eligible Drives</span>
            <Briefcase className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-black text-teal-400">{cards?.eligibleDrivesCount || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Ready to apply</span>
        </div>
      </div>

      {/* Main Content: Upcoming Interviews + Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Upcoming Interviews */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Upcoming Interviews</h3>
              </div>
              <Link
                to="/student/interviews"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                View All
              </Link>
            </div>

            {upcomingInterviews?.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                No interviews scheduled right now.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingInterviews?.map((interview) => (
                  <div
                    key={interview._id}
                    className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">
                        {interview.applicationId?.jobId?.companyId?.companyName || 'Company'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                        {interview.round} Round
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mb-2">
                      📅 {new Date(interview.date).toLocaleDateString()} at {interview.time}
                    </p>
                    {interview.meetingLink && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300"
                      >
                        <span>Join Meeting Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 2-Columns: Recent Applications */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Applications</h3>
            </div>
            <Link
              to="/student/applications"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              All Applications
            </Link>
          </div>

          {recentApplications?.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              You have not applied for any placement drives yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Company / Role</th>
                    <th className="pb-3 font-semibold">Package</th>
                    <th className="pb-3 font-semibold">Applied On</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentApplications?.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 font-medium text-white">
                        <div>
                          <p className="font-bold text-slate-200">{app.jobId?.title}</p>
                          <p className="text-[11px] text-indigo-400">{app.jobId?.companyId?.companyName}</p>
                        </div>
                      </td>
                      <td className="py-3 font-bold text-emerald-400">₹{app.jobId?.package} LPA</td>
                      <td className="py-3 text-slate-400">{new Date(app.appliedAt).toLocaleDateString()}</td>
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
      </div>

      {/* Available Eligible Placement Drives */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Eligible Placement Drives For You</h2>
            <p className="text-xs text-slate-400">Companies where you meet 100% of academic and backlog criteria</p>
          </div>
          <Link to="/student/jobs" className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1">
            <span>Explore All Drives</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {availableEligibleDrives?.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-xs text-slate-400">
            No new eligible drives currently available. Check back soon or visit the Placement Drives page!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableEligibleDrives?.map((job) => (
              <JobCard
                key={job._id}
                job={{ ...job, eligibility: { isEligible: true, reasons: [] } }}
                student={student}
                onApplied={fetchDashboard}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
