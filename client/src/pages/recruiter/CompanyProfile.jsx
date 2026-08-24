import React, { useState, useEffect } from 'react';
import { Building2, Globe, Mail, MapPin, ShieldCheck, Save, Sparkles } from 'lucide-react';
import { companyService } from '../../services/companyService';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const CompanyProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [company, setCompany] = useState({
    companyName: '',
    email: '',
    website: '',
    industry: '',
    location: '',
    description: '',
    logo: '',
    verified: false,
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await companyService.getMyCompanyProfile();
      setCompany(res.data || {});
    } catch (error) {
      toast.error('Failed to load company profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await companyService.updateMyCompanyProfile(company);
      toast.success('Company profile updated successfully! 🎉');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading company profile..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {company.logo ? (
            <img
              src={company.logo}
              alt={company.companyName}
              className="w-16 h-16 object-contain rounded-2xl p-1.5 bg-white shadow-xl"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center font-bold text-2xl text-purple-400">
              {company.companyName?.[0] || 'C'}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">{company.companyName}</h1>
              {company.verified ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Verification Pending
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">{company.industry} • {company.location}</p>
          </div>
        </div>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
        <h3 className="text-base font-bold text-white mb-2">Company Information & Branding</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Company Name *</label>
            <input
              type="text"
              name="companyName"
              required
              value={company.companyName}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Corporate Contact Email *</label>
            <input
              type="email"
              name="email"
              required
              value={company.email}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Industry Sector</label>
            <input
              type="text"
              name="industry"
              value={company.industry}
              onChange={handleChange}
              placeholder="e.g. Information Technology, Cloud Computing, Fintech"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Headquarters / Location</label>
            <input
              type="text"
              name="location"
              value={company.location}
              onChange={handleChange}
              placeholder="e.g. Bangalore / Hyderabad, India"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Website URL</label>
            <input
              type="url"
              name="website"
              value={company.website}
              onChange={handleChange}
              placeholder="https://company.com"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Company Logo URL</label>
            <input
              type="url"
              name="logo"
              value={company.logo}
              onChange={handleChange}
              placeholder="https://example.com/logo.svg"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">About Company / Overview</label>
          <textarea
            rows={4}
            name="description"
            value={company.description}
            onChange={handleChange}
            placeholder="Tell students about your company culture, technology stacks, and growth..."
            className="w-full p-3.5 rounded-xl glass-input text-xs leading-relaxed"
          />
        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyProfile;
