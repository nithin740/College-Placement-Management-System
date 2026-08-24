import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Sparkles, Building2, Calendar, Award, GraduationCap, CheckCircle2, ArrowRight } from 'lucide-react';
import { jobService } from '../../services/jobService';
import toast from 'react-hot-toast';

const ALL_DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'];

const CreateJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    package: '',
    jobType: 'Full Time',
    location: 'Bangalore, India',
    description: '',
    skillsInput: 'Data Structures, Algorithms, JavaScript, React, Node.js',
    minimumCGPA: '7.5',
    minimumPercentage: '65',
    allowedDepartments: ['CSE', 'IT', 'ECE'],
    graduationYear: new Date().getFullYear(),
    maximumBacklogs: '0',
    applicationDeadline: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    driveDate: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0],
  });

  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDeptToggle = (dept) => {
    setFormData((prev) => {
      const exists = prev.allowedDepartments.includes(dept);
      return {
        ...prev,
        allowedDepartments: exists
          ? prev.allowedDepartments.filter((d) => d !== dept)
          : [...prev.allowedDepartments, dept],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.package || !formData.description) {
      toast.error('Please complete all mandatory fields');
      return;
    }

    try {
      setSubmitting(true);
      const skillsArray = formData.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title,
        package: Number(formData.package),
        jobType: formData.jobType,
        location: formData.location,
        description: formData.description,
        skills: skillsArray,
        minimumCGPA: Number(formData.minimumCGPA),
        minimumPercentage: Number(formData.minimumPercentage),
        allowedDepartments: formData.allowedDepartments,
        graduationYear: Number(formData.graduationYear),
        maximumBacklogs: Number(formData.maximumBacklogs),
        applicationDeadline: formData.applicationDeadline,
        driveDate: formData.driveDate,
        status: 'ACTIVE',
      };

      await jobService.createJob(payload);
      toast.success('Placement drive created and published to students! 🎉');
      navigate('/recruiter/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create drive');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Create Placement Drive</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400">
            Automated Eligibility
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure drive criteria, salary package, eligible branches, and deadlines.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6 shadow-2xl">
        {/* Basic Details */}
        <div>
          <h3 className="text-base font-bold text-white mb-3">1. Role & Compensation</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title / Designation *</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Software Development Engineer - Campus 2026"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Package / CTC (LPA) *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                name="package"
                required
                value={formData.package}
                onChange={handleChange}
                placeholder="e.g. 18.5"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold text-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Job Type</label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs bg-slate-900"
              >
                <option value="Full Time">Full Time</option>
                <option value="Internship">Internship</option>
                <option value="Intern + FTE">Intern + FTE</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Office Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Bangalore / Hyderabad / Hybrid"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Job Description & Responsibilities *</label>
              <textarea
                rows={4}
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Detail key responsibilities, qualifications, and role scope..."
                className="w-full p-3.5 rounded-xl glass-input text-xs leading-relaxed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Required Skills (Comma separated)</label>
              <input
                type="text"
                name="skillsInput"
                value={formData.skillsInput}
                onChange={handleChange}
                placeholder="Data Structures, Java, Python, React..."
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
          </div>
        </div>

        {/* Automated Eligibility Parameters */}
        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Award className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">2. Automated Eligibility Criteria</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            The platform will automatically enforce these thresholds before allowing students to apply.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum CGPA</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                name="minimumCGPA"
                value={formData.minimumCGPA}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Min 10th / 12th %</label>
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                name="minimumPercentage"
                value={formData.minimumPercentage}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Max Active Backlogs</label>
              <input
                type="number"
                min="0"
                name="maximumBacklogs"
                value={formData.maximumBacklogs}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Target Batch Year</label>
              <input
                type="number"
                name="graduationYear"
                value={formData.graduationYear}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          {/* Allowed Branches Checkboxes */}
          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Allowed Engineering Branches:
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_DEPARTMENTS.map((dept) => {
                const checked = formData.allowedDepartments.includes(dept);
                return (
                  <button
                    type="button"
                    key={dept}
                    onClick={() => handleDeptToggle(dept)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                      checked
                        ? 'bg-purple-600/30 text-purple-300 border-purple-500 shadow-md'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Schedule & Deadlines */}
        <div className="pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">3. Drive Dates & Deadlines</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Application Deadline *</label>
              <input
                type="date"
                name="applicationDeadline"
                required
                value={formData.applicationDeadline}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Drive / Assessment Date *</label>
              <input
                type="date"
                name="driveDate"
                required
                value={formData.driveDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{submitting ? 'Publishing Drive...' : 'Publish Placement Drive'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;
