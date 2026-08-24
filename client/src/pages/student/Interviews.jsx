import React, { useState, useEffect } from 'react';
import { CalendarDays, Clock, Video, UserCheck, MessageSquare, Award, ExternalLink, ShieldCheck } from 'lucide-react';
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
      toast.error('Failed to load interview schedules');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  if (loading) return <Loader fullScreen message="Loading interview schedules..." />;

  const upcoming = interviews.filter((i) => i.status === 'SCHEDULED');
  const past = interviews.filter((i) => i.status !== 'SCHEDULED');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>My Interview Schedule</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
            {interviews.length} Total
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Access your scheduled technical, HR, and aptitude interview links, along with interviewer feedback.
        </p>
      </div>

      {/* Upcoming Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-indigo-400" />
          <span>Scheduled Upcoming Interviews ({upcoming.length})</span>
        </h2>

        {upcoming.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-xs text-slate-500 border border-slate-800">
            No upcoming interviews scheduled right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcoming.map((item) => {
              const comp = item.applicationId?.jobId?.companyId || {};
              const job = item.applicationId?.jobId || {};

              return (
                <div
                  key={item._id}
                  className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4 hover:border-indigo-500/40 transition shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {item.round} Round ({item.interviewType})
                      </span>
                      <h3 className="text-base font-bold text-white mt-1.5">{job.title}</h3>
                      <p className="text-xs text-indigo-400 font-semibold">{comp.companyName}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  {/* Date & Time matrix */}
                  <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <span className="font-semibold">
                        {new Date(item.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        at {item.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <UserCheck className="w-4 h-4 text-slate-500" />
                      <span>Interviewer: {item.interviewer}</span>
                    </div>
                  </div>

                  {/* Meeting Link Button */}
                  {item.meetingLink ? (
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Live Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <div className="text-center py-2 text-xs text-slate-500 italic bg-slate-900/40 rounded-xl">
                      Location: {item.location || 'College Campus Placement Cell'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed / Past Section */}
      {past.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-400" />
            <span>Past & Completed Rounds ({past.length})</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {past.map((item) => {
              const comp = item.applicationId?.jobId?.companyId || {};
              const job = item.applicationId?.jobId || {};

              return (
                <div
                  key={item._id}
                  className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4 opacity-90"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                        {item.round} Round
                      </span>
                      <h3 className="text-base font-bold text-white mt-1">{job.title}</h3>
                      <p className="text-xs text-slate-400">{comp.companyName}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  {/* Feedback and Score */}
                  <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
                    {item.score !== null && item.score !== undefined && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Round Score:</span>
                        <span className="font-bold text-emerald-400 font-mono">{item.score} / 100</span>
                      </div>
                    )}

                    {item.feedback && (
                      <div className="pt-2 border-t border-slate-800/80">
                        <span className="text-slate-500 text-[11px] block uppercase font-bold">Feedback:</span>
                        <p className="text-xs text-slate-300 italic mt-0.5">{item.feedback}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Interviews;
