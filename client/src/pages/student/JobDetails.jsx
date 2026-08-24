import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileCheck2,
  Briefcase,
  Users,
  Award,
  ExternalLink,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { studentService } from '../../services/studentService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  const fetchJob = async () => {
    try {
      setLoading(true);
      const [jobRes, studentRes] = await Promise.all([
        jobService.getJobById(id),
        studentService.getMyProfile().catch(() => ({ data: null })),
      ]);
      setJob(jobRes.data);
      setStudent(studentRes.data);
    } catch (error) {
      toast.error('Failed to load drive details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  const handleApply = async () => {
    try {
      setApplying(true);
      await applicationService.applyForJob(job._id);
      toast.success('Applied successfully! Application is now in review. 🎉');
      fetchJob();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading drive details..." />;
  if (!job) return <div className="text-center p-12 text-slate-400">Drive not found.</div>;

  const eligibility = job.eligibility || {};
  const isEligible = eligibility.isEligible;
  const status = eligibility.criteriaStatus || {};
  const hasApplied = job.hasApplied;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-300">
      {/* Back button */}
      <Link
        to="/student/jobs"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 font-semibold transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Drives</span>
      </Link>

      {/* Main Drive Card Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          {job.companyId?.logo ? (
            <img
              src={job.companyId.logo}
              alt={job.companyId.companyName}
              className="w-16 h-16 object-contain rounded-2xl p-1.5 bg-white shadow-lg"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 flex items-center justify-center font-bold text-2xl text-indigo-400">
              {job.companyId?.companyName?.[0] || 'C'}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">{job.title}</h1>
              {job.companyId?.verified && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Partner
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-indigo-400 font-bold mt-1">
              {job.companyId?.companyName} • {job.location}
            </p>

            <div className="flex items-center gap-3 text-xs text-slate-400 mt-2 flex-wrap">
              <span>📅 Drive Date: {new Date(job.driveDate).toLocaleDateString()}</span>
              <span>⏰ Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
              <span>👥 {job.applicantCount || 0} Applicants</span>
            </div>
          </div>
        </div>

        {/* Action Button & CTC Box */}
        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          <div className="text-left md:text-right">
            <span className="text-xs text-slate-400 block font-medium">Offered CTC</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">₹{job.package} LPA</span>
            <span className="text-[11px] text-slate-500 block">({job.jobType})</span>
          </div>

          {hasApplied ? (
            <div className="flex items-center gap-2">
              <StatusBadge status={job.application?.status || 'APPLIED'} />
              <Link
                to="/student/applications"
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 text-xs font-bold transition"
              >
                Track Status
              </Link>
            </div>
          ) : isEligible ? (
            <button
              onClick={handleApply}
              disabled={applying}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{applying ? 'Submitting Application...' : 'Apply Now'}</span>
            </button>
          ) : (
            <button
              disabled
              className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-500 border border-slate-700 text-xs font-bold cursor-not-allowed flex items-center gap-2"
            >
              <XCircle className="w-4 h-4 text-rose-400" />
              <span>Ineligible to Apply</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid: JD & Eligibility Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2-Cols: Job Description */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6 lg:col-span-2">
          <div>
            <h3 className="text-base font-bold text-white mb-2">Job Description</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {/* Required Skills */}
          {job.skills && job.skills.length > 0 && (
            <div>
              <h3 className="text-base font-bold text-white mb-3">Required Technical Skills</h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-950/40 text-indigo-300 border border-indigo-500/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Company Details */}
          {job.companyId && (
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-base font-bold text-white mb-2">About {job.companyId.companyName}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {job.companyId.description || 'Global industry partner for campus recruitment.'}
              </p>
              {job.companyId.website && (
                <a
                  href={job.companyId.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 mt-3"
                >
                  <span>Visit Company Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right Col: Automated Eligibility Engine Report */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Automated Eligibility Engine
            </h3>
          </div>

          <div
            className={`p-3.5 rounded-2xl border ${
              isEligible
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
            }`}
          >
            <p className="text-xs font-bold flex items-center gap-1.5">
              {isEligible ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> All Criteria Met
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-400" /> Disqualification Notice
                </>
              )}
            </p>
            <p className="text-[11px] mt-1 opacity-90">
              {isEligible
                ? 'Your profile satisfies all company thresholds.'
                : 'See the items marked unsatisfied below.'}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            {/* CGPA */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">Minimum CGPA</span>
                <span className="font-semibold text-slate-200">
                  Required: {job.minimumCGPA} | Yours: {student?.cgpa || 0}
                </span>
              </div>
              {status.cgpa?.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>

            {/* Backlogs */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">Maximum Backlogs</span>
                <span className="font-semibold text-slate-200">
                  Allowed: {job.maximumBacklogs} | Yours: {student?.backlogs || 0}
                </span>
              </div>
              {status.backlogs?.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>

            {/* Department */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">Eligible Branches</span>
                <span className="font-semibold text-slate-200">
                  {job.allowedDepartments?.join(', ') || 'All'} (Yours: {student?.department})
                </span>
              </div>
              {status.department?.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>

            {/* Batch Year */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">Target Batch</span>
                <span className="font-semibold text-slate-200">
                  {job.graduationYear} (Yours: {student?.batch})
                </span>
              </div>
              {status.graduationYear?.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>

            {/* Resume Uploaded */}
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">PDF Resume on Record</span>
                <span className="font-semibold text-slate-200">
                  {student?.resume ? 'Uploaded' : 'Missing in Profile'}
                </span>
              </div>
              {status.resume?.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
