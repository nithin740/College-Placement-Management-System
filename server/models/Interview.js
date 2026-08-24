const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    round: {
      type: String,
      enum: ['Aptitude', 'Technical', 'HR', 'Final'],
      required: [true, 'Interview round is required'],
    },
    interviewType: {
      type: String,
      enum: ['Online', 'Offline'],
      default: 'Online',
    },
    date: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    time: {
      type: String,
      required: [true, 'Interview time is required (e.g. 10:00 AM)'],
      trim: true,
    },
    interviewer: {
      type: String,
      required: [true, 'Interviewer name/panel is required'],
      trim: true,
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    feedback: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['SCHEDULED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'],
      default: 'SCHEDULED',
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ applicationId: 1 });
interviewSchema.index({ date: 1 });
interviewSchema.index({ status: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
