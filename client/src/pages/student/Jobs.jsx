import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, CheckCircle2, Sparkles, Building2 } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { studentService } from '../../services/studentService';
import JobCard from '../../components/JobCard';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [minPackage, setMinPackage] = useState('');
  const [onlyEligible, setOnlyEligible] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsRes, studentRes] = await Promise.all([
        jobService.getJobs({
          search,
          department,
          minPackage,
          onlyEligible: onlyEligible ? 'true' : undefined,
        }),
        studentService.getMyProfile().catch(() => ({ data: null })),
      ]);

      setJobs(jobsRes.data || []);
      setStudent(studentRes.data);
    } catch (error) {
      toast.error('Failed to load placement drives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [department, minPackage, onlyEligible]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Campus Placement Drives</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
              {jobs.length} Active
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse corporate recruitment drives. Eligibility criteria are automatically checked in real-time.
          </p>
        </div>

        {/* Toggle: Only Eligible */}
        <button
          onClick={() => setOnlyEligible(!onlyEligible)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 border ${
            onlyEligible
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-lg shadow-emerald-500/10'
              : 'glass-card text-slate-400 hover:text-white border-slate-800'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 ${onlyEligible ? 'text-emerald-400' : 'text-slate-500'}`} />
          <span>Show Only Eligible Drives</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Job Role, Company Name, Skills, or Location..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
          />
        </form>

        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
            <option value="AIDS">AIDS</option>
            <option value="AIML">AIML</option>
          </select>

          <select
            value={minPackage}
            onChange={(e) => setMinPackage(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Packages</option>
            <option value="6">Min 6 LPA</option>
            <option value="10">Min 10 LPA</option>
            <option value="15">Min 15 LPA</option>
            <option value="20">Min 20 LPA</option>
            <option value="25">Min 25+ LPA</option>
          </select>

          <button
            onClick={fetchData}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Grid of Drives */}
      {loading ? (
        <Loader message="Loading placement drives..." />
      ) : jobs.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Placement Drives Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {onlyEligible
              ? 'No drives matching your academic eligibility criteria were found. Try removing filters or updating your profile.'
              : 'No drives matched your search criteria. Try different search terms.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} student={student} onApplied={fetchData} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;
