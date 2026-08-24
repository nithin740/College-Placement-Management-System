import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Download,
  Filter,
  Users,
  Award,
  TrendingUp,
  Percent,
  Building2,
  CheckCircle2,
  Sparkles,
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
import { reportService } from '../../services/reportService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const TIER_COLORS = ['#3b82f6', '#6366f1', '#a855f7', '#10b981'];

const Reports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [batch, setBatch] = useState('');
  const [department, setDepartment] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await reportService.getPlacementReports({
        batch: batch || undefined,
        department: department || undefined,
      });
      setReportData(res.data);
    } catch (error) {
      toast.error('Failed to load placement reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [batch, department]);

  // Export placed students to CSV
  const handleExportCSV = () => {
    if (!reportData?.placedStudentsList || reportData.placedStudentsList.length === 0) {
      toast.error('No placed students data to export');
      return;
    }

    const headers = ['Roll Number', 'Student Name', 'Email', 'Department', 'Batch', 'CGPA', 'Placement Status'];
    const rows = reportData.placedStudentsList.map((s) => [
      s.rollNumber,
      `"${s.userId?.name || ''}"`,
      s.userId?.email || '',
      s.department,
      s.batch,
      s.cgpa,
      s.placementStatus,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Placement_Report_${batch || 'All'}_${department || 'All'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Report downloaded successfully! 📊');
  };

  if (loading) return <Loader fullScreen message="Compiling Institutional Placement Reports..." />;

  const { summary, departmentReports, companyReports, salaryTiers, placedStudentsList } = reportData || {};

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Placement Analytics & Reports</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
              Institutional AI Engine
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Official department-wise conversion rates, salary tier distributions, company hiring volume, and exportable rosters.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Batches</option>
            <option value="2026">2026 Batch</option>
            <option value="2025">2025 Batch</option>
            <option value="2024">2024 Batch</option>
          </select>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
            <option value="AIDS">AIDS</option>
          </select>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block mb-1">Total Eligible Pool</span>
          <p className="text-2xl font-black text-white">{summary?.totalStudents || 0}</p>
          <span className="text-[10px] text-slate-500">Registered candidates</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block mb-1">Total Placed Students</span>
          <p className="text-2xl font-black text-emerald-400">{summary?.placedStudents || 0}</p>
          <span className="text-[10px] text-slate-500">Secured offers</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block mb-1">Unplaced Pool</span>
          <p className="text-2xl font-black text-amber-400">{summary?.unplacedStudents || 0}</p>
          <span className="text-[10px] text-slate-500">Active in upcoming drives</span>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block mb-1">Placement Rate</span>
          <p className="text-2xl font-black text-indigo-400">{summary?.placementRate || 0}%</p>
          <span className="text-[10px] text-slate-500">Overall success percentage</span>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Conversion Rates */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Department Placement Percentage
            </h3>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentReports} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="placementPercentage" name="Placement %" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Salary Package Tiers Distribution */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              CTC Package Tier Distribution
            </h3>
          </div>

          <div className="h-72 w-full flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie
                  data={salaryTiers}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="tier"
                >
                  {salaryTiers?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={TIER_COLORS[index % TIER_COLORS.length]} />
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

            <div className="grid grid-cols-2 gap-2 w-full text-[11px] mt-1">
              {salaryTiers?.map((tier, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-900/60">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: TIER_COLORS[i % TIER_COLORS.length] }}
                    />
                    {tier.tier}
                  </span>
                  <span className="font-bold text-white">{tier.count} Drives</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Company Hiring Statistics Table */}
      <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Company-wise Hiring Performance & Package Stats
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                <th className="py-3 px-4 font-bold">Company Name</th>
                <th className="py-3 px-4 font-bold">Industry Sector</th>
                <th className="py-3 px-4 font-bold">Drives Conducted</th>
                <th className="py-3 px-4 font-bold">Total Applicants</th>
                <th className="py-3 px-4 font-bold">Selected Offers</th>
                <th className="py-3 px-4 font-bold">Highest Package</th>
                <th className="py-3 px-4 font-bold">Avg Package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {companyReports?.map((comp) => (
                <tr key={comp.companyId} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-bold text-white">{comp.companyName}</td>
                  <td className="py-3 px-4 text-slate-300">{comp.industry}</td>
                  <td className="py-3 px-4 font-mono">{comp.drivesCount}</td>
                  <td className="py-3 px-4 font-mono text-indigo-400 font-bold">{comp.totalApplicants}</td>
                  <td className="py-3 px-4 font-mono text-emerald-400 font-black">{comp.selectedCount}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400">₹{comp.maxPackage} LPA</td>
                  <td className="py-3 px-4 font-bold text-amber-400">₹{comp.avgPackage} LPA</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Placed Students Roster */}
      <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Placed Students Directory ({placedStudentsList?.length || 0})
          </h3>
          <button
            onClick={handleExportCSV}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV Roster</span>
          </button>
        </div>

        {placedStudentsList?.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">No placed students recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3 px-4 font-bold">Roll Number</th>
                  <th className="py-3 px-4 font-bold">Student Name</th>
                  <th className="py-3 px-4 font-bold">Department</th>
                  <th className="py-3 px-4 font-bold">Batch</th>
                  <th className="py-3 px-4 font-bold">CGPA</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {placedStudentsList?.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-300">{s.rollNumber}</td>
                    <td className="py-3 px-4 font-bold text-white">{s.userId?.name}</td>
                    <td className="py-3 px-4 font-semibold text-slate-300">{s.department}</td>
                    <td className="py-3 px-4 text-slate-400">{s.batch}</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 font-mono">{s.cgpa}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={s.placementStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
