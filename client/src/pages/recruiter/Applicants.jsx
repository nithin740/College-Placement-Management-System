import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  FileText,
  Calendar,
  Award,
  CheckCircle,
  XCircle,
  ExternalLink,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { interviewService } from '../../services/interviewService';
import { jobService } from '../../services/jobService';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Applicants = () => {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  // Modals
  const [interviewModalApp, setInterviewModalApp] = useState(null);
  const [interviewData, setInterviewData] = useState({
    round: 'Technical',
    interviewType: 'Online',
    date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    time: '11:00 AM IST',
    interviewer: 'Technical Panel 1',
    meetingLink: 'https://meet.google.com/xyz-interview',
  });
  const [scheduling, setScheduling] = useState(false);

  // Test Score Modal
  const [testModalApp, setTestModalApp] = useState(null);
  const [testScore, setTestScore] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appsRes, jobsRes] = await Promise.all([
        applicationService.getApplications({
          jobId: selectedJob || undefined,
          status: selectedStatus || undefined,
          department: selectedDept || undefined,
          search: search || undefined,
        }),
        jobService.getJobs(),
      ]);
      setApplications(appsRes.data || []);
      setJobs(jobsRes.data || []);
    } catch (error) {
      toast.error('Failed to load candidate applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedJob, selectedStatus, selectedDept]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  // Status Updater
  const handleStatusChange = async (appId, status, finalResult) => {
    try {
      await applicationService.updateStatus(appId, {
        status,
        finalResult,
      });
      toast.success(`Application updated to ${status}! 🚀`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  // Schedule Interview
  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      setScheduling(true);
      await interviewService.createInterview({
        applicationId: interviewModalApp._id,
        ...interviewData,
      });
      toast.success('Interview round scheduled and candidate notified! 🗓️');
      setInterviewModalApp(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to schedule interview');
    } finally {
      setScheduling(false);
    }
  };

  // Submit Test Score
  const handleSaveTestScore = async (e) => {
    e.preventDefault();
    try {
      await applicationService.updateStatus(testModalApp._id, {
        testScore: Number(testScore),
        status: 'TEST',
      });
      toast.success('Online assessment score saved! 📝');
      setTestModalApp(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save test score');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Candidate Applicants Management</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400">
            {applications.length} Total
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review eligible candidate submissions, update test scores, shortlist profiles, and schedule interviews.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll number, or role..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
          />
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900 max-w-[200px]"
          >
            <option value="">All Drives</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Statuses</option>
            <option value="APPLIED">Applied</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="TEST">Online Test</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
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

          <button
            onClick={fetchData}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Candidates Table */}
      {loading ? (
        <Loader message="Loading candidate profiles..." />
      ) : applications.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Applicants Found</h3>
          <p className="text-xs text-slate-400">No student applications matched your criteria.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3.5 px-4 font-bold">Candidate</th>
                  <th className="py-3.5 px-4 font-bold">Academics & Branch</th>
                  <th className="py-3.5 px-4 font-bold">Applied Drive</th>
                  <th className="py-3.5 px-4 font-bold">Resume PDF</th>
                  <th className="py-3.5 px-4 font-bold">Stage / Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {applications.map((app) => {
                  const student = app.studentId || {};
                  const user = student.userId || {};
                  const job = app.jobId || {};

                  return (
                    <tr key={app._id} className="hover:bg-slate-800/30 transition">
                      {/* Candidate */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{user.name || 'Student'}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {student.rollNumber} • {user.email}
                        </div>
                      </td>

                      {/* Academics */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-400">{student.department}</span>
                          <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            {student.cgpa} CGPA
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          10th: {student.tenthPercentage}% | 12th: {student.twelfthPercentage}% | Backlogs: {student.backlogs}
                        </span>
                      </td>

                      {/* Job */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-200 block">{job.title}</span>
                        <span className="text-[11px] text-emerald-400 font-bold">₹{job.package} LPA</span>
                      </td>

                      {/* Resume PDF */}
                      <td className="py-3.5 px-4">
                        {app.resume ? (
                          <a
                            href={`/${app.resume}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/20 transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>PDF</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-500 italic">None</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <StatusBadge status={app.status} />
                          {app.testScore !== null && app.testScore !== undefined && (
                            <span className="block text-[10px] text-purple-300 font-mono">
                              Test: {app.testScore}/100
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Shortlist Button */}
                          {app.status === 'APPLIED' && (
                            <button
                              onClick={() => handleStatusChange(app._id, 'SHORTLISTED')}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition"
                            >
                              Shortlist
                            </button>
                          )}

                          {/* Test Score */}
                          <button
                            onClick={() => {
                              setTestModalApp(app);
                              setTestScore(app.testScore ?? '');
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 transition"
                          >
                            Score
                          </button>

                          {/* Schedule Interview */}
                          <button
                            onClick={() => {
                              setInterviewModalApp(app);
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition shadow"
                          >
                            Interview
                          </button>

                          {/* Final Select */}
                          {app.status !== 'SELECTED' && (
                            <button
                              onClick={() => handleStatusChange(app._id, 'SELECTED', 'SELECTED')}
                              className="p-1 rounded-lg text-emerald-400 hover:bg-emerald-500/20 transition"
                              title="Mark as Selected / Offer Released"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          {/* Reject */}
                          {app.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleStatusChange(app._id, 'REJECTED', 'REJECTED')}
                              className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/20 transition"
                              title="Reject Candidate"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewModalApp && (
        <Modal
          isOpen={Boolean(interviewModalApp)}
          onClose={() => setInterviewModalApp(null)}
          title="Schedule Interview Round"
        >
          <form onSubmit={handleScheduleInterview} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs">
              <span className="text-slate-400">Candidate:</span>{' '}
              <span className="font-bold text-white">
                {interviewModalApp.studentId?.userId?.name} ({interviewModalApp.studentId?.rollNumber})
              </span>
              <br />
              <span className="text-slate-400">Role:</span>{' '}
              <span className="font-bold text-indigo-400">{interviewModalApp.jobId?.title}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Interview Round</label>
                <select
                  value={interviewData.round}
                  onChange={(e) => setInterviewData({ ...interviewData, round: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="Aptitude">Aptitude</option>
                  <option value="Technical">Technical</option>
                  <option value="HR">HR</option>
                  <option value="Final">Final</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mode</label>
                <select
                  value={interviewData.interviewType}
                  onChange={(e) => setInterviewData({ ...interviewData, interviewType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="Online">Online Video Call</option>
                  <option value="Offline">Offline / Campus Hall</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={interviewData.date}
                  onChange={(e) => setInterviewData({ ...interviewData, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Time (e.g. 11:30 AM)</label>
                <input
                  type="text"
                  required
                  value={interviewData.time}
                  onChange={(e) => setInterviewData({ ...interviewData, time: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Interviewer Name / Panel</label>
                <input
                  type="text"
                  required
                  value={interviewData.interviewer}
                  onChange={(e) => setInterviewData({ ...interviewData, interviewer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Meeting Link (Google Meet / Teams / Zoom)</label>
                <input
                  type="url"
                  value={interviewData.meetingLink}
                  onChange={(e) => setInterviewData({ ...interviewData, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setInterviewModalApp(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={scheduling}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {scheduling ? 'Scheduling...' : 'Confirm & Notify Student'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Online Assessment Score Modal */}
      {testModalApp && (
        <Modal
          isOpen={Boolean(testModalApp)}
          onClose={() => setTestModalApp(null)}
          title="Update Assessment Score"
        >
          <form onSubmit={handleSaveTestScore} className="space-y-4">
            <p className="text-xs text-slate-300">
              Enter online aptitude or coding test score (0-100) for{' '}
              <strong className="text-white">{testModalApp.studentId?.userId?.name}</strong>:
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Test Score (0 - 100)</label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={testScore}
                onChange={(e) => setTestScore(e.target.value)}
                placeholder="e.g. 92"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold text-purple-300"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTestModalApp(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
              >
                Save Score
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Applicants;
