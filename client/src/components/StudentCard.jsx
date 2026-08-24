import React from 'react';
import { User, FileText, Award, GraduationCap, CheckCircle, ExternalLink } from 'lucide-react';
import StatusBadge from './StatusBadge';

const StudentCard = ({ student, onView, onAction, actionLabel }) => {
  if (!student) return null;

  const user = student.userId || {};

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
      <div>
        {/* Header: Avatar, Name, Dept */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20 text-lg">
              {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white line-clamp-1">{user.name || 'Student Name'}</h4>
              <p className="text-xs text-slate-400 font-mono">{student.rollNumber}</p>
            </div>
          </div>
          <StatusBadge status={student.placementStatus || 'UNPLACED'} />
        </div>

        {/* Academic Details Matrix */}
        <div className="grid grid-cols-3 gap-2 my-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center text-xs">
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">CGPA</span>
            <span className="font-bold text-emerald-400">{student.cgpa || 0}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">Branch</span>
            <span className="font-bold text-indigo-400">{student.department}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] block uppercase">Backlogs</span>
            <span className={`font-bold ${student.backlogs > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
              {student.backlogs || 0}
            </span>
          </div>
        </div>

        {/* Skills Chips */}
        {student.skills && student.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {student.skills.slice(0, 4).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[10px] bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 font-medium"
              >
                {skill}
              </span>
            ))}
            {student.skills.length > 4 && (
              <span className="text-[10px] text-slate-500 py-0.5">+{student.skills.length - 4}</span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Resume link + Action */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
        {student.resume ? (
          <a
            href={`/${student.resume}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resume PDF</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-xs text-slate-500 italic">No Resume</span>
        )}

        <div className="flex items-center gap-2">
          {onView && (
            <button
              onClick={() => onView(student)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
            >
              Inspect
            </button>
          )}
          {onAction && (
            <button
              onClick={() => onAction(student)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition"
            >
              {actionLabel || 'Action'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentCard;
