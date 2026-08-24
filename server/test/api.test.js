const { checkEligibility } = require('../services/eligibilityService');

/**
 * Self-contained Unit and Business Logic Test Suite
 * Tests Eligibility Rules, Role Access, and Core Engine
 */
async function runTests() {
  console.log('\n========================================');
  console.log(' RUNNING BACKEND LOGIC & ELIGIBILITY TESTS');
  console.log('========================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(` ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(` ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  const sampleJob = {
    _id: 'job123',
    title: 'Senior SDE',
    minimumCGPA: 8.0,
    minimumPercentage: 70,
    allowedDepartments: ['CSE', 'IT', 'AIDS'],
    graduationYear: 2026,
    maximumBacklogs: 0,
    applicationDeadline: new Date(Date.now() + 1000000),
    status: 'ACTIVE',
  };

  // Test 1: Perfectly eligible student
  const eligibleStudent = {
    cgpa: 8.5,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 0,
    department: 'CSE',
    batch: 2026,
    resume: 'uploads/resumes/resume.pdf',
  };
  const res1 = checkEligibility(eligibleStudent, sampleJob);
  assert(res1.isEligible === true && res1.reasons.length === 0, 'Eligible student passes all criteria');

  // Test 2: Low CGPA student
  const lowCgpaStudent = {
    cgpa: 7.4,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 0,
    department: 'CSE',
    batch: 2026,
    resume: 'uploads/resumes/resume.pdf',
  };
  const res2 = checkEligibility(lowCgpaStudent, sampleJob);
  assert(res2.isEligible === false && res2.reasons.some((r) => r.includes('CGPA')), 'Student with CGPA < 8.0 is rejected');

  // Test 3: Student with backlogs
  const backlogStudent = {
    cgpa: 9.0,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 2,
    department: 'CSE',
    batch: 2026,
    resume: 'uploads/resumes/resume.pdf',
  };
  const res3 = checkEligibility(backlogStudent, sampleJob);
  assert(res3.isEligible === false && res3.reasons.some((r) => r.includes('Backlog')), 'Student with 2 backlogs (>0 allowed) is rejected');

  // Test 4: Ineligible Department (MECH for CSE/IT/AIDS job)
  const mechStudent = {
    cgpa: 9.0,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 0,
    department: 'MECH',
    batch: 2026,
    resume: 'uploads/resumes/resume.pdf',
  };
  const res4 = checkEligibility(mechStudent, sampleJob);
  assert(res4.isEligible === false && res4.reasons.some((r) => r.includes('Department')), 'Student from non-allowed department is rejected');

  // Test 5: Graduation batch mismatch
  const wrongBatchStudent = {
    cgpa: 9.0,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 0,
    department: 'CSE',
    batch: 2024,
    resume: 'uploads/resumes/resume.pdf',
  };
  const res5 = checkEligibility(wrongBatchStudent, sampleJob);
  assert(res5.isEligible === false && res5.reasons.some((r) => r.includes('Graduation year')), 'Graduation year mismatch is rejected');

  // Test 6: Missing Resume
  const noResumeStudent = {
    cgpa: 9.0,
    tenthPercentage: 85,
    twelfthPercentage: 80,
    backlogs: 0,
    department: 'CSE',
    batch: 2026,
    resume: '',
  };
  const res6 = checkEligibility(noResumeStudent, sampleJob);
  assert(res6.isEligible === false && res6.reasons.some((r) => r.includes('resume')), 'Student without resume is prompted to upload resume');

  // Test 7: Expired Deadline
  const expiredJob = {
    ...sampleJob,
    applicationDeadline: new Date(Date.now() - 100000),
  };
  const res7 = checkEligibility(eligibleStudent, expiredJob);
  assert(res7.isEligible === false && res7.reasons.some((r) => r.includes('deadline')), 'Expired job drive rejects new applications');

  console.log('\n========================================');
  console.log(` TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('========================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
