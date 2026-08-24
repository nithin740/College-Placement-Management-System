import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Clock,
  UserCheck,
  Award,
  Video,
  ExternalLink,
  Save,
  CheckCircle2,
  XCircle,
  MessageSquare,
} from 'lucide-react';
import { interviewService } from '../../services/interviewService';
import { applicationService } from '../../services/applicationService';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const InterviewManagement = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Evaluate Modal
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [evalData, setEvalData] = useState({
    score: '',
    feedback: '',
    status: 'COMPLETED',
  });
  const [submitting, setSubmitting] = useState(false);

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

  const handleOpenEval = (interview) => {
    setSelectedInterview(interview);
    setEvalData({
      score: interview.score ?? '',
      feedback: interview.feedback || '',
      status: interview.status || 'COMPLETED',
    });
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await interviewService.updateInterview(selectedInterview._id, {
        score: evalData.score !== '' ? Number(evalData.score) : undefined,
        feedback: evalData.feedback,
        status: evalData.status,
      });
      toast.success('Interview feedback & evaluation saved! ✨');
      setSelectedInterview(null);
      fetchInterviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update interview');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalOutcome = async (applicationId, outcome) => {
    try {
      await applicationService.updateStatus(applicationId, {
        status: outcome,
        finalResult: outcome,
      });
      toast.success(`Candidate outcome set to ${outcome}! 🎯`);
      fetchInterviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update candidate outcome');
    }
  };

  if (loading) return <Loader fullScreen message="Loading interview management..." />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Interview Evaluation & Results</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400">
            {interviews.length} Sessions
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Evaluate candidate rounds, log scores, provide feedback, and issue final selection decisions.
        </p>
      </div>

      {/* Grid of Interview Cards */}
      {interviews.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Interviews Scheduled</h3>
          <p className="text-xs text-slate-400">
            Schedule candidate rounds from the Applicants tab to evaluate them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {interviews.map((item) => {
            const student = item.applicationId?.studentId || {};
            const user = student.userId || {};
            const job = item.applicationId?.jobId || {};

            return (
              <div
                key={item._id}
                className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4 hover:border-slate-700 transition shadow-xl"
              >
                {/* Header: Candidate Info & Round Pill */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {item.round} Round
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <h3 className="text-base font-bold text-white mt-1.5">{user.name || 'Candidate'}</h3>
                    <p className="text-xs text-indigo-400 font-mono">
                      {student.rollNumber} • {student.department} • {student.cgpa} CGPA
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block font-medium">{job.title}</span>
                    <span className="text-xs font-bold text-emerald-400">₹{job.package} LPA</span>
                  </div>
                </div>

                {/* Session Details */}
                <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      {new Date(item.date).toLocaleDateString()} at {item.time}
                    </span>
                    <span className="text-slate-400">Interviewer: {item.interviewer}</span>
                  </div>

                  {item.meetingLink && (
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 pt-1"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Open Meeting Call</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {/* Feedback Snippet if evaluated */}
                  {item.score !== null && item.score !== undefined && (
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-slate-400">Recorded Score:</span>
                      <span className="font-bold text-emerald-400 font-mono text-sm">{item.score} / 100</span>
                    </div>
                  )}
                  {item.feedback && (
                    <p className="text-[11px] text-slate-400 italic">"{item.feedback}"</p>
                  )}
                </div>

                {/* Actions: Log Feedback or Issue Decision */}
                <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    onClick={() => handleOpenEval(item)}
                    className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-bold border border-purple-500/30 transition flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Evaluate & Log Score</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleFinalOutcome(item.applicationId._id, 'SELECTED')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Select</span>
                    </button>
                    <button
                      onClick={() => handleFinalOutcome(item.applicationId._id, 'REJECTED')}
                      className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Evaluation Modal */}
      {selectedInterview && (
        <Modal
          isOpen={Boolean(selectedInterview)}
          onClose={() => setSelectedInterview(null)}
          title="Candidate Round Evaluation"
        >
          <form onSubmit={handleSaveEvaluation} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-1">
              <p className="font-bold text-white">
                Candidate: {selectedInterview.applicationId?.studentId?.userId?.name}
              </p>
              <p className="text-slate-400">
                Round: {selectedInterview.round} • Role: {selectedInterview.applicationId?.jobId?.title}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Score (0 - 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={evalData.score}
                  onChange={(e) => setEvalData({ ...evalData, score: e.target.value })}
                  placeholder="e.g. 88"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs font-bold text-emerald-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Interview Status</label>
                <select
                  value={evalData.status}
                  onChange={(e) => setEvalData({ ...evalData, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="RESCHEDULED">Rescheduled</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Interviewer Feedback / Notes</label>
              <textarea
                rows={3}
                value={evalData.feedback}
                onChange={(e) => setEvalData({ ...evalData, feedback: e.target.value })}
                placeholder="Detail candidate problem-solving speed, technical depth, and culture fit..."
                className="w-full p-3 rounded-xl glass-input text-xs leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInterview(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Evaluation'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default InterviewManagement;
