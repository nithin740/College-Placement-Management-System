const Application = require('../models/Application');
const Job = require('../models/Job');
const Student = require('../models/Student');
const Company = require('../models/Company');
const { checkEligibility } = require('../services/eligibilityService');
const { createNotification } = require('../services/notificationService');

// @desc    Apply for a placement drive (Server-side validation & duplicate check)
// @route   POST /api/applications
// @access  Private (STUDENT)
exports.applyForJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    const student = await Student.findOne({ userId: req.user.id }).populate('userId', 'name email');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found. Please complete your profile first.',
      });
    }

    const job = await Job.findById(jobId).populate('companyId', 'companyName recruiterId');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    // Check duplicate application
    const existingApplication = await Application.findOne({
      studentId: student._id,
      jobId: job._id,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this placement drive.',
      });
    }

    // STRICT SERVER-SIDE ELIGIBILITY CHECK
    const eligibility = checkEligibility(student, job);
    if (!eligibility.isEligible) {
      return res.status(400).json({
        success: false,
        message: 'You do not meet the eligibility criteria for this placement drive.',
        reasons: eligibility.reasons,
      });
    }

    // Create Application
    const application = await Application.create({
      studentId: student._id,
      jobId: job._id,
      resume: student.resume,
      status: 'APPLIED',
      statusHistory: [
        {
          status: 'APPLIED',
          remarks: 'Application submitted successfully by student',
          changedAt: new Date(),
        },
      ],
    });

    // Notify Student
    await createNotification({
      userId: req.user.id,
      title: 'Application Submitted',
      message: `You have successfully applied for ${job.title} at ${job.companyId?.companyName}.`,
      type: 'APPLICATION',
      link: `/student/applications`,
    });

    // Notify Recruiter if available
    if (job.companyId?.recruiterId) {
      await createNotification({
        userId: job.companyId.recruiterId,
        title: 'New Candidate Application',
        message: `${student.userId.name} (${student.rollNumber}, ${student.department}) applied for ${job.title}.`,
        type: 'APPLICATION',
        link: `/recruiter/applicants`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applications (Filtered by role: Student -> own, Recruiter -> company jobs, Admin -> all)
// @route   GET /api/applications
// @access  Private
exports.getApplications = async (req, res, next) => {
  try {
    const { jobId, status, department, search, page = 1, limit = 50 } = req.query;
    let filter = {};

    if (jobId) filter.jobId = jobId;
    if (status) filter.status = status;

    if (req.user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: req.user.id });
      if (!student) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      filter.studentId = student._id;
    } else if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      const companyJobs = await Job.find({ companyId: company._id }).select('_id');
      const jobIds = companyJobs.map((j) => j._id);
      filter.jobId = { $in: jobIds };
    }

    let applications = await Application.find(filter)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email' },
      })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo location industry' },
      })
      .sort({ appliedAt: -1 });

    // Additional filtering for Recruiter/Admin (Department & Search)
    if (department) {
      applications = applications.filter(
        (app) => app.studentId && app.studentId.department === department.toUpperCase()
      );
    }

    if (search) {
      const term = search.toLowerCase();
      applications = applications.filter((app) => {
        const studentName = app.studentId?.userId?.name?.toLowerCase() || '';
        const studentRoll = app.studentId?.rollNumber?.toLowerCase() || '';
        const jobTitle = app.jobId?.title?.toLowerCase() || '';
        const compName = app.jobId?.companyId?.companyName?.toLowerCase() || '';
        return (
          studentName.includes(term) ||
          studentRoll.includes(term) ||
          jobTitle.includes(term) ||
          compName.includes(term)
        );
      });
    }

    const total = applications.length;
    const startIndex = (page - 1) * limit;
    const paginated = applications.slice(startIndex, startIndex + Number(limit));

    res.status(200).json({
      success: true,
      count: paginated.length,
      total,
      data: paginated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email' },
      })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName logo location industry recruiterId' },
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Role checks
    if (req.user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: req.user.id });
      if (!student || application.studentId._id.toString() !== student._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this application' });
      }
    } else if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company || application.jobId.companyId._id.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this application' });
      }
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status & results (Shortlist, Test, Interview, Select, Reject)
// @route   PUT /api/applications/:id/status
// @access  Private (ADMIN, RECRUITER)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, testScore, remarks, finalResult } = req.body;

    const application = await Application.findById(req.params.id)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: '_id name email' },
      })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName recruiterId' },
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Ownership check for recruiters
    if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company || application.jobId.companyId._id.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this candidate' });
      }
    }

    if (status) {
      application.status = status;
      application.statusHistory.push({
        status,
        remarks: remarks || `Status changed to ${status}`,
        changedAt: new Date(),
      });
    }

    if (testScore !== undefined) {
      application.testScore = Number(testScore);
    }

    if (finalResult) {
      application.finalResult = finalResult;
      if (finalResult === 'SELECTED') {
        application.status = 'SELECTED';
        // Mark student as PLACED
        await Student.findByIdAndUpdate(application.studentId._id, { placementStatus: 'PLACED' });
      } else if (finalResult === 'REJECTED') {
        application.status = 'REJECTED';
      }
    }

    await application.save();

    // Trigger in-app notification to the student
    let notifTitle = `Application Status Update: ${application.status}`;
    let notifMsg = `Your application for ${application.jobId.title} at ${application.jobId.companyId?.companyName} is now ${application.status}.`;

    if (application.status === 'SELECTED') {
      notifTitle = '🎉 Congratulations! You are Selected!';
      notifMsg = `You have been selected for ${application.jobId.title} at ${application.jobId.companyId?.companyName} (${application.jobId.package} LPA)!`;
    } else if (application.status === 'REJECTED') {
      notifTitle = 'Application Update';
      notifMsg = `Your application for ${application.jobId.title} at ${application.jobId.companyId?.companyName} was not moved forward.`;
    } else if (application.status === 'SHORTLISTED') {
      notifTitle = '🌟 Application Shortlisted';
      notifMsg = `You have been shortlisted for ${application.jobId.title} at ${application.jobId.companyId?.companyName}.`;
    }

    if (application.studentId?.userId?._id) {
      await createNotification({
        userId: application.studentId.userId._id,
        title: notifTitle,
        message: notifMsg,
        type: application.status === 'SELECTED' || application.status === 'REJECTED' ? 'RESULT' : 'APPLICATION',
        link: `/student/applications`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Withdraw application (Student)
// @route   PUT /api/applications/:id/withdraw
// @access  Private (STUDENT)
exports.withdrawApplication = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      studentId: student._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.status === 'SELECTED') {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw an offer once selected. Contact placement cell.',
      });
    }

    application.status = 'WITHDRAWN';
    application.finalResult = 'WITHDRAWN';
    application.statusHistory.push({
      status: 'WITHDRAWN',
      remarks: 'Withdrawn by student',
      changedAt: new Date(),
    });

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete application (Admin)
// @route   DELETE /api/applications/:id
// @access  Private (ADMIN)
exports.deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted',
    });
  } catch (error) {
    next(error);
  }
};
