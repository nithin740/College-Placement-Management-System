const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['APPLIED', 'SHORTLISTED', 'TEST', 'INTERVIEW', 'SELECTED', 'REJECTED', 'WITHDRAWN'],
    required: true,
  },
  changedAt: {
    type: Date,
    default: Date.now,
  },
  remarks: {
    type: String,
    default: '',
  },
});

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['APPLIED', 'SHORTLISTED', 'TEST', 'INTERVIEW', 'SELECTED', 'REJECTED', 'WITHDRAWN'],
      default: 'APPLIED',
    },
    resume: {
      type: String, // Snapshot of resume path at time of applying
      required: true,
    },
    testScore: {
      type: Number,
      default: null,
    },
    interviewStatus: {
      type: String,
      enum: ['NOT_SCHEDULED', 'SCHEDULED', 'IN_PROGRESS', 'PASSED', 'FAILED'],
      default: 'NOT_SCHEDULED',
    },
    finalResult: {
      type: String,
      enum: ['PENDING', 'SELECTED', 'REJECTED', 'WITHDRAWN'],
      default: 'PENDING',
    },
    statusHistory: [statusHistorySchema],
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications by same student for same job
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ status: 1 });
applicationSchema.index({ finalResult: 1 });

module.exports = mongoose.model('Application', applicationSchema);
