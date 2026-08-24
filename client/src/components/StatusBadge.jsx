import React from 'react';

const StatusBadge = ({ status, className = '' }) => {
  if (!status) return null;

  const normalized = status.toUpperCase();

  const statusConfig = {
    // Application statuses
    APPLIED: {
      bg: 'bg-blue-500/5',
      text: 'text-blue-400',
      border: 'border-blue-400/30',
      dot: 'bg-blue-400',
      glow: 'glow-applied',
      label: 'Applied',
    },
    SHORTLISTED: {
      bg: 'bg-amber-500/5',
      text: 'text-amber-400',
      border: 'border-amber-400/30',
      dot: 'bg-amber-400',
      glow: 'glow-shortlisted',
      label: 'Shortlisted',
    },
    TEST: {
      bg: 'bg-purple-500/5',
      text: 'text-purple-400',
      border: 'border-purple-400/30',
      dot: 'bg-purple-400',
      glow: 'glow-test',
      label: 'Online Test',
    },
    INTERVIEW: {
      bg: 'bg-indigo-500/5',
      text: 'text-indigo-400',
      border: 'border-indigo-400/30',
      dot: 'bg-indigo-400',
      glow: 'glow-interview',
      label: 'Interview',
    },
    SELECTED: {
      bg: 'bg-emerald-500/5',
      text: 'text-emerald-400',
      border: 'border-emerald-400/30',
      dot: 'bg-emerald-400',
      glow: 'glow-selected',
      label: 'Selected / Placed',
    },
    REJECTED: {
      bg: 'bg-rose-500/5',
      text: 'text-rose-400',
      border: 'border-rose-400/30',
      dot: 'bg-rose-400',
      glow: 'glow-rejected',
      label: 'Rejected',
    },
    WITHDRAWN: {
      bg: 'bg-slate-500/5',
      text: 'text-slate-400',
      border: 'border-slate-500/20',
      dot: 'bg-slate-400',
      label: 'Withdrawn',
    },

    // Drive statuses
    ACTIVE: {
      bg: 'bg-emerald-500/5',
      text: 'text-emerald-400',
      border: 'border-emerald-400/30',
      dot: 'bg-emerald-400',
      glow: 'glow-selected',
      label: 'Active Drive',
    },
    UPCOMING: {
      bg: 'bg-sky-500/5',
      text: 'text-sky-400',
      border: 'border-sky-400/30',
      dot: 'bg-sky-400',
      glow: 'glow-applied',
      label: 'Upcoming',
    },
    COMPLETED: {
      bg: 'bg-slate-500/5',
      text: 'text-slate-400',
      border: 'border-slate-500/20',
      dot: 'bg-slate-400',
      label: 'Completed',
    },
    CANCELLED: {
      bg: 'bg-rose-500/5',
      text: 'text-rose-400',
      border: 'border-rose-400/30',
      dot: 'bg-rose-400',
      glow: 'glow-rejected',
      label: 'Cancelled',
    },

    // Placement Status
    PLACED: {
      bg: 'bg-emerald-500/5',
      text: 'text-emerald-400',
      border: 'border-emerald-400/30',
      dot: 'bg-emerald-400',
      glow: 'glow-selected',
      label: 'Placed 🎉',
    },
    UNPLACED: {
      bg: 'bg-amber-500/5',
      text: 'text-amber-400',
      border: 'border-amber-400/30',
      dot: 'bg-amber-400',
      glow: 'glow-shortlisted',
      label: 'Unplaced',
    },

    // Verification
    VERIFIED: {
      bg: 'bg-teal-500/5',
      text: 'text-teal-400',
      border: 'border-teal-400/30',
      dot: 'bg-teal-400',
      glow: 'glow-selected',
      label: 'Verified',
    },
    PENDING: {
      bg: 'bg-amber-500/5',
      text: 'text-amber-400',
      border: 'border-amber-400/30',
      dot: 'bg-amber-400',
      glow: 'glow-shortlisted',
      label: 'Pending',
    },
  };

  const current = statusConfig[normalized] || {
    bg: 'bg-slate-500/5',
    text: 'text-slate-300',
    border: 'border-slate-500/20',
    dot: 'bg-slate-400',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border backdrop-blur-md ${current.bg} ${current.text} ${current.border} ${current.glow || ''} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot} animate-pulse`} />
      {current.label}
    </span>
  );
};

export default StatusBadge;
