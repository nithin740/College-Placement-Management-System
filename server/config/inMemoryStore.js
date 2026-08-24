/**
 * Self-Contained In-Memory MongoDB Fallback Store
 * Enables 100% zero-configuration local execution out of the box
 * when a local MongoDB server or Atlas cluster is not running.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

class InMemoryStore {
  constructor() {
    this.collections = {
      users: [],
      students: [],
      companies: [],
      jobs: [],
      applications: [],
      interviews: [],
      notifications: [],
    };
    this.isInitialized = false;
  }

  generateId() {
    return crypto.randomBytes(12).toString('hex');
  }

  initSeed() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    console.log('[In-Memory Store]: Seeding demo placement records into memory...');

    const adminId = this.generateId();
    const googleRecruiterId = this.generateId();
    const msftRecruiterId = this.generateId();
    const student1UserId = this.generateId();
    const student2UserId = this.generateId();
    const student3UserId = this.generateId();

    const currentYear = new Date().getFullYear();

    // 1. Users
    const salt = bcrypt.genSaltSync(10);
    this.collections.users = [
      {
        _id: adminId,
        id: adminId,
        name: 'Dr. Ramesh Sharma (Placement Officer)',
        email: 'admin@college.com',
        password: bcrypt.hashSync('Admin@123', salt),
        role: 'ADMIN',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
      {
        _id: googleRecruiterId,
        id: googleRecruiterId,
        name: 'Sundar Vance (Google Campus Lead)',
        email: 'recruiter.google@tech.com',
        password: bcrypt.hashSync('Recruiter@123', salt),
        role: 'RECRUITER',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
      {
        _id: msftRecruiterId,
        id: msftRecruiterId,
        name: 'Satya Nadir (Microsoft University Relations)',
        email: 'recruiter.msft@tech.com',
        password: bcrypt.hashSync('Recruiter@123', salt),
        role: 'RECRUITER',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
      {
        _id: student1UserId,
        id: student1UserId,
        name: 'Rahul Sharma',
        email: 'rahul.cse@college.com',
        password: bcrypt.hashSync('Student@123', salt),
        role: 'STUDENT',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
      {
        _id: student2UserId,
        id: student2UserId,
        name: 'Priya Patel',
        email: 'priya.ece@college.com',
        password: bcrypt.hashSync('Student@123', salt),
        role: 'STUDENT',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
      {
        _id: student3UserId,
        id: student3UserId,
        name: 'Arjun Verma',
        email: 'arjun.it@college.com',
        password: bcrypt.hashSync('Student@123', salt),
        role: 'STUDENT',
        isActive: true,
        createdAt: new Date(),
        matchPassword: async function (p) {
          return bcrypt.compare(p, this.password);
        },
      },
    ];

    // 2. Companies
    const googleCompId = this.generateId();
    const msftCompId = this.generateId();
    const tcsCompId = this.generateId();

    this.collections.companies = [
      {
        _id: googleCompId,
        recruiterId: googleRecruiterId,
        companyName: 'Google',
        email: 'campus-hiring@google.com',
        website: 'https://careers.google.com',
        industry: 'Information Technology & Cloud',
        location: 'Bangalore / Hyderabad, India',
        description: 'Google LLC is a global technology leader in search, cloud, and AI.',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
        verified: true,
        createdAt: new Date(),
      },
      {
        _id: msftCompId,
        recruiterId: msftRecruiterId,
        companyName: 'Microsoft',
        email: 'university-recruiting@microsoft.com',
        website: 'https://careers.microsoft.com',
        industry: 'Software & Cloud Services',
        location: 'Hyderabad / Noida / Bangalore',
        description: 'Empowering every person and organization on the planet to achieve more.',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg',
        verified: true,
        createdAt: new Date(),
      },
      {
        _id: tcsCompId,
        recruiterId: googleRecruiterId,
        companyName: 'Tata Consultancy Services (TCS)',
        email: 'careers@tcs.com',
        website: 'https://tcs.com',
        industry: 'IT Services & Consulting',
        location: 'Pan India',
        description: 'Global IT and consulting services leader.',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg',
        verified: true,
        createdAt: new Date(),
      },
    ];

    // 3. Students
    const student1Id = this.generateId();
    const student2Id = this.generateId();
    const student3Id = this.generateId();

    this.collections.students = [
      {
        _id: student1Id,
        userId: student1UserId,
        rollNumber: '2023CSE101',
        department: 'CSE',
        batch: currentYear,
        phone: '+91 9876543210',
        cgpa: 9.1,
        tenthPercentage: 92.5,
        twelfthPercentage: 89.0,
        backlogs: 0,
        skills: ['React', 'Node.js', 'MongoDB', 'Python', 'AWS', 'Docker'],
        certifications: [
          {
            title: 'AWS Certified Solutions Architect',
            issuer: 'Amazon Web Services',
            issueDate: new Date(),
          },
        ],
        projects: [
          {
            title: 'AI Code Reviewer',
            description: 'Automated PR reviewer with OpenAI API',
            technologies: ['Node.js', 'React'],
            githubLink: 'https://github.com/example/ai-reviewer',
          },
        ],
        resume: 'uploads/resumes/sample_student_resume.pdf',
        resumeOriginalName: 'Rahul_Sharma_Resume.pdf',
        placementStatus: 'UNPLACED',
        createdAt: new Date(),
      },
      {
        _id: student2Id,
        userId: student2UserId,
        rollNumber: '2023ECE205',
        department: 'ECE',
        batch: currentYear,
        phone: '+91 9876543211',
        cgpa: 7.2,
        tenthPercentage: 78.0,
        twelfthPercentage: 74.5,
        backlogs: 1,
        skills: ['Embedded C', 'IoT', 'VLSI', 'Python'],
        resume: 'uploads/resumes/sample_student_resume.pdf',
        resumeOriginalName: 'Priya_Patel_Resume.pdf',
        placementStatus: 'UNPLACED',
        createdAt: new Date(),
      },
      {
        _id: student3Id,
        userId: student3UserId,
        rollNumber: '2023IT308',
        department: 'IT',
        batch: currentYear,
        phone: '+91 9876543212',
        cgpa: 8.8,
        tenthPercentage: 88.0,
        twelfthPercentage: 86.4,
        backlogs: 0,
        skills: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'React'],
        resume: 'uploads/resumes/sample_student_resume.pdf',
        resumeOriginalName: 'Arjun_Verma_Resume.pdf',
        placementStatus: 'PLACED',
        createdAt: new Date(),
      },
    ];

    // 4. Jobs
    const googleJobId = this.generateId();
    const msftJobId = this.generateId();
    const tcsJobId = this.generateId();

    const futureDate = new Date(Date.now() + 15 * 86400000);
    const driveDate = new Date(Date.now() + 20 * 86400000);

    this.collections.jobs = [
      {
        _id: googleJobId,
        companyId: googleCompId,
        title: 'Software Development Engineer - Campus 2026',
        description: 'Build large-scale distributed systems and collaborate on groundbreaking AI tools.',
        package: 28.5,
        jobType: 'Full Time',
        location: 'Bangalore / Hyderabad',
        skills: ['Data Structures', 'Algorithms', 'C++', 'Java', 'Python'],
        minimumCGPA: 8.0,
        minimumPercentage: 70.0,
        allowedDepartments: ['CSE', 'IT', 'AIDS', 'AIML'],
        graduationYear: currentYear,
        maximumBacklogs: 0,
        applicationDeadline: futureDate,
        driveDate: driveDate,
        status: 'ACTIVE',
        createdAt: new Date(),
      },
      {
        _id: msftJobId,
        companyId: msftCompId,
        title: 'Cloud & Systems Engineer',
        description: 'Join Azure Core engineering building resilient cloud systems.',
        package: 24.0,
        jobType: 'Full Time',
        location: 'Hyderabad / Noida',
        skills: ['C#', 'Go', 'Azure', 'Linux Systems'],
        minimumCGPA: 7.5,
        minimumPercentage: 65.0,
        allowedDepartments: ['CSE', 'IT', 'ECE'],
        graduationYear: currentYear,
        maximumBacklogs: 0,
        applicationDeadline: futureDate,
        driveDate: driveDate,
        status: 'ACTIVE',
        createdAt: new Date(),
      },
      {
        _id: tcsJobId,
        companyId: tcsCompId,
        title: 'Digital & Prime Software Engineer',
        description: 'Drive enterprise digital transformations with modern full-stack tools.',
        package: 9.0,
        jobType: 'Full Time',
        location: 'Chennai / Pune / Bangalore',
        skills: ['JavaScript', 'Java', 'Python', 'SQL'],
        minimumCGPA: 6.5,
        minimumPercentage: 60.0,
        allowedDepartments: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'],
        graduationYear: currentYear,
        maximumBacklogs: 1,
        applicationDeadline: futureDate,
        driveDate: driveDate,
        status: 'ACTIVE',
        createdAt: new Date(),
      },
    ];

    // 5. Applications
    const app1Id = this.generateId();
    const app2Id = this.generateId();
    const app3Id = this.generateId();

    this.collections.applications = [
      {
        _id: app1Id,
        studentId: student1Id,
        jobId: googleJobId,
        status: 'INTERVIEW',
        resume: 'uploads/resumes/sample_student_resume.pdf',
        testScore: 94,
        interviewStatus: 'SCHEDULED',
        finalResult: 'PENDING',
        statusHistory: [
          { status: 'APPLIED', remarks: 'Application submitted', changedAt: new Date(Date.now() - 5 * 86400000) },
          { status: 'SHORTLISTED', remarks: 'Shortlisted by recruiter', changedAt: new Date(Date.now() - 3 * 86400000) },
          { status: 'TEST', remarks: 'Assessment completed (94/100)', changedAt: new Date(Date.now() - 2 * 86400000) },
          { status: 'INTERVIEW', remarks: 'Technical Interview 1 scheduled', changedAt: new Date(Date.now() - 1 * 86400000) },
        ],
        appliedAt: new Date(Date.now() - 5 * 86400000),
        createdAt: new Date(Date.now() - 5 * 86400000),
      },
      {
        _id: app2Id,
        studentId: student3Id,
        jobId: msftJobId,
        status: 'SELECTED',
        resume: 'uploads/resumes/sample_student_resume.pdf',
        testScore: 98,
        interviewStatus: 'PASSED',
        finalResult: 'SELECTED',
        statusHistory: [
          { status: 'APPLIED', remarks: 'Application submitted', changedAt: new Date(Date.now() - 8 * 86400000) },
          { status: 'SHORTLISTED', remarks: 'Shortlisted', changedAt: new Date(Date.now() - 6 * 86400000) },
          { status: 'INTERVIEW', remarks: 'Interviews cleared', changedAt: new Date(Date.now() - 3 * 86400000) },
          { status: 'SELECTED', remarks: 'Offer Letter Extended (24 LPA)', changedAt: new Date(Date.now() - 1 * 86400000) },
        ],
        appliedAt: new Date(Date.now() - 8 * 86400000),
        createdAt: new Date(Date.now() - 8 * 86400000),
      },
      {
        _id: app3Id,
        studentId: student2Id,
        jobId: tcsJobId,
        status: 'SHORTLISTED',
        resume: 'uploads/resumes/sample_student_resume.pdf',
        testScore: 82,
        interviewStatus: 'NOT_SCHEDULED',
        finalResult: 'PENDING',
        statusHistory: [
          { status: 'APPLIED', remarks: 'Applied for TCS Digital', changedAt: new Date(Date.now() - 3 * 86400000) },
          { status: 'SHORTLISTED', remarks: 'Shortlisted (1 backlog allowed)', changedAt: new Date(Date.now() - 1 * 86400000) },
        ],
        appliedAt: new Date(Date.now() - 3 * 86400000),
        createdAt: new Date(Date.now() - 3 * 86400000),
      },
    ];

    // 6. Interviews
    this.collections.interviews = [
      {
        _id: this.generateId(),
        applicationId: app1Id,
        round: 'Technical',
        interviewType: 'Online',
        date: new Date(Date.now() + 2 * 86400000),
        time: '11:00 AM IST',
        interviewer: 'Sundar Vance & Principal Engineer',
        meetingLink: 'https://meet.google.com/xyz-tech-drive',
        location: 'Google Meet',
        score: null,
        feedback: 'Prepare System Design and Dynamic Programming',
        status: 'SCHEDULED',
        createdAt: new Date(),
      },
      {
        _id: this.generateId(),
        applicationId: app2Id,
        round: 'HR',
        interviewType: 'Online',
        date: new Date(Date.now() - 3 * 86400000),
        time: '03:00 PM IST',
        interviewer: 'Satya Nadir & HR Director',
        meetingLink: 'https://teams.microsoft.com/l/meetup-join/msft',
        location: 'Microsoft Teams',
        score: 95,
        feedback: 'Outstanding technical acumen and leadership values.',
        status: 'COMPLETED',
        createdAt: new Date(),
      },
    ];

    // 7. Notifications
    this.collections.notifications = [
      {
        _id: this.generateId(),
        userId: student1UserId,
        title: '🗓️ Google Interview Scheduled: Technical Round',
        message: 'Your Google Technical Interview is scheduled for ' + new Date(Date.now() + 2 * 86400000).toLocaleDateString() + ' at 11:00 AM IST.',
        type: 'INTERVIEW',
        link: '/student/interviews',
        isRead: false,
        createdAt: new Date(),
      },
      {
        _id: this.generateId(),
        userId: student3UserId,
        title: '🎉 Congratulations! You are Selected at Microsoft',
        message: 'Offer released: Cloud & Systems Engineer (24 LPA). Check placement cell for formalities.',
        type: 'RESULT',
        link: '/student/applications',
        isRead: false,
        createdAt: new Date(),
      },
    ];

    console.log('[In-Memory Store]: Initialized successfully with complete seed data.');
  }
}

const store = new InMemoryStore();
module.exports = store;
