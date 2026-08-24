const Student = require('../models/Student');
const User = require('../models/User');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const path = require('path');
const fs = require('fs');

// @desc    Get all students (Admin/Recruiter) with filters and search
// @route   GET /api/students
// @access  Private (ADMIN, RECRUITER)
exports.getStudents = async (req, res, next) => {
  try {
    const { department, batch, minCgpa, placementStatus, search, page = 1, limit = 50 } = req.query;

    const query = {};

    if (department) query.department = department.toUpperCase();
    if (batch) query.batch = Number(batch);
    if (minCgpa) query.cgpa = { $gte: Number(minCgpa) };
    if (placementStatus) query.placementStatus = placementStatus;

    let students = await Student.find(query)
      .populate('userId', 'name email isActive createdAt')
      .sort({ cgpa: -1 });

    if (search) {
      const term = search.toLowerCase();
      students = students.filter(
        (s) =>
          (s.userId && s.userId.name.toLowerCase().includes(term)) ||
          (s.userId && s.userId.email.toLowerCase().includes(term)) ||
          (s.rollNumber && s.rollNumber.toLowerCase().includes(term)) ||
          (s.skills && s.skills.some((skill) => skill.toLowerCase().includes(term)))
      );
    }

    // Pagination
    const total = students.length;
    const startIndex = (page - 1) * limit;
    const paginatedStudents = students.slice(startIndex, startIndex + Number(limit));

    res.status(200).json({
      success: true,
      count: paginatedStudents.length,
      total,
      data: paginatedStudents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's own profile
// @route   GET /api/students/profile/me
// @access  Private (STUDENT)
exports.getMyProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id }).populate(
      'userId',
      'name email role createdAt'
    );

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current student's own profile
// @route   PUT /api/students/profile/me
// @access  Private (STUDENT)
exports.updateMyProfile = async (req, res, next) => {
  try {
    const { name, phone, dateOfBirth, cgpa, tenthPercentage, twelfthPercentage, backlogs, department, batch, skills, certifications, projects } = req.body;

    // Update User name if provided
    if (name) {
      await User.findByIdAndUpdate(req.user.id, { name });
    }

    let student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      student = new Student({ userId: req.user.id, rollNumber: `STU${Date.now().toString().slice(-6)}` });
    }

    if (phone !== undefined) student.phone = phone;
    if (dateOfBirth !== undefined) student.dateOfBirth = dateOfBirth;
    if (cgpa !== undefined) student.cgpa = Number(cgpa);
    if (tenthPercentage !== undefined) student.tenthPercentage = Number(tenthPercentage);
    if (twelfthPercentage !== undefined) student.twelfthPercentage = Number(twelfthPercentage);
    if (backlogs !== undefined) student.backlogs = Number(backlogs);
    if (department) student.department = department.toUpperCase();
    if (batch) student.batch = Number(batch);
    if (skills) student.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim());
    if (certifications) student.certifications = certifications;
    if (projects) student.projects = projects;

    await student.save();

    const updatedStudent = await Student.findById(student._id).populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student resume PDF
// @route   POST /api/students/resume
// @access  Private (STUDENT)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume file' });
    }

    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Delete old resume file if exists
    if (student.resume) {
      const oldPath = path.join(__dirname, '..', student.resume);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (e) {
          console.warn('Could not remove previous resume file:', e.message);
        }
      }
    }

    const relativePath = `uploads/resumes/${req.file.filename}`;
    student.resume = relativePath;
    student.resumeOriginalName = req.file.originalname;
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully',
      resume: relativePath,
      resumeOriginalName: req.file.originalname,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
exports.getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('userId', 'name email isActive createdAt');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student (Admin)
// @route   PUT /api/students/:id
// @access  Private (ADMIN)
exports.updateStudent = async (req, res, next) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const student = await Student.findById(req.params.id).populate('userId', 'name email');

    res.status(200).json({
      success: true,
      data: student || updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student (Admin)
// @route   DELETE /api/students/:id
// @access  Private (ADMIN)
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await User.findByIdAndDelete(student.userId);
    await Student.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ studentId: student._id });

    res.status(200).json({
      success: true,
      message: 'Student and related records deleted',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student applications
// @route   GET /api/students/:id/applications
// @access  Private
exports.getStudentApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ studentId: req.params.id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo location' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student interviews
// @route   GET /api/students/:id/interviews
// @access  Private
exports.getStudentInterviews = async (req, res, next) => {
  try {
    const studentApplications = await Application.find({ studentId: req.params.id }).select('_id');
    const appIds = studentApplications.map((app) => app._id);

    const interviews = await Interview.find({ applicationId: { $in: appIds } })
      .populate({
        path: 'applicationId',
        populate: [
          {
            path: 'jobId',
            populate: { path: 'companyId', select: 'companyName logo' },
          },
          {
            path: 'studentId',
            populate: { path: 'userId', select: 'name email' },
          },
        ],
      })
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student notifications
// @route   GET /api/students/:id/notifications
// @access  Private
exports.getStudentNotifications = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const notifications = await Notification.find({ userId: student.userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};
