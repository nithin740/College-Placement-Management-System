import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, PlusCircle, Search, Trash2, Calendar, Award, ExternalLink } from 'lucide-react';
import { jobService } from '../../services/jobService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Drives = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const res = await jobService.getJobs({ search });
      setDrives(res.data || []);
    } catch (error) {
      toast.error('Failed to load placement drives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrives();
  }, []);

  const handleStatusToggle = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'COMPLETED' : 'ACTIVE';
    try {
      await jobService.updateJob(id, { status: nextStatus });
      toast.success(`Drive status updated to ${nextStatus}`);
      fetchDrives();
    } catch (error) {
      toast.error('Failed to update drive status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this placement drive and all candidate applications?')) return;
    try {
      await jobService.deleteJob(id);
      toast.success('Placement drive deleted');
      fetchDrives();
    } catch (error) {
      toast.error('Failed to delete drive');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Placement Drives Management</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-400">
              {drives.length} Drives
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Oversee corporate campus recruitment drives, set eligibility thresholds, and monitor applicant funnels.
          </p>
        </div>
      </div>

      {/* Drives Table */}
      {loading ? (
        <Loader message="Loading placement drives..." />
      ) : drives.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <FolderKanban className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Placement Drives</h3>
          <p className="text-xs text-slate-400">No drives have been posted yet.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3.5 px-4 font-bold">Drive & Role</th>
                  <th className="py-3.5 px-4 font-bold">Package (CTC)</th>
                  <th className="py-3.5 px-4 font-bold">Eligibility Criteria</th>
                  <th className="py-3.5 px-4 font-bold">Dates & Deadlines</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {drives.map((drive) => (
                  <tr key={drive._id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{drive.title}</div>
                      <div className="text-[11px] text-indigo-400 font-semibold">
                        {drive.companyId?.companyName || 'Company'} • {drive.location}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-black text-emerald-400 text-sm">
                      ₹{drive.package} LPA
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      <div>
                        Min CGPA: <strong className="text-white">{drive.minimumCGPA}</strong> | Backlogs:{' '}
                        <strong className="text-white">{drive.maximumBacklogs}</strong>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Depts: {drive.allowedDepartments?.join(', ') || 'All'} • Batch: {drive.graduationYear}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400">
                      <div>Deadline: {new Date(drive.applicationDeadline).toLocaleDateString()}</div>
                      <div>Drive Date: {new Date(drive.driveDate).toLocaleDateString()}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={drive.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStatusToggle(drive._id, drive.status)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        >
                          {drive.status === 'ACTIVE' ? 'Close Drive' : 'Reactivate'}
                        </button>
                        <button
                          onClick={() => handleDelete(drive._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Delete Drive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drives;
