import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  FileText,
  Upload,
  Code2,
  FolderGit2,
  Award,
  CheckCircle,
  ExternalLink,
  Plus,
  Trash2,
  Save,
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  const [student, setStudent] = useState({
    rollNumber: '',
    department: 'CSE',
    batch: 2026,
    phone: '',
    dateOfBirth: '',
    cgpa: 0,
    tenthPercentage: 0,
    twelfthPercentage: 0,
    backlogs: 0,
    skills: [],
    skillsInput: '',
    certifications: [],
    projects: [],
    resume: '',
    resumeOriginalName: '',
    userId: {},
  });

  const [name, setName] = useState('');

  // Fetch Profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await studentService.getMyProfile();
      const s = res.data;
      setStudent({
        ...s,
        skillsInput: s.skills ? s.skills.join(', ') : '',
        dateOfBirth: s.dateOfBirth ? s.dateOfBirth.split('T')[0] : '',
      });
      setName(s.userId?.name || '');
    } catch (error) {
      toast.error('Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const skillsArray = student.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name,
        phone: student.phone,
        dateOfBirth: student.dateOfBirth,
        cgpa: Number(student.cgpa),
        tenthPercentage: Number(student.tenthPercentage),
        twelfthPercentage: Number(student.twelfthPercentage),
        backlogs: Number(student.backlogs),
        department: student.department,
        batch: Number(student.batch),
        skills: skillsArray,
        projects: student.projects,
        certifications: student.certifications,
      };

      await studentService.updateMyProfile(payload);
      toast.success('Profile saved successfully! ✨');
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  // Resume Upload
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed for resume upload');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Resume size cannot exceed 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploadingResume(true);
      const res = await studentService.uploadResume(formData);
      toast.success('Resume PDF uploaded successfully! 📄');
      setStudent((prev) => ({
        ...prev,
        resume: res.resume,
        resumeOriginalName: res.resumeOriginalName,
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploadingResume(false);
    }
  };

  // Project item handlers
  const handleAddProject = () => {
    setStudent((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: '', description: '', technologies: [], githubLink: '', liveLink: '' },
      ],
    }));
  };

  const handleUpdateProject = (index, field, value) => {
    const updated = [...student.projects];
    updated[index][field] = value;
    setStudent((prev) => ({ ...prev, projects: updated }));
  };

  const handleRemoveProject = (index) => {
    const updated = student.projects.filter((_, idx) => idx !== index);
    setStudent((prev) => ({ ...prev, projects: updated }));
  };

  // Certification handlers
  const handleAddCert = () => {
    setStudent((prev) => ({
      ...prev,
      certifications: [...prev.certifications, { title: '', issuer: '', credentialUrl: '' }],
    }));
  };

  const handleUpdateCert = (index, field, value) => {
    const updated = [...student.certifications];
    updated[index][field] = value;
    setStudent((prev) => ({ ...prev, certifications: updated }));
  };

  const handleRemoveCert = (index) => {
    const updated = student.certifications.filter((_, idx) => idx !== index);
    setStudent((prev) => ({ ...prev, certifications: updated }));
  };

  if (loading) return <Loader fullScreen message="Loading profile..." />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-2xl text-white shadow-xl shadow-indigo-600/30">
            {name ? name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">{name}</h1>
              <StatusBadge status={student.placementStatus} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Roll No: <span className="font-mono text-indigo-400 font-bold">{student.rollNumber}</span> •{' '}
              {student.department} • Batch {student.batch}
            </p>
          </div>
        </div>

        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Changes...' : 'Save All Changes'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        {[
          { id: 'personal', label: 'Personal & Contact', icon: User },
          { id: 'academics', label: 'Academic Scores', icon: GraduationCap },
          { id: 'skills', label: 'Skills & Tech', icon: Code2 },
          { id: 'resume', label: 'Resume PDF', icon: FileText },
          { id: 'projects', label: 'Projects', icon: FolderGit2 },
          { id: 'certifications', label: 'Certifications', icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <form onSubmit={handleSaveProfile}>
        {/* 1. Personal Info */}
        {activeTab === 'personal' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white mb-2">Personal & Contact Information</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number</label>
                <input
                  type="text"
                  name="rollNumber"
                  value={student.rollNumber}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={student.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={student.dateOfBirth}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. Academic Scores */}
        {activeTab === 'academics' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Academic Details & Eligibility Parameters</h3>
              <p className="text-xs text-slate-400">
                These values are strictly checked by the Automated Eligibility Engine when applying for drives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Department / Branch</label>
                <select
                  name="department"
                  value={student.department}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                  <option value="AIDS">AIDS</option>
                  <option value="AIML">AIML</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Graduation Batch Year</label>
                <input
                  type="number"
                  name="batch"
                  value={student.batch}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Current CGPA (0-10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={student.cgpa}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold text-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Active Backlogs Count</label>
                <input
                  type="number"
                  min="0"
                  name="backlogs"
                  value={student.backlogs}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold ${
                    student.backlogs > 0 ? 'text-rose-400' : 'text-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">10th Standard %</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="tenthPercentage"
                  value={student.tenthPercentage}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">12th Standard / Diploma %</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="twelfthPercentage"
                  value={student.twelfthPercentage}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. Skills */}
        {activeTab === 'skills' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Technical Skills</h3>
              <p className="text-xs text-slate-400">
                Enter your skills separated by commas (e.g. React, Node.js, Python, AWS, Docker)
              </p>
            </div>

            <div>
              <textarea
                rows={3}
                name="skillsInput"
                value={student.skillsInput}
                onChange={handleChange}
                placeholder="React, Node.js, Python, Java, SQL, AWS..."
                className="w-full p-3.5 rounded-xl glass-input text-xs leading-relaxed"
              />
            </div>

            {/* Live Chips */}
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2">Live Skills Preview:</p>
              <div className="flex flex-wrap gap-2">
                {student.skillsInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. Resume PDF Upload */}
        {activeTab === 'resume' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">Curriculum Vitae / Resume PDF</h3>
              <p className="text-xs text-slate-400">
                Upload your latest PDF resume. Required by the automated eligibility engine to apply for drives.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Uploader Box */}
              <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/60 rounded-3xl p-8 text-center bg-slate-900/40 transition flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-3">
                  <Upload className="w-7 h-7 text-indigo-400" />
                </div>
                <p className="text-sm font-bold text-white mb-1">
                  {uploadingResume ? 'Uploading...' : 'Choose Resume PDF'}
                </p>
                <p className="text-xs text-slate-400 mb-4">Max file size: 5MB (Format: PDF only)</p>

                <label className="cursor-pointer px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition">
                  <span>Browse PDF File</span>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleResumeUpload}
                    disabled={uploadingResume}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Current Resume Preview Info */}
              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">Current Uploaded Resume</p>

                {student.resume ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30">
                      <FileText className="w-8 h-8 text-indigo-400 shrink-0" />
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-white truncate">
                          {student.resumeOriginalName || 'student_resume.pdf'}
                        </p>
                        <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                          <CheckCircle className="w-3 h-3" /> Valid PDF on record
                        </p>
                      </div>
                    </div>

                    <a
                      href={`/${student.resume}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white text-xs font-bold border border-slate-700 transition flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Preview / Download Resume PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                    ⚠️ No resume uploaded yet. You will not be able to submit applications until a PDF is uploaded.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. Projects */}
        {activeTab === 'projects' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Projects</h3>
                <p className="text-xs text-slate-400">Showcase your notable personal and academic projects</p>
              </div>
              <button
                type="button"
                onClick={handleAddProject}
                className="px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-bold border border-indigo-500/30 transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </button>
            </div>

            {student.projects?.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No projects added yet. Click "Add Project" to showcase your work!
              </div>
            ) : (
              <div className="space-y-4">
                {student.projects.map((proj, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(idx)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Project Title</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => handleUpdateProject(idx, 'title', e.target.value)}
                          placeholder="e.g. AI-Powered Medical Diagnosis"
                          className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">GitHub / Live Link</label>
                        <input
                          type="url"
                          value={proj.githubLink || ''}
                          onChange={(e) => handleUpdateProject(idx, 'githubLink', e.target.value)}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={proj.description || ''}
                        onChange={(e) => handleUpdateProject(idx, 'description', e.target.value)}
                        placeholder="Brief summary of architecture, impact, and features..."
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. Certifications */}
        {activeTab === 'certifications' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Certifications & Accreditations</h3>
                <p className="text-xs text-slate-400">Industry certificates from AWS, Google, Oracle, etc.</p>
              </div>
              <button
                type="button"
                onClick={handleAddCert}
                className="px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-bold border border-indigo-500/30 transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Certificate</span>
              </button>
            </div>

            {student.certifications?.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">No certifications recorded.</div>
            ) : (
              <div className="space-y-4">
                {student.certifications.map((cert, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveCert(idx)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Certification Title</label>
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) => handleUpdateCert(idx, 'title', e.target.value)}
                          placeholder="e.g. AWS Solutions Architect"
                          className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Issuing Authority</label>
                        <input
                          type="text"
                          value={cert.issuer || ''}
                          onChange={(e) => handleUpdateCert(idx, 'issuer', e.target.value)}
                          placeholder="e.g. Amazon Web Services"
                          className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
