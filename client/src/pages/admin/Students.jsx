import React, { useState, useEffect } from 'react';
import { Users, Search, Filter, Trash2, FileText, ExternalLink, ShieldCheck, Eye } from 'lucide-react';
import { studentService } from '../../services/studentService';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [placementStatus, setPlacementStatus] = useState('');
  const [minCgpa, setMinCgpa] = useState('');

  // Selected Student Inspect Modal
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await studentService.getStudents({
        search,
        department,
        placementStatus,
        minCgpa,
      });
      setStudents(res.data || []);
    } catch (error) {
      toast.error('Failed to load student directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [department, placementStatus, minCgpa]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student record?')) return;
    try {
      await studentService.deleteStudent(id);
      toast.success('Student deleted');
      fetchStudents();
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await studentService.updateStudent(id, { placementStatus: newStatus });
      toast.success(`Placement status set to ${newStatus}`);
      fetchStudents();
      if (selectedStudent) {
        setSelectedStudent((prev) => ({ ...prev, placementStatus: newStatus }));
      }
    } catch (error) {
      toast.error('Failed to update student status');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Student Directory & Academic Records</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400">
            {students.length} Students
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor student academic profiles, CGPA distributions, backlogs, resumes, and placement statuses.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll number, email, or skill..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
          />
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
            <option value="AIDS">AIDS</option>
            <option value="AIML">AIML</option>
          </select>

          <select
            value={placementStatus}
            onChange={(e) => setPlacementStatus(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All Statuses</option>
            <option value="UNPLACED">Unplaced</option>
            <option value="PLACED">Placed</option>
            <option value="OPTED_OUT">Opted Out</option>
          </select>

          <select
            value={minCgpa}
            onChange={(e) => setMinCgpa(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
          >
            <option value="">All CGPA</option>
            <option value="7">Min 7.0 CGPA</option>
            <option value="8">Min 8.0 CGPA</option>
            <option value="9">Min 9.0 CGPA</option>
          </select>

          <button
            onClick={fetchStudents}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Students Table */}
      {loading ? (
        <Loader message="Loading students list..." />
      ) : students.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center border border-slate-800">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Students Found</h3>
          <p className="text-xs text-slate-400">No students matched your search criteria.</p>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-slate-400">
                  <th className="py-3.5 px-4 font-bold">Student Name & Roll No</th>
                  <th className="py-3.5 px-4 font-bold">Branch & Batch</th>
                  <th className="py-3.5 px-4 font-bold">CGPA</th>
                  <th className="py-3.5 px-4 font-bold">Backlogs</th>
                  <th className="py-3.5 px-4 font-bold">Resume</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {students.map((student) => {
                  const user = student.userId || {};
                  return (
                    <tr key={student._id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{user.name || 'Student'}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {student.rollNumber} • {user.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-indigo-400">
                        {student.department} • Batch {student.batch}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400 font-mono text-sm">
                        {student.cgpa}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-bold ${
                            student.backlogs > 0 ? 'text-rose-400' : 'text-slate-400'
                          }`}
                        >
                          {student.backlogs}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {student.resume ? (
                          <a
                            href={`/${student.resume}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>PDF</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-500 italic">None</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={student.placementStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                            title="Inspect Profile"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(student._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspect Student Profile Modal */}
      {selectedStudent && (
        <Modal
          isOpen={Boolean(selectedStudent)}
          onClose={() => setSelectedStudent(null)}
          title="Student Profile Overview"
          maxWidth="max-w-xl"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <div>
                <h3 className="text-base font-bold text-white">{selectedStudent.userId?.name}</h3>
                <p className="text-xs text-indigo-300 font-mono">
                  {selectedStudent.rollNumber} • {selectedStudent.userId?.email}
                </p>
              </div>
              <StatusBadge status={selectedStudent.placementStatus} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
                <span className="text-slate-500 text-[10px] uppercase block">CGPA</span>
                <span className="font-bold text-emerald-400 text-sm">{selectedStudent.cgpa}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
                <span className="text-slate-500 text-[10px] uppercase block">10th %</span>
                <span className="font-bold text-slate-200">{selectedStudent.tenthPercentage}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
                <span className="text-slate-500 text-[10px] uppercase block">12th %</span>
                <span className="font-bold text-slate-200">{selectedStudent.twelfthPercentage}%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-center">
                <span className="text-slate-500 text-[10px] uppercase block">Backlogs</span>
                <span className="font-bold text-rose-400">{selectedStudent.backlogs}</span>
              </div>
            </div>

            {/* Skills */}
            {selectedStudent.skills && selectedStudent.skills.length > 0 && (
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1.5">Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStudent.skills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-lg text-xs bg-indigo-950/40 text-indigo-300 border border-indigo-500/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Placement Status Modifier */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">Override Placement Status:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedStudent._id, 'PLACED')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                >
                  Mark Placed
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedStudent._id, 'UNPLACED')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                >
                  Mark Unplaced
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Students;
