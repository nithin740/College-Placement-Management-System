import React, { useState, useEffect } from 'react';
import { CalendarDays, Clock, Video, ExternalLink, Trash2, Search, UserCheck } from 'lucide-react';
import { interviewService } from '../../services/interviewService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Interviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await interviewService.getInterviews();
      setInterviews(res.data || []);
    } catch (error) {
      toast.error('Failed to load interview sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel and delete this interview session?')) return;
    try {
      await interviewService.deleteInterview(id);
      toast.success('Interview cancelled');
      fetchInterviews();
    } catch (error) {
      toast.error('Failed to cancel interview');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Campus Interview Schedule Master Log</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
            {interviews.length} Sessions
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor all scheduled and completed technical, HR, and aptitude interviews across companies.
        </p>
      </div>

      {/* Interviews Table */}
      {loading ? (
        <Loader message="Loading interview sessions..." />
      ) : interviews.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Interviews Scheduled</h3>
          <p className="text-xs text-slate-400">Recruiters have not scheduled candidate interviews yet.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3.5 px-4 font-bold">Candidate & Roll</th>
                  <th className="py-3.5 px-4 font-bold">Company & Role</th>
                  <th className="py-3.5 px-4 font-bold">Round & Interviewer</th>
                  <th className="py-3.5 px-4 font-bold">Date & Time</th>
                  <th className="py-3.5 px-4 font-bold">Meeting Link</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {interviews.map((item) => {
                  const student = item.applicationId?.studentId || {};
                  const user = student.userId || {};
                  const job = item.applicationId?.jobId || {};
                  const comp = job.companyId || {};

                  return (
                    <tr key={item._id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{user.name || 'Candidate'}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {student.rollNumber} • {student.department}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-200">{job.title}</div>
                        <div className="text-[11px] text-indigo-400 font-semibold">{comp.companyName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {item.round} Round
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-1">{item.interviewer}</span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300">
                        <div className="font-semibold">{new Date(item.date).toLocaleDateString()}</div>
                        <div className="text-[11px] text-slate-400">{item.time}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        {item.meetingLink ? (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-500 italic">Campus Hall</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Cancel Interview"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interviews;
