import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  FolderKanban,
  FileCheck2,
  Award,
  Sparkles,
  TrendingUp,
  Percent,
  IndianRupee,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAdminDashboard();
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load admin analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <Loader fullScreen message="Aggregating Placement Analytics..." />;

  const { cards, departmentStats, funnel, recentDrives, recentApplications } = data || {};

  const funnelData = [
    { name: 'Applied', value: funnel?.applied || 0, color: '#3b82f6' },
    { name: 'Shortlisted', value: funnel?.shortlisted || 0, color: '#f59e0b' },
    { name: 'Online Test', value: funnel?.test || 0, color: '#a855f7' },
    { name: 'Interview', value: funnel?.interview || 0, color: '#6366f1' },
    { name: 'Selected', value: funnel?.selected || 0, color: '#10b981' },
    { name: 'Rejected', value: funnel?.rejected || 0, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Placement Officer Control Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Institutional Placement Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Real-time tracking of corporate recruitment drives, eligibility funnels, and student conversions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/reports"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Full Reports</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Students</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white">{cards?.totalStudents || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Registered candidates</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Companies</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white">{cards?.totalCompanies || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Recruiter partners</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Active Drives</span>
            <FolderKanban className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-black text-teal-400">{cards?.activeDrives || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Live campus drives</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Placement Rate</span>
            <Percent className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{cards?.placementPercentage || 0}%</p>
          <span className="text-[10px] text-slate-500 mt-1 block">{cards?.placedStudents} Students Placed</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Average CTC</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">₹{cards?.averagePackage || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">LPA Average</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Highest CTC</span>
            <Award className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-400">₹{cards?.highestPackage || 0}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">LPA Top Package</span>
        </div>
      </div>

      {/* Visual Charts: Department Placements & Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department-wise Placement Bar Chart */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Department-wise Student Placements
            </h3>
            <span className="text-xs text-slate-400">Placed vs Unplaced Breakdown</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="placed" name="Placed Students" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="unplaced" name="Unplaced Students" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel Pie Chart */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Application Stages Funnel
            </h3>
          </div>

          {funnelData.length === 0 ? (
            <div className="text-center py-20 text-xs text-slate-500">No application stages logged yet.</div>
          ) : (
            <div className="h-72 w-full flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={funnelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-2 gap-2 w-full text-[11px] mt-2">
                {funnelData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-2 py-1 rounded bg-slate-900/60">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-bold text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Drives & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Placement Drives */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Placement Drives</h3>
            <Link to="/admin/drives" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-800/60">
            {recentDrives?.map((drive) => (
              <div key={drive._id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">{drive.title}</h4>
                  <p className="text-[11px] text-slate-400">
                    {drive.companyId?.companyName} • Deadline:{' '}
                    {new Date(drive.applicationDeadline).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-400 block">₹{drive.package} LPA</span>
                  <StatusBadge status={drive.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications Audit */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Candidate Actions</h3>
            <Link to="/admin/applications" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-800/60">
            {recentApplications?.map((app) => (
              <div key={app._id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">
                    {app.studentId?.userId?.name || 'Student Candidate'}
                  </h4>
                  <p className="text-[11px] text-indigo-400">
                    {app.jobId?.title} ({app.jobId?.companyId?.companyName})
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge status={app.status} />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
