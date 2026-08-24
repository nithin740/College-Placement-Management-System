const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');

// Create sample dummy pdf resume file if it does not exist
const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const sampleResumePath = path.join(uploadDir, 'sample_student_resume.pdf');
if (!fs.existsSync(sampleResumePath)) {
  const dummyPdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 595 842]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000102 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF\n';
  fs.writeFileSync(sampleResumePath, dummyPdf);
}

const runSeed = async () => {
  console.log('Clearing existing records...');
  await User.deleteMany();
  await Student.deleteMany();
  await Company.deleteMany();
  await Job.deleteMany();
  await Application.deleteMany();
  await Interview.deleteMany();
  await Notification.deleteMany();

  console.log('Seeding Users...');

  // 1. Admin User
  const adminUser = await User.create({
    name: 'Dr. Ramesh Sharma (Placement Officer)',
    email: 'admin@college.com',
    password: 'Admin@123',
    role: 'ADMIN',
    isActive: true,
  });

  // 2. Recruiter Users
  const recruiterGoogleUser = await User.create({
    name: 'Sundar Vance (Google Campus Lead)',
    email: 'recruiter.google@tech.com',
    password: 'Recruiter@123',
    role: 'RECRUITER',
    isActive: true,
  });

  const recruiterMsftUser = await User.create({
    name: 'Satya Nadir (Microsoft University Relations)',
    email: 'recruiter.msft@tech.com',
    password: 'Recruiter@123',
    role: 'RECRUITER',
    isActive: true,
  });

  const recruiterAmazonUser = await User.create({
    name: 'Jeff Bezos Campus Team (Amazon)',
    email: 'recruiter.amazon@tech.com',
    password: 'Recruiter@123',
    role: 'RECRUITER',
    isActive: true,
  });

  const recruiterTcsUser = await User.create({
    name: 'Ananya Roy (TCS Talent Acquisition)',
    email: 'recruiter.tcs@tech.com',
    password: 'Recruiter@123',
    role: 'RECRUITER',
    isActive: true,
  });

  // 3. Student Users
  const student1User = await User.create({
    name: 'Rahul Sharma',
    email: 'rahul.cse@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    isActive: true,
  });

  const student2User = await User.create({
    name: 'Priya Patel',
    email: 'priya.ece@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    isActive: true,
  });

  const student3User = await User.create({
    name: 'Arjun Verma',
    email: 'arjun.it@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    isActive: true,
  });

  const student4User = await User.create({
    name: 'Sneha Reddy',
    email: 'sneha.aids@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    isActive: true,
  });

  const student5User = await User.create({
    name: 'Karthik Iyer',
    email: 'karthik.mech@college.com',
    password: 'Student@123',
    role: 'STUDENT',
    isActive: true,
  });

  console.log('Seeding Companies...');
  const googleComp = await Company.create({
    recruiterId: recruiterGoogleUser._id,
    companyName: 'Google',
    email: 'campus-hiring@google.com',
    website: 'https://careers.google.com',
    industry: 'Information Technology & Cloud',
    location: 'Bangalore / Hyderabad, India',
    description:
      'Google LLC is an American multinational technology company focusing on artificial intelligence, search engine technology, cloud computing, and computer software.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
    verified: true,
  });

  const msftComp = await Company.create({
    recruiterId: recruiterMsftUser._id,
    companyName: 'Microsoft',
    email: 'university-recruiting@microsoft.com',
    website: 'https://careers.microsoft.com',
    industry: 'Software & Cloud Services',
    location: 'Hyderabad / Noida / Bangalore',
    description:
      'Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg',
    verified: true,
  });

  const amazonComp = await Company.create({
    recruiterId: recruiterAmazonUser._id,
    companyName: 'Amazon',
    email: 'apac-campus@amazon.com',
    website: 'https://amazon.jobs',
    industry: 'E-Commerce & AWS Cloud',
    location: 'Bangalore / Chennai / Hyderabad',
    description:
      'Amazon is guided by four principles: customer obsession rather than competitor focus, passion for invention, commitment to operational excellence, and long-term thinking.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
    verified: true,
  });

  const tcsComp = await Company.create({
    recruiterId: recruiterTcsUser._id,
    companyName: 'Tata Consultancy Services (TCS)',
    email: 'careers@tcs.com',
    website: 'https://tcs.com',
    industry: 'IT Services & Consulting',
    location: 'Pan India (Multiple Locations)',
    description:
      'Tata Consultancy Services is an IT services, consulting and business solutions organization that has been partnering with many of the world’s largest businesses.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg',
    verified: true,
  });

  console.log('Seeding Students...');
  const currentYear = new Date().getFullYear();

  const student1 = await Student.create({
    userId: student1User._id,
    rollNumber: '2023CSE101',
    department: 'CSE',
    batch: currentYear,
    dateOfBirth: new Date('2003-05-15'),
    phone: '+91 9876543210',
    cgpa: 9.1,
    tenthPercentage: 92.5,
    twelfthPercentage: 89.0,
    backlogs: 0,
    skills: ['React', 'Node.js', 'MongoDB', 'Python', 'Data Structures', 'AWS', 'Docker'],
    certifications: [
      {
        title: 'AWS Certified Solutions Architect Associate',
        issuer: 'Amazon Web Services',
        issueDate: new Date('2025-01-10'),
        credentialUrl: 'https://aws.amazon.com/certification',
      },
    ],
    projects: [
      {
        title: 'AI Code Reviewer',
        description: 'Automated pull-request code reviewer with OpenAI & GitHub Actions',
        technologies: ['Node.js', 'OpenAI API', 'React'],
        githubLink: 'https://github.com/example/ai-code-reviewer',
      },
    ],
    resume: 'uploads/resumes/sample_student_resume.pdf',
    resumeOriginalName: 'Rahul_Sharma_Resume.pdf',
    placementStatus: 'UNPLACED',
  });

  const student2 = await Student.create({
    userId: student2User._id,
    rollNumber: '2023ECE205',
    department: 'ECE',
    batch: currentYear,
    dateOfBirth: new Date('2003-08-20'),
    phone: '+91 9876543211',
    cgpa: 7.2,
    tenthPercentage: 78.0,
    twelfthPercentage: 74.5,
    backlogs: 1,
    skills: ['Embedded C', 'IoT', 'VLSI', 'Python', 'Arduino'],
    certifications: [
      {
        title: 'Embedded Systems Specialist',
        issuer: 'Texas Instruments',
        issueDate: new Date('2024-06-15'),
      },
    ],
    projects: [
      {
        title: 'Smart Agriculture Sensor Hub',
        description: 'LoRaWAN based soil and humidity monitor for crop optimization',
        technologies: ['C++', 'LoRaWAN', 'ESP32'],
        githubLink: 'https://github.com/example/smart-agri',
      },
    ],
    resume: 'uploads/resumes/sample_student_resume.pdf',
    resumeOriginalName: 'Priya_Patel_Resume.pdf',
    placementStatus: 'UNPLACED',
  });

  const student3 = await Student.create({
    userId: student3User._id,
    rollNumber: '2023IT308',
    department: 'IT',
    batch: currentYear,
    dateOfBirth: new Date('2002-12-11'),
    phone: '+91 9876543212',
    cgpa: 8.8,
    tenthPercentage: 88.0,
    twelfthPercentage: 86.4,
    backlogs: 0,
    skills: ['Java', 'Spring Boot', 'Microservices', 'Kubernetes', 'PostgreSQL', 'React'],
    certifications: [
      {
        title: 'Oracle Certified Professional Java SE 11',
        issuer: 'Oracle',
        issueDate: new Date('2024-11-20'),
      },
    ],
    projects: [
      {
        title: 'High-Throughput Payment Engine',
        description: 'Distributed payment ledger processing 10k transactions per second',
        technologies: ['Java', 'Kafka', 'Redis'],
        githubLink: 'https://github.com/example/payment-engine',
      },
    ],
    resume: 'uploads/resumes/sample_student_resume.pdf',
    resumeOriginalName: 'Arjun_Verma_Resume.pdf',
    placementStatus: 'PLACED',
  });

  const student4 = await Student.create({
    userId: student4User._id,
    rollNumber: '2023AIDS401',
    department: 'AIDS',
    batch: currentYear,
    dateOfBirth: new Date('2003-03-25'),
    phone: '+91 9876543213',
    cgpa: 8.5,
    tenthPercentage: 85.0,
    twelfthPercentage: 82.0,
    backlogs: 0,
    skills: ['Python', 'PyTorch', 'TensorFlow', 'NLP', 'Computer Vision', 'FastAPI'],
    certifications: [
      {
        title: 'Deep Learning Specialization',
        issuer: 'DeepLearning.AI',
        issueDate: new Date('2024-09-01'),
      },
    ],
    projects: [
      {
        title: 'Medical Image Anomaly Detector',
        description: 'Vision Transformer for early pneumonia classification on chest X-rays',
        technologies: ['PyTorch', 'FastAPI', 'Next.js'],
      },
    ],
    resume: 'uploads/resumes/sample_student_resume.pdf',
    resumeOriginalName: 'Sneha_Reddy_Resume.pdf',
    placementStatus: 'UNPLACED',
  });

  const student5 = await Student.create({
    userId: student5User._id,
    rollNumber: '2023MECH502',
    department: 'MECH',
    batch: currentYear,
    dateOfBirth: new Date('2002-09-14'),
    phone: '+91 9876543214',
    cgpa: 7.0,
    tenthPercentage: 75.0,
    twelfthPercentage: 70.0,
    backlogs: 0,
    skills: ['AutoCAD', 'SolidWorks', 'ANSYS', 'Robotics Basics', 'Python'],
    resume: 'uploads/resumes/sample_student_resume.pdf',
    resumeOriginalName: 'Karthik_Iyer_Resume.pdf',
    placementStatus: 'UNPLACED',
  });

  console.log('Seeding Placement Drives...');
  const today = new Date();
  const futureDeadline1 = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);
  const futureDeadline2 = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const futureDriveDate = new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000);

  const googleJob = await Job.create({
    companyId: googleComp._id,
    title: 'Software Development Engineer - Campus 2026',
    description:
      'As an SDE at Google, you will build large-scale distributed systems, collaborate on modern cloud infrastructure, and work with groundbreaking AI algorithms.',
    package: 28.5,
    jobType: 'Full Time',
    location: 'Bangalore / Hyderabad',
    skills: ['Data Structures', 'Algorithms', 'C++', 'Java', 'Python', 'Distributed Systems'],
    minimumCGPA: 8.0,
    minimumPercentage: 70.0,
    allowedDepartments: ['CSE', 'IT', 'AIDS', 'AIML'],
    graduationYear: currentYear,
    maximumBacklogs: 0,
    applicationDeadline: futureDeadline1,
    driveDate: futureDriveDate,
    status: 'ACTIVE',
  });

  const msftJob = await Job.create({
    companyId: msftComp._id,
    title: 'Cloud & Systems Engineer',
    description:
      'Join the Azure Core engineering group building the next generation of resilient cloud compute and storage systems.',
    package: 24.0,
    jobType: 'Full Time',
    location: 'Hyderabad / Noida',
    skills: ['C#', 'Go', 'Azure', 'Linux Systems', 'Distributed Computing'],
    minimumCGPA: 7.5,
    minimumPercentage: 65.0,
    allowedDepartments: ['CSE', 'IT', 'ECE'],
    graduationYear: currentYear,
    maximumBacklogs: 0,
    applicationDeadline: futureDeadline1,
    driveDate: futureDriveDate,
    status: 'ACTIVE',
  });

  const amazonJob = await Job.create({
    companyId: amazonComp._id,
    title: 'SDE-I (Software Development Engineer)',
    description:
      'Build solutions that scale to millions of global customers across Amazon Prime, Retail systems, and AWS Services.',
    package: 32.0,
    jobType: 'Full Time',
    location: 'Bangalore',
    skills: ['Java', 'Object Oriented Design', 'Data Structures', 'AWS'],
    minimumCGPA: 8.5,
    minimumPercentage: 75.0,
    allowedDepartments: ['CSE', 'IT'],
    graduationYear: currentYear,
    maximumBacklogs: 0,
    applicationDeadline: futureDeadline2,
    driveDate: futureDriveDate,
    status: 'ACTIVE',
  });

  const tcsJob = await Job.create({
    companyId: tcsComp._id,
    title: 'Digital & Prime Software Engineer',
    description:
      'Drive enterprise transformation for global Fortune 500 enterprises using full-stack frameworks, cloud tools, and modern DevOps pipelines.',
    package: 9.0,
    jobType: 'Full Time',
    location: 'Chennai / Pune / Bangalore',
    skills: ['JavaScript', 'Java', 'Python', 'SQL', 'Web Development'],
    minimumCGPA: 6.5,
    minimumPercentage: 60.0,
    allowedDepartments: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'],
    graduationYear: currentYear,
    maximumBacklogs: 1,
    applicationDeadline: futureDeadline1,
    driveDate: futureDriveDate,
    status: 'ACTIVE',
  });

  console.log('Seeding Applications...');
  const app1 = await Application.create({
    studentId: student1._id,
    jobId: googleJob._id,
    status: 'INTERVIEW',
    resume: student1.resume,
    testScore: 94,
    interviewStatus: 'SCHEDULED',
    finalResult: 'PENDING',
    statusHistory: [
      { status: 'APPLIED', remarks: 'Application submitted', changedAt: new Date(Date.now() - 5 * 86400000) },
      { status: 'SHORTLISTED', remarks: 'Shortlisted by Google recruiter', changedAt: new Date(Date.now() - 3 * 86400000) },
      { status: 'TEST', remarks: 'Online assessment completed. Score: 94/100', changedAt: new Date(Date.now() - 2 * 86400000) },
      { status: 'INTERVIEW', remarks: 'Technical Interview 1 scheduled', changedAt: new Date(Date.now() - 1 * 86400000) },
    ],
  });

  const app2 = await Application.create({
    studentId: student3._id,
    jobId: msftJob._id,
    status: 'SELECTED',
    resume: student3.resume,
    testScore: 98,
    interviewStatus: 'PASSED',
    finalResult: 'SELECTED',
    statusHistory: [
      { status: 'APPLIED', remarks: 'Application submitted', changedAt: new Date(Date.now() - 10 * 86400000) },
      { status: 'SHORTLISTED', remarks: 'Profile reviewed', changedAt: new Date(Date.now() - 8 * 86400000) },
      { status: 'TEST', remarks: 'Assessment passed', changedAt: new Date(Date.now() - 6 * 86400000) },
      { status: 'INTERVIEW', remarks: 'Technical and HR rounds cleared', changedAt: new Date(Date.now() - 3 * 86400000) },
      { status: 'SELECTED', remarks: 'Offer Letter Released (24 LPA)', changedAt: new Date(Date.now() - 1 * 86400000) },
    ],
  });

  const app3 = await Application.create({
    studentId: student2._id,
    jobId: tcsJob._id,
    status: 'SHORTLISTED',
    resume: student2.resume,
    testScore: 82,
    interviewStatus: 'NOT_SCHEDULED',
    finalResult: 'PENDING',
    statusHistory: [
      { status: 'APPLIED', remarks: 'Applied for TCS Digital', changedAt: new Date(Date.now() - 4 * 86400000) },
      { status: 'SHORTLISTED', remarks: 'Criteria validated with 1 backlog allowed', changedAt: new Date(Date.now() - 1 * 86400000) },
    ],
  });

  const app4 = await Application.create({
    studentId: student4._id,
    jobId: googleJob._id,
    status: 'APPLIED',
    resume: student4.resume,
    testScore: null,
    interviewStatus: 'NOT_SCHEDULED',
    finalResult: 'PENDING',
    statusHistory: [
      { status: 'APPLIED', remarks: 'Applied for SDE role', changedAt: new Date(Date.now() - 1 * 86400000) },
    ],
  });

  console.log('Seeding Interviews...');
  const interviewDate = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000);

  await Interview.create({
    applicationId: app1._id,
    round: 'Technical',
    interviewType: 'Online',
    date: interviewDate,
    time: '11:00 AM IST',
    interviewer: 'Sundar Vance & Senior Principal Engineer',
    meetingLink: 'https://meet.google.com/xyz-tech-drive',
    location: 'Google Meet',
    score: null,
    feedback: 'Focus on System Design and Dynamic Programming problems',
    status: 'SCHEDULED',
  });

  await Interview.create({
    applicationId: app2._id,
    round: 'HR',
    interviewType: 'Online',
    date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
    time: '03:00 PM IST',
    interviewer: 'Satya Nadir & HR Director',
    meetingLink: 'https://teams.microsoft.com/l/meetup-join/msft-round',
    location: 'Microsoft Teams',
    score: 95,
    feedback: 'Outstanding cultural fit and clarity in leadership principles.',
    status: 'COMPLETED',
  });

  console.log('Seeding Notifications...');
  await Notification.create({
    userId: student1User._id,
    title: '🗓️ Google Interview Scheduled: Technical Round',
    message: 'Your Google Technical Interview is scheduled for ' + interviewDate.toLocaleDateString() + ' at 11:00 AM IST.',
    type: 'INTERVIEW',
    link: '/student/interviews',
    isRead: false,
  });

  await Notification.create({
    userId: student1User._id,
    title: '🎉 Application Shortlisted',
    message: 'You have been shortlisted for Google Software Development Engineer drive.',
    type: 'APPLICATION',
    link: '/student/applications',
    isRead: true,
  });

  await Notification.create({
    userId: student3User._id,
    title: '🎉 Congratulations! You are Selected at Microsoft',
    message: 'Offer released: Cloud & Systems Engineer (24 LPA). Check placement cell for formalities.',
    type: 'RESULT',
    link: '/student/applications',
    isRead: false,
  });

  console.log('Seeding finished successfully.');
};

if (require.main === module) {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_management';
  mongoose
    .connect(uri)
    .then(() => {
      runSeed().then(() => process.exit(0));
    })
    .catch((err) => {
      console.error('Seed standalone connect error:', err.message);
      process.exit(1);
    });
}

module.exports = { runSeed };
