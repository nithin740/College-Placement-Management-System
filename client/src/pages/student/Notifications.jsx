import React from 'react';
import { Bell, CheckCheck, Sparkles, ExternalLink, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { Link } from 'react-router-dom';

const Notifications = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            System notifications for new drives, shortlisting updates, interview calls, and final results.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 text-xs font-bold transition flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Notifications Yet</h3>
          <p className="text-xs text-slate-400">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => {
                if (!notif.isRead) markAsRead(notif._id);
              }}
              className={`glass-card rounded-2xl p-4 sm:p-5 border transition flex items-start justify-between gap-4 cursor-pointer ${
                notif.isRead
                  ? 'border-slate-800/80 opacity-75 hover:opacity-100'
                  : 'border-indigo-500/40 bg-indigo-950/20 shadow-lg shadow-indigo-500/5'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    notif.type === 'RESULT'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : notif.type === 'INTERVIEW'
                      ? 'bg-indigo-500/20 text-indigo-400'
                      : 'bg-purple-500/20 text-purple-400'
                  }`}
                >
                  {notif.type === 'RESULT' ? (
                    <Sparkles className="w-5 h-5" />
                  ) : notif.type === 'INTERVIEW' ? (
                    <Calendar className="w-5 h-5" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{notif.message}</p>
                  <p className="text-[10px] text-slate-500 mt-2">
                    {new Date(notif.createdAt).toLocaleDateString()} at{' '}
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {notif.link && (
                <Link
                  to={notif.link}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition shrink-0"
                  title="Go to page"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
