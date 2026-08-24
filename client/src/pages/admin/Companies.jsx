import React, { useState, useEffect } from 'react';
import { Building2, ShieldCheck, ShieldAlert, Trash2, Search, ExternalLink, Globe } from 'lucide-react';
import { companyService } from '../../services/companyService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await companyService.getCompanies({ search });
      setCompanies(res.data || []);
    } catch (error) {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCompanies();
  };

  const handleToggleVerify = async (id, currentVerified) => {
    try {
      await companyService.toggleVerifyCompany(id, !currentVerified);
      toast.success(`Company ${!currentVerified ? 'verified' : 'unverified'} successfully!`);
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to toggle verification');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company and all its placement drives?')) return;
    try {
      await companyService.deleteCompany(id);
      toast.success('Company deleted');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Corporate Recruiters & Partners</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400">
            {companies.length} Companies
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review recruiter profiles, manage campus partner verification, and oversee hiring activity.
        </p>
      </div>

      {/* Search */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company by name, industry, or location..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
          />
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <Loader message="Loading corporate partners..." />
      ) : companies.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Companies Found</h3>
          <p className="text-xs text-slate-400">No recruiters matched your search.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3.5 px-4 font-bold">Company</th>
                  <th className="py-3.5 px-4 font-bold">Industry & Location</th>
                  <th className="py-3.5 px-4 font-bold">Recruiter Contact</th>
                  <th className="py-3.5 px-4 font-bold">Verification</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {companies.map((comp) => (
                  <tr key={comp._id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {comp.logo ? (
                          <img
                            src={comp.logo}
                            alt={comp.companyName}
                            className="w-10 h-10 object-contain rounded-xl p-1 bg-white"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center font-bold">
                            {comp.companyName?.[0] || 'C'}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-white text-sm">{comp.companyName}</div>
                          {comp.website && (
                            <a
                              href={comp.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                            >
                              <span>Website</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-200 block">{comp.industry}</span>
                      <span className="text-[11px] text-slate-400">{comp.location}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      <div>{comp.recruiterId?.name || 'Recruiter'}</div>
                      <div className="text-[11px] text-slate-500">{comp.email}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {comp.verified ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" /> Unverified
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleVerify(comp._id, comp.verified)}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                            comp.verified
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20'
                              : 'bg-teal-500/10 text-teal-300 border-teal-500/20 hover:bg-teal-500/20'
                          }`}
                        >
                          {comp.verified ? 'Revoke Verification' : 'Verify Company'}
                        </button>
                        <button
                          onClick={() => handleDelete(comp._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Delete Company"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;
