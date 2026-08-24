const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  technologies: [{ type: String }],
  githubLink: { type: String },
  liveLink: { type: String },
});

const certificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  issuer: { type: String },
  issueDate: { type: Date },
  credentialUrl: { type: String },
});

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'],
      uppercase: true,
    },
    batch: {
      type: Number,
      required: [true, 'Graduation batch year is required'],
    },
    dateOfBirth: {
      type: Date,
    },
    phone: {
      type: String,
      trim: true,
    },
    cgpa: {
      type: Number,
      required: [true, 'CGPA is required'],
      min: [0, 'CGPA cannot be negative'],
      max: [10, 'CGPA cannot exceed 10'],
      default: 0,
    },
    tenthPercentage: {
      type: Number,
      required: [true, '10th percentage is required'],
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100'],
      default: 0,
    },
    twelfthPercentage: {
      type: Number,
      required: [true, '12th percentage is required'],
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100'],
      default: 0,
    },
    backlogs: {
      type: Number,
      required: [true, 'Backlogs count is required'],
      min: [0, 'Backlogs cannot be negative'],
      default: 0,
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    certifications: [certificationSchema],
    projects: [projectSchema],
    resume: {
      type: String, // file path / url
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    placementStatus: {
      type: String,
      enum: ['UNPLACED', 'PLACED', 'OPTED_OUT'],
      default: 'UNPLACED',
    },
  },
  {
    timestamps: true,
  }
);

studentSchema.index({ department: 1, batch: 1 });
studentSchema.index({ cgpa: 1 });
studentSchema.index({ placementStatus: 1 });

module.exports = mongoose.model('Student', studentSchema);
