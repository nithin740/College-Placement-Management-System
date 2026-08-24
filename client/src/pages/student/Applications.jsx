import React, { useState, useEffect } from 'react';
import { FileCheck2, Building2, MapPin, Calendar, AlertCircle, FileText, Ban } from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import StatusBadge from '../../components/StatusBadge';
import Timeline from '../../components/Timeline';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await applicationService.getApplications();
      setApplications(res.data || []);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw this application? This cannot be undone.')) {
      return;
    }
    try {
      await applicationService.withdrawApplication(appId);
      toast.success('Application withdrawn successfully');
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to withdraw application');
    }
  };

  const filteredApps = applications.filter((app) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'ACTIVE') return !['SELECTED', 'REJECTED', 'WITHDRAWN'].includes(app.status);
    if (activeFilter === 'SELECTED') return app.status === 'SELECTED';
    if (activeFilter === 'REJECTED') return app.status === 'REJECTED';
    return app.status === activeFilter;
  });

  if (loading) return <Loader fullScreen message="Loading your applications..." />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>My Applications</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
              {applications.length} Total
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track your recruitment stages, test scores, interview rounds, and selection outcomes in real-time.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'ACTIVE', label: 'In Progress' },
            { id: 'SELECTED', label: 'Selected 🎉' },
            { id: 'REJECTED', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <FileCheck2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Applications Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You don't have any applications matching the selected filter. Check out available Placement Drives to apply!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredApps.map((app) => (
            <div
              key={app._id}
              className="glass-card rounded-3xl p-6 border border-slate-800 space-y-6 hover:border-slate-700/80 transition shadow-xl"
            >
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-4">
                  {app.jobId?.companyId?.logo ? (
                    <img
                      src={app.jobId.companyId.logo}
                      alt={app.jobId.companyId.companyName}
                      className="w-12 h-12 object-contain rounded-xl p-1 bg-white"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400">
                      {app.jobId?.companyId?.companyName?.[0] || 'C'}
                    </div>
                  )}

                  <div>
                    <h3 className="text-base font-bold text-white">{app.jobId?.title}</h3>
                    <p className="text-xs text-indigo-400 font-semibold">
                      {app.jobId?.companyId?.companyName} • ₹{app.jobId?.package} LPA
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={app.status} />

                  {/* Withdraw Button if active */}
                  {!['SELECTED', 'REJECTED', 'WITHDRAWN'].includes(app.status) && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="px-3 py-1 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition flex items-center gap-1"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Withdraw</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Assessment / Score Banner if available */}
              {app.testScore !== null && app.testScore !== undefined && (
                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-purple-300 text-xs flex items-center justify-between">
                  <span className="font-semibold">Online Assessment Score:</span>
                  <span className="font-mono font-bold text-sm bg-purple-900/60 px-2.5 py-0.5 rounded-lg border border-purple-500/40 text-purple-200">
                    {app.testScore} / 100
                  </span>
                </div>
              )}

              {/* Visual Multi-Stage Lifecycle Timeline */}
              <div className="px-2 sm:px-6">
                <Timeline currentStatus={app.status} statusHistory={app.statusHistory} />
              </div>

              {/* Footer details: Date & Resume Used */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80">
                <span>Applied on: {new Date(app.appliedAt).toLocaleDateString()}</span>
                {app.resume && (
                  <a
                    href={`/${app.resume}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Submitted Resume Snapshot</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applications;
