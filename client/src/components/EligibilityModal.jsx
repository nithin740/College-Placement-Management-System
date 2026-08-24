import React from 'react';
import { CheckCircle2, XCircle, AlertCircle, ShieldAlert, Award, Calendar, GraduationCap, Briefcase } from 'lucide-react';
import Modal from './Modal';

const EligibilityModal = ({ isOpen, onClose, job, student, eligibility, onApply, applying }) => {
  if (!job) return null;

  const isEligible = eligibility?.isEligible;
  const reasons = eligibility?.reasons || [];
  const status = eligibility?.criteriaStatus || {};

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Automated Eligibility Check" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Drive Info Banner */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
          {job.companyId?.logo ? (
            <img
              src={job.companyId.logo}
              alt={job.companyId.companyName}
              className="w-12 h-12 object-contain rounded-lg p-1 bg-white"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-indigo-600/30 flex items-center justify-center font-bold text-indigo-400">
              {job.companyId?.companyName?.[0] || 'C'}
            </div>
          )}
          <div>
            <h4 className="text-base font-bold text-white">{job.title}</h4>
            <p className="text-xs text-indigo-300 font-medium">
              {job.companyId?.companyName} • ₹{job.package} LPA • {job.location}
            </p>
          </div>
        </div>

        {/* Overall Status Banner */}
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            isEligible
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
        >
          {isEligible ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          ) : (
            <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
          )}
          <div>
            <p className="font-bold text-sm">
              {isEligible ? 'You are Eligible for this Drive!' : 'You do not meet all criteria'}
            </p>
            <p className="text-xs opacity-90">
              {isEligible
                ? 'Your academic profile and resume satisfy all requirements set by the company.'
                : 'Review the unmet criteria items below to see why the application is locked.'}
            </p>
          </div>
        </div>

        {/* Breakdown Items */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Eligibility Criteria Evaluation
          </p>

          {/* CGPA */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-200">Minimum CGPA: {job.minimumCGPA}</p>
                <p className="text-[11px] text-slate-400">Your CGPA: {student?.cgpa || 0}</p>
              </div>
            </div>
            {status.cgpa?.met ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Satisfied
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Unsatisfied
              </span>
            )}
          </div>

          {/* 10th & 12th Percentage */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-200">Min 10th / 12th %: {job.minimumPercentage}%</p>
                <p className="text-[11px] text-slate-400">
                  Your Scores: 10th: {student?.tenthPercentage || 0}% | 12th: {student?.twelfthPercentage || 0}%
                </p>
              </div>
            </div>
            {status.tenthPercentage?.met && status.twelfthPercentage?.met ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Satisfied
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Unsatisfied
              </span>
            )}
          </div>

          {/* Backlogs */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-200">Max Backlogs Allowed: {job.maximumBacklogs}</p>
                <p className="text-[11px] text-slate-400">Your Active Backlogs: {student?.backlogs || 0}</p>
              </div>
            </div>
            {status.backlogs?.met ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Satisfied
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Too High
              </span>
            )}
          </div>

          {/* Allowed Departments */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-200">
                  Allowed Depts: {job.allowedDepartments?.join(', ') || 'All Branches'}
                </p>
                <p className="text-[11px] text-slate-400">Your Dept: {student?.department}</p>
              </div>
            </div>
            {status.department?.met ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Eligible
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Not Allowed
              </span>
            )}
          </div>

          {/* Graduation Year */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-200">Batch Year: {job.graduationYear}</p>
                <p className="text-[11px] text-slate-400">Your Batch: {student?.batch}</p>
              </div>
            </div>
            {status.graduationYear?.met ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Match
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Mismatch
              </span>
            )}
          </div>
        </div>

        {/* Ineligible Reasons Summary */}
        {!isEligible && reasons.length > 0 && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-1.5">
            <p className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> Action Required / Disqualifications:
            </p>
            <ul className="text-xs text-rose-300 list-disc list-inside space-y-1">
              {reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
          >
            Close
          </button>
          {isEligible ? (
            <button
              onClick={onApply}
              disabled={applying}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
            >
              {applying ? 'Submitting Application...' : 'Confirm & Apply Now'}
            </button>
          ) : (
            <button
              disabled
              className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
            >
              Apply Disabled (Ineligible)
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default EligibilityModal;
