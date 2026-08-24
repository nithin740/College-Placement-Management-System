import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, MapPin, Calendar, CheckCircle, XCircle, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';
import EligibilityModal from './EligibilityModal';
import { applicationService } from '../services/applicationService';
import toast from 'react-hot-toast';

const JobCard = ({ job, student, onApplied }) => {
  const [showEligibilityModal, setShowEligibilityModal] = useState(false);
  const [applying, setApplying] = useState(false);

  const eligibility = job.eligibility;
  const isEligible = eligibility?.isEligible;
  const hasApplied = job.hasApplied;
  const applicationStatus = job.applicationStatus;

  const handleApply = async () => {
    try {
      setApplying(true);
      await applicationService.applyForJob(job._id);
      toast.success('Application submitted successfully! 🎉');
      setShowEligibilityModal(false);
      if (onApplied) onApplied();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply for this drive');
    } finally {
      setApplying(false);
    }
  };

  const deadline = new Date(job.applicationDeadline);
  const isPastDeadline = new Date() > deadline;

  return (
    <>
      <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800/60 flex flex-col justify-between relative group overflow-hidden">
        {/* Glow ambient background on hover */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl group-hover:bg-indigo-600/10 transition-colors pointer-events-none" />

        <div>
          {/* Top row: Logo + verified badge + status */}
          <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
            <div className="flex items-center gap-3">
              {job.companyId?.logo ? (
                <img
                  src={job.companyId.logo}
                  alt={job.companyId.companyName}
                  className="w-12 h-12 object-contain rounded-xl p-1 bg-white shadow-md border border-slate-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-400 text-lg shadow-sm">
                  {job.companyId?.companyName?.[0] || 'C'}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-black text-slate-100 group-hover:text-indigo-400 transition-colors">
                    {job.companyId?.companyName || 'Company'}
                  </h4>
                  {job.companyId?.verified && (
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-400 drop-shadow-[0_0_4px_rgba(20,184,166,0.4)]" title="Verified Campus Partner" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {job.location}
                </p>
              </div>
            </div>

            {hasApplied ? (
              <StatusBadge status={applicationStatus || 'APPLIED'} />
            ) : (
              <StatusBadge status={job.status} />
            )}
          </div>

          {/* Job Title & Package */}
          <div className="mb-4">
            <h3 className="text-base sm:text-[17px] font-black text-white tracking-tight leading-snug line-clamp-1 group-hover:text-indigo-200 transition-colors">{job.title}</h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-sm font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                ₹{job.package} LPA
              </span>
              <span className="text-[11px] font-bold text-slate-400 bg-slate-800/40 px-2 py-0.5 rounded border border-slate-700/30">{job.jobType || 'Full Time'}</span>
            </div>
          </div>

          {/* Eligibility Criteria Snapshot */}
          <div className="grid grid-cols-2 gap-2 my-4 p-3 rounded-xl bg-slate-950/40 border border-slate-900/60 text-[11px]">
            <div>
              <span className="text-slate-500 font-semibold block">Min CGPA</span>
              <span className="font-extrabold text-slate-300">{job.minimumCGPA}</span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block">Allowed Branches</span>
              <span className="font-extrabold text-slate-300 truncate block">
                {job.allowedDepartments?.length ? job.allowedDepartments.join(', ') : 'All'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block">Max Backlogs</span>
              <span className="font-extrabold text-slate-300">{job.maximumBacklogs}</span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold block">Graduation Batch</span>
              <span className="font-extrabold text-slate-300">{job.graduationYear}</span>
            </div>
          </div>

          {/* Skills Pills */}
          {job.skills && job.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-5">
              {job.skills.slice(0, 3).map((skill, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-800/30 text-slate-300 border border-slate-700/40"
                >
                  {skill}
                </span>
              ))}
              {job.skills.length > 3 && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold text-slate-400 bg-slate-800/20 border border-slate-700/20">
                  +{job.skills.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Bar: Deadline + Action */}
        <div className="pt-3.5 border-t border-slate-800/60 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {isPastDeadline
                ? 'Deadline Closed'
                : `Ends ${deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* If Student logged in */}
            {student && (
              <>
                {hasApplied ? (
                  <Link
                    to="/student/applications"
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800/80 hover:bg-slate-700 text-indigo-400 transition-colors border border-slate-700/50"
                  >
                    View Status
                  </Link>
                ) : isEligible ? (
                  <button
                    onClick={() => setShowEligibilityModal(true)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95"
                  >
                    <span>Apply</span>
                    <CheckCircle className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowEligibilityModal(true)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all flex items-center gap-1.5"
                  >
                    <span>Ineligible</span>
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}

            <Link
              to={`/student/jobs/${job._id}`}
              className="p-2 rounded-xl bg-slate-800/50 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/50 hover:text-white"
              title="View Details"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <EligibilityModal
        isOpen={showEligibilityModal}
        onClose={() => setShowEligibilityModal(false)}
        job={job}
        student={student}
        eligibility={eligibility}
        onApply={handleApply}
        applying={applying}
      />
    </>
  );
};

export default JobCard;
