import React from 'react';
import { CheckCircle2, Circle, Clock, XCircle, AlertCircle } from 'lucide-react';

const Timeline = ({ currentStatus, statusHistory = [] }) => {
  const steps = [
    { key: 'APPLIED', label: 'Applied' },
    { key: 'SHORTLISTED', label: 'Shortlisted' },
    { key: 'TEST', label: 'Online Test' },
    { key: 'INTERVIEW', label: 'Interview' },
    { key: 'SELECTED', label: 'Final Result' },
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case 'APPLIED':
        return 0;
      case 'SHORTLISTED':
        return 1;
      case 'TEST':
        return 2;
      case 'INTERVIEW':
        return 3;
      case 'SELECTED':
      case 'REJECTED':
      case 'WITHDRAWN':
        return 4;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(currentStatus);
  const isRejected = currentStatus === 'REJECTED';
  const isWithdrawn = currentStatus === 'WITHDRAWN';

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute top-1/2 left-0 w-full -translate-y-1/2 h-1 bg-slate-800 z-0" />
        
        {/* Active Connecting Line */}
        <div
          className={`absolute top-1/2 left-0 -translate-y-1/2 h-1 transition-all duration-500 z-0 ${
            isRejected ? 'bg-rose-500/60' : isWithdrawn ? 'bg-slate-600' : 'bg-indigo-500'
          }`}
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isPassed = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isLast = idx === steps.length - 1;

          let stepIcon = <Circle className="w-4 h-4 text-slate-500" />;
          let circleBg = 'bg-slate-900 border-slate-700 text-slate-500';
          let textColor = 'text-slate-500';

          if (isPassed) {
            stepIcon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
            circleBg = 'bg-emerald-950/80 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/20';
            textColor = 'text-slate-300';
          } else if (isCurrent) {
            if (isLast) {
              if (isRejected) {
                stepIcon = <XCircle className="w-5 h-5 text-rose-400" />;
                circleBg = 'bg-rose-950/80 border-rose-500 text-rose-400 shadow-md shadow-rose-500/30';
                textColor = 'text-rose-400 font-bold';
              } else if (isWithdrawn) {
                stepIcon = <AlertCircle className="w-5 h-5 text-slate-400" />;
                circleBg = 'bg-slate-800 border-slate-500 text-slate-400';
                textColor = 'text-slate-400 font-bold';
              } else {
                stepIcon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
                circleBg = 'bg-emerald-950/80 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/30';
                textColor = 'text-emerald-400 font-bold';
              }
            } else {
              stepIcon = <Clock className="w-4 h-4 text-indigo-400 animate-pulse" />;
              circleBg = 'bg-indigo-950/90 border-indigo-500 text-indigo-400 ring-4 ring-indigo-500/20';
              textColor = 'text-indigo-300 font-bold';
            }
          }

          let labelText = step.label;
          if (isLast) {
            if (isRejected) labelText = 'Rejected';
            else if (isWithdrawn) labelText = 'Withdrawn';
            else if (currentStatus === 'SELECTED') labelText = 'Selected 🎉';
          }

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${circleBg}`}
              >
                {stepIcon}
              </div>
              <span className={`text-xs mt-2 font-medium tracking-wide text-center whitespace-nowrap ${textColor}`}>
                {labelText}
              </span>
            </div>
          );
        })}
      </div>

      {/* History Log Snippets */}
      {statusHistory.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-800 space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status History</p>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-2">
            {statusHistory.map((item, index) => (
              <div key={index} className="flex items-start justify-between text-xs py-1 px-2.5 rounded bg-slate-800/40 border border-slate-700/40">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-indigo-400">{item.status}</span>
                  <span className="text-slate-300">{item.remarks}</span>
                </div>
                <span className="text-slate-500 shrink-0 ml-2">
                  {new Date(item.changedAt).toLocaleDateString()} {new Date(item.changedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Timeline;
