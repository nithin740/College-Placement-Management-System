const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    package: {
      type: Number, // In LPA (Lakhs per Annum)
      required: [true, 'Package (LPA) is required'],
      min: [0, 'Package must be positive'],
    },
    jobType: {
      type: String,
      enum: ['Full Time', 'Internship', 'Intern + FTE', 'Contract'],
      default: 'Full Time',
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    // Automated Eligibility Criteria
    minimumCGPA: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    minimumPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    allowedDepartments: [
      {
        type: String,
        enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'],
      },
    ],
    graduationYear: {
      type: Number,
      required: [true, 'Target graduation batch year is required'],
    },
    maximumBacklogs: {
      type: Number,
      default: 0,
      min: 0,
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    driveDate: {
      type: Date,
      required: [true, 'Drive date is required'],
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ companyId: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ applicationDeadline: 1 });
jobSchema.index({ graduationYear: 1 });
jobSchema.index({ allowedDepartments: 1 });

module.exports = mongoose.model('Job', jobSchema);
