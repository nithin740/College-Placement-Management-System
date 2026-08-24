const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Student = require('../models/Student');
const Company = require('../models/Company');
const { createNotification } = require('../services/notificationService');

// @desc    Schedule a new interview round
// @route   POST /api/interviews
// @access  Private (ADMIN, RECRUITER)
exports.createInterview = async (req, res, next) => {
  try {
    const { applicationId, round, interviewType, date, time, interviewer, meetingLink, location } = req.body;

    const application = await Application.findById(applicationId)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email _id' },
      })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'companyName recruiterId' },
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Recruiter ownership check
    if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company || application.jobId.companyId._id.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to schedule for this company' });
      }
    }

    const interview = await Interview.create({
      applicationId,
      round: round || 'Technical',
      interviewType: interviewType || 'Online',
      date,
      time,
      interviewer,
      meetingLink: meetingLink || '',
      location: location || '',
      status: 'SCHEDULED',
    });

    // Update application status to INTERVIEW if not already
    application.status = 'INTERVIEW';
    application.interviewStatus = 'SCHEDULED';
    application.statusHistory.push({
      status: 'INTERVIEW',
      remarks: `${round} Interview scheduled for ${new Date(date).toLocaleDateString()} at ${time}`,
      changedAt: new Date(),
    });
    await application.save();

    // Send notification to student
    if (application.studentId?.userId?._id) {
      await createNotification({
        userId: application.studentId.userId._id,
        title: `🗓️ Interview Scheduled: ${round} Round`,
        message: `${application.jobId.companyId?.companyName} scheduled your ${round} interview on ${new Date(date).toLocaleDateString()} at ${time} with ${interviewer}.`,
        type: 'INTERVIEW',
        link: `/student/interviews`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all interviews (Role filtered)
// @route   GET /api/interviews
// @access  Private
exports.getInterviews = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: req.user.id });
      if (!student) return res.status(200).json({ success: true, count: 0, data: [] });

      const applications = await Application.find({ studentId: student._id }).select('_id');
      filter.applicationId = { $in: applications.map((a) => a._id) };
    } else if (req.user.role === 'RECRUITER') {
      const company = await Company.findOne({ recruiterId: req.user.id });
      if (!company) return res.status(200).json({ success: true, count: 0, data: [] });

      const jobs = await Job.find({ companyId: company._id }).select('_id');
      const applications = await Application.find({ jobId: { $in: jobs.map((j) => j._id) } }).select('_id');
      filter.applicationId = { $in: applications.map((a) => a._id) };
    }

    const interviews = await Interview.find(filter)
      .populate({
        path: 'applicationId',
        populate: [
          {
            path: 'studentId',
            populate: { path: 'userId', select: 'name email' },
          },
          {
            path: 'jobId',
            populate: { path: 'companyId', select: 'companyName logo location' },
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

// @desc    Get interview by ID
// @route   GET /api/interviews/:id
// @access  Private
exports.getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate({
      path: 'applicationId',
      populate: [
        { path: 'studentId', populate: { path: 'userId', select: 'name email' } },
        { path: 'jobId', populate: { path: 'companyId', select: 'companyName logo' } },
      ],
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update interview (Date/Time, score, feedback, status)
// @route   PUT /api/interviews/:id
// @access  Private (ADMIN, RECRUITER)
exports.updateInterview = async (req, res, next) => {
  try {
    const { score, feedback, status, date, time, meetingLink, interviewer } = req.body;

    let interview = await Interview.findById(req.params.id).populate({
      path: 'applicationId',
      populate: [
        { path: 'studentId', populate: { path: 'userId', select: '_id name' } },
        { path: 'jobId', populate: { path: 'companyId', select: 'companyName' } },
      ],
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (score !== undefined) interview.score = Number(score);
    if (feedback !== undefined) interview.feedback = feedback;
    if (status) interview.status = status;
    if (date) interview.date = date;
    if (time) interview.time = time;
    if (meetingLink !== undefined) interview.meetingLink = meetingLink;
    if (interviewer) interview.interviewer = interviewer;

    await interview.save();

    // If score or feedback updated, notify candidate
    if ((score !== undefined || feedback) && interview.applicationId?.studentId?.userId?._id) {
      await createNotification({
        userId: interview.applicationId.studentId.userId._id,
        title: `Interview Feedback Updated: ${interview.round} Round`,
        message: `${interview.applicationId.jobId?.companyName || 'Company'} updated feedback for your ${interview.round} round.`,
        type: 'INTERVIEW',
        link: `/student/interviews`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Interview updated successfully',
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete interview
// @route   DELETE /api/interviews/:id
// @access  Private (ADMIN, RECRUITER)
exports.deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findByIdAndDelete(req.params.id);
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Interview cancelled & deleted',
    });
  } catch (error) {
    next(error);
  }
};
