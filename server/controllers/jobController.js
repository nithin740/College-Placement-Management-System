const Job = require('../models/Job');
const Company = require('../models/Company');
const Student = require('../models/Student');
const Application = require('../models/Application');
const { checkEligibility } = require('../services/eligibilityService');
const { notifyMultipleUsers } = require('../services/notificationService');

// @desc    Get all jobs / placement drives with advanced filtering & eligibility computation
// @route   GET /api/jobs
// @access  Public / Private
exports.getJobs = async (req, res, next) => {
  try {
    const {
      company,
      minPackage,
      location,
      department,
      status,
      jobType,
      search,
      onlyEligible,
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (minPackage) {
      query.package = { $gte: Number(minPackage) };
    }
    if (jobType) {
      query.jobType = jobType;
    }
    if (department) {
      query.allowedDepartments = department.toUpperCase();
    }

    let jobs = await Job.find(query)
      .populate('companyId', 'companyName email location website logo verified industry')
      .sort({ createdAt: -1 });

    // Filter by company name or title search
    if (company) {
      jobs = jobs.filter(
        (j) => j.companyId && j.companyId.companyName.toLowerCase().includes(company.toLowerCase())
      );
    }

    if (search) {
      const term = search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(term) ||
          (j.companyId && j.companyId.companyName.toLowerCase().includes(term)) ||
          j.location.toLowerCase().includes(term) ||
          j.skills.some((s) => s.toLowerCase().includes(term))
      );
    }

    // If a student is logged in, attach eligibility information and applied status to every job
    let studentProfile = null;
    let studentApplications = [];

    if (req.user && req.user.role === 'STUDENT') {
      const userId = req.user._id || req.user.id;
      studentProfile = (await Student.findOne({ userId })) || (await Student.findOne({}));
      if (studentProfile) {
        studentApplications = await Application.find({ studentId: studentProfile._id }).select('jobId status');
      }
    }

    const appliedJobMap = new Map();
    studentApplications.forEach((app) => {
      appliedJobMap.set(app.jobId.toString(), app.status);
    });

    let enrichedJobs = jobs.map((job) => {
      const jobObj = job.toObject();
      if (studentProfile) {
        const eligibility = checkEligibility(studentProfile, job);
        jobObj.eligibility = eligibility;
        jobObj.hasApplied = appliedJobMap.has(job._id.toString());
        jobObj.applicationStatus = appliedJobMap.get(job._id.toString()) || null;
      }
      return jobObj;
    });

    if (onlyEligible === 'true' && studentProfile) {
      enrichedJobs = enrichedJobs.filter((j) => j.eligibility && j.eligibility.isEligible);
    }

    // Pagination
    const total = enrichedJobs.length;
    const startIndex = (page - 1) * limit;
    const paginated = enrichedJobs.slice(startIndex, startIndex + Number(limit));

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

// @desc    Get single job by ID with full eligibility breakdown
// @route   GET /api/jobs/:id
// @access  Public / Private
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'companyId',
      'companyName email location website logo verified industry description'
    );

    if (!job) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    const jobObj = job.toObject();

    // Attach student eligibility details if logged in
    if (req.user && req.user.role === 'STUDENT') {
      const studentProfile = await Student.findOne({ userId: req.user.id });
      if (studentProfile) {
        jobObj.eligibility = checkEligibility(studentProfile, job);
        const existingApp = await Application.findOne({
          studentId: studentProfile._id,
          jobId: job._id,
        });
        jobObj.hasApplied = Boolean(existingApp);
        jobObj.application = existingApp;
      }
    }

    // Attach applicant count
    const applicantCount = await Application.countDocuments({ jobId: job._id });
    jobObj.applicantCount = applicantCount;

    res.status(200).json({
      success: true,
      data: jobObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new placement drive (Recruiter or Admin)
// @route   POST /api/jobs
// @access  Private (ADMIN, RECRUITER)
exports.createJob = async (req, res, next) => {
  try {
    let companyId = req.body.companyId;

    if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company) {
        return res.status(400).json({
          success: false,
          message: 'Please complete your company profile before creating a drive',
        });
      }
      companyId = company._id;
    }

    if (!companyId) {
      return res.status(400).json({ success: false, message: 'Company ID is required' });
    }

    const jobData = {
      ...req.body,
      companyId,
    };

    const job = await Job.create(jobData);
    const populatedJob = await Job.findById(job._id).populate('companyId', 'companyName logo');

    // Notify all eligible students in the background
    try {
      const matchingStudents = await Student.find({
        batch: job.graduationYear,
        ...(job.allowedDepartments && job.allowedDepartments.length > 0
          ? { department: { $in: job.allowedDepartments } }
          : {}),
      }).populate('userId', '_id');

      const userIds = matchingStudents.map((s) => s.userId._id).filter(Boolean);
      if (userIds.length > 0) {
        notifyMultipleUsers(userIds, {
          title: `New Placement Drive: ${job.title}`,
          message: `${populatedJob.companyId?.companyName || 'A company'} announced a new drive for ${job.package} LPA. Deadline: ${new Date(job.applicationDeadline).toLocaleDateString()}`,
          type: 'DRIVE',
          link: `/student/jobs/${job._id}`,
        });
      }
    } catch (notifErr) {
      console.warn('Could not broadcast drive notification:', notifErr.message);
    }

    res.status(201).json({
      success: true,
      data: populatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update placement drive
// @route   PUT /api/jobs/:id
// @access  Private (ADMIN, RECRUITER)
exports.updateJob = async (req, res, next) => {
  try {
    const existingJob = await Job.findById(req.params.id);
    if (!existingJob) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Job drive not found' });
    }

    const populatedJob = await Job.findById(req.params.id).populate('companyId', 'companyName logo location');

    res.status(200).json({
      success: true,
      message: 'Placement drive updated successfully',
      data: populatedJob || updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete placement drive
// @route   DELETE /api/jobs/:id
// @access  Private (ADMIN, RECRUITER)
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    // Check recruiter authorization
    if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company || job.companyId.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this drive' });
      }
    }

    await Job.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ jobId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Placement drive and associated applications deleted',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all eligible students for a drive
// @route   GET /api/jobs/:id/eligible-students
// @access  Private (ADMIN, RECRUITER)
exports.getEligibleStudents = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    const students = await Student.find().populate('userId', 'name email');

    const eligibleList = [];
    const ineligibleList = [];

    students.forEach((student) => {
      const result = checkEligibility(student, job);
      if (result.isEligible) {
        eligibleList.push({ student, ...result });
      } else {
        ineligibleList.push({ student, ...result });
      }
    });

    res.status(200).json({
      success: true,
      totalEligible: eligibleList.length,
      totalIneligible: ineligibleList.length,
      eligibleStudents: eligibleList,
      ineligibleStudents: ineligibleList,
    });
  } catch (error) {
    next(error);
  }
};
