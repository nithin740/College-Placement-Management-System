const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const { checkEligibility } = require('../services/eligibilityService');

// @desc    Admin dashboard summary metrics & visual analytics data
// @route   GET /api/dashboard/admin
// @access  Private (ADMIN)
exports.getAdminDashboard = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const activeDrives = await Job.countDocuments({ status: 'ACTIVE' });
    const totalApplications = await Application.countDocuments();
    const shortlistedCount = await Application.countDocuments({ status: 'SHORTLISTED' });
    const placedStudents = await Student.countDocuments({ placementStatus: 'PLACED' });

    const placementPercentage = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0;

    // Highest and average packages from active/completed drives or selections
    const allJobs = await Job.find().select('package companyId title');
    const packages = allJobs.map((j) => j.package).filter((p) => p > 0);
    const highestPackage = packages.length > 0 ? Math.max(...packages) : 0;
    const averagePackage =
      packages.length > 0 ? (packages.reduce((a, b) => a + b, 0) / packages.length).toFixed(2) : 0;

    // Department-wise distribution & placement rate
    const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'];
    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const totalInDept = await Student.countDocuments({ department: dept });
        const placedInDept = await Student.countDocuments({ department: dept, placementStatus: 'PLACED' });
        return {
          department: dept,
          total: totalInDept,
          placed: placedInDept,
          unplaced: totalInDept - placedInDept,
          rate: totalInDept > 0 ? Math.round((placedInDept / totalInDept) * 100) : 0,
        };
      })
    );

    // Application funnel (by status)
    const statusCounts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const funnelMap = {};
    statusCounts.forEach((s) => {
      funnelMap[s._id] = s.count;
    });

    // Recent placement drives
    const recentDrives = await Job.find()
      .populate('companyId', 'companyName logo')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent applications
    const recentApplications = await Application.find()
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'jobId', populate: { path: 'companyId', select: 'companyName' } })
      .sort({ appliedAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: {
        cards: {
          totalStudents,
          totalCompanies,
          activeDrives,
          totalApplications,
          shortlistedCount,
          placedStudents,
          placementPercentage: Number(placementPercentage),
          averagePackage: Number(averagePackage),
          highestPackage,
        },
        departmentStats: departmentStats.filter((d) => d.total > 0),
        funnel: {
          applied: funnelMap['APPLIED'] || 0,
          shortlisted: funnelMap['SHORTLISTED'] || 0,
          test: funnelMap['TEST'] || 0,
          interview: funnelMap['INTERVIEW'] || 0,
          selected: funnelMap['SELECTED'] || 0,
          rejected: funnelMap['REJECTED'] || 0,
        },
        recentDrives,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Student dashboard metrics & active drive status
// @route   GET /api/dashboard/student
// @access  Private (STUDENT)
exports.getStudentDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    let student = await Student.findOne({ userId }).populate('userId', 'name email');
    if (!student) {
      student = await Student.findOne({}).populate('userId', 'name email');
    }
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const applications = await Application.find({ studentId: student._id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo location' },
      })
      .sort({ appliedAt: -1 });

    const totalApplications = applications.length;
    const shortlistedCount = applications.filter(
      (a) => a.status === 'SHORTLISTED' || a.status === 'INTERVIEW'
    ).length;
    const selectedOffers = applications.filter((a) => a.status === 'SELECTED');

    // Upcoming interviews
    const appIds = applications.map((a) => a._id);
    const upcomingInterviews = await Interview.find({
      applicationId: { $in: appIds },
      status: 'SCHEDULED',
    })
      .populate({
        path: 'applicationId',
        populate: { path: 'jobId', populate: { path: 'companyId', select: 'companyName logo' } },
      })
      .sort({ date: 1 })
      .limit(5);

    // Eligible drives available
    const activeJobs = await Job.find({ status: 'ACTIVE' }).populate(
      'companyId',
      'companyName logo location verified'
    );
    const appliedJobIds = new Set(applications.map((a) => a.jobId._id.toString()));

    const eligibleDrives = [];
    activeJobs.forEach((job) => {
      if (!appliedJobIds.has(job._id.toString())) {
        const check = checkEligibility(student, job);
        if (check.isEligible) {
          eligibleDrives.push(job);
        }
      }
    });

    // Profile completeness score
    let completeness = 20; // base for user account
    if (student.rollNumber) completeness += 10;
    if (student.cgpa > 0) completeness += 15;
    if (student.tenthPercentage > 0 && student.twelfthPercentage > 0) completeness += 15;
    if (student.skills && student.skills.length > 0) completeness += 15;
    if (student.resume) completeness += 15;
    if (student.projects && student.projects.length > 0) completeness += 10;

    // Recent notifications
    const recentNotifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        cards: {
          totalApplications,
          shortlistedCount,
          upcomingInterviewsCount: upcomingInterviews.length,
          selectedOffersCount: selectedOffers.length,
          eligibleDrivesCount: eligibleDrives.length,
          profileCompleteness: Math.min(completeness, 100),
          placementStatus: student.placementStatus,
        },
        student,
        upcomingInterviews,
        recentApplications: applications.slice(0, 5),
        availableEligibleDrives: eligibleDrives.slice(0, 6),
        recentNotifications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Recruiter dashboard metrics & drive management stats
// @route   GET /api/dashboard/recruiter
// @access  Private (RECRUITER)
exports.getRecruiterDashboard = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user.id });
    if (!company) {
      return res.status(200).json({
        success: true,
        data: {
          company: null,
          cards: { activeDrives: 0, totalApplicants: 0, shortlisted: 0, interviewsScheduled: 0, selected: 0 },
          recentApplicants: [],
          drives: [],
        },
      });
    }

    const companyJobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 });
    const jobIds = companyJobs.map((j) => j._id);

    const activeDrives = companyJobs.filter((j) => j.status === 'ACTIVE').length;

    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email' },
      })
      .populate('jobId', 'title package')
      .sort({ appliedAt: -1 });

    const totalApplicants = applications.length;
    const shortlisted = applications.filter((a) => a.status === 'SHORTLISTED').length;
    const selected = applications.filter((a) => a.status === 'SELECTED').length;

    const appIds = applications.map((a) => a._id);
    const interviewsScheduled = await Interview.countDocuments({
      applicationId: { $in: appIds },
      status: 'SCHEDULED',
    });

    const upcomingInterviews = await Interview.find({
      applicationId: { $in: appIds },
      status: 'SCHEDULED',
    })
      .populate({
        path: 'applicationId',
        populate: [
          { path: 'studentId', populate: { path: 'userId', select: 'name email' } },
          { path: 'jobId', select: 'title' },
        ],
      })
      .sort({ date: 1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        company,
        cards: {
          activeDrives,
          totalDrives: companyJobs.length,
          totalApplicants,
          shortlisted,
          interviewsScheduled,
          selected,
        },
        drives: companyJobs,
        recentApplicants: applications.slice(0, 8),
        upcomingInterviews,
      },
    });
  } catch (error) {
    next(error);
  }
};
