import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Briefcase,
  FileCheck2,
  CalendarDays,
  Bell,
  Users,
  Building2,
  FolderKanban,
  FileText,
  BarChart3,
  PlusCircle,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { role, logout, user } = useAuth();

  const getNavLinks = () => {
    switch (role) {
      case 'STUDENT':
        return [
          { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { to: '/student/profile', icon: User, label: 'My Profile & Resume' },
          { to: '/student/jobs', icon: Briefcase, label: 'Placement Drives' },
          { to: '/student/applications', icon: FileCheck2, label: 'My Applications' },
          { to: '/student/interviews', icon: CalendarDays, label: 'Interviews' },
          { to: '/student/notifications', icon: Bell, label: 'Notifications' },
        ];
      case 'RECRUITER':
        return [
          { to: '/recruiter/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { to: '/recruiter/company', icon: Building2, label: 'Company Profile' },
          { to: '/recruiter/create-job', icon: PlusCircle, label: 'Post Placement Drive' },
          { to: '/recruiter/applicants', icon: Users, label: 'Applicants' },
          { to: '/recruiter/interviews', icon: CalendarDays, label: 'Interview Scheduler' },
        ];
      case 'ADMIN':
        return [
          { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { to: '/admin/students', icon: Users, label: 'Student Directory' },
          { to: '/admin/companies', icon: Building2, label: 'Companies & Approval' },
          { to: '/admin/drives', icon: FolderKanban, label: 'Placement Drives' },
          { to: '/admin/applications', icon: FileCheck2, label: 'All Applications' },
          { to: '/admin/interviews', icon: CalendarDays, label: 'Interviews Log' },
          { to: '/admin/reports', icon: BarChart3, label: 'Reports & Analytics' },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 glass-card border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Section */}
        <div>
          {/* Logo Header */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div>
              <span className="font-black tracking-tight text-sm shimmer-text block">NexPlacement</span>
              <span className="text-[9px] text-slate-400 block -mt-0.5 font-extrabold uppercase tracking-widest bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-500/20 max-w-max">
                {role}
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1.5 mt-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-300 relative group/link ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-500/15 via-indigo-500/5 to-transparent text-indigo-300 border-l-[3px] border-indigo-500 shadow-[inset_0_0_15px_rgba(99,102,241,0.05)] pl-4'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 pl-3 hover:translate-x-1'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 shrink-0 transition-colors duration-300 ${
                        isActive ? 'text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'text-slate-400 group-hover/link:text-slate-200'
                      }`} />
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="absolute right-3 w-1 h-1 rounded-full bg-indigo-400 animate-pulse shadow-[0_0_8px_#6366f1]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User info & signout */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40 mb-2">
            <p className="text-xs font-bold text-white truncate">{user?.name || 'User'}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition border border-rose-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
