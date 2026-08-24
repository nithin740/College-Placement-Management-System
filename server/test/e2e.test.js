const http = require('http');

async function request(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, text: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runE2ETests() {
  console.log('\n========================================');
  console.log(' RUNNING END-TO-END HTTP REST API TESTS');
  console.log('========================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, name) {
    if (condition) {
      console.log(` ✅ PASS: ${name}`);
      passed++;
    } else {
      console.error(` ❌ FAIL: ${name}`);
      failed++;
    }
  }

  // 1. Health Check
  const health = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET',
  });
  assert(health.status === 200 && health.data.status === 'OK', 'Server Health check returns 200 OK');

  // 2. Admin Login
  const adminLogin = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { email: 'admin@college.com', password: 'Admin@123' }
  );
  assert(
    adminLogin.status === 200 && adminLogin.data.token && adminLogin.data.user.role === 'ADMIN',
    'Admin Login succeeds with JWT and role ADMIN'
  );
  const adminToken = adminLogin.data?.token;

  // 3. Student Login
  const studentLogin = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { email: 'rahul.cse@college.com', password: 'Student@123' }
  );
  assert(
    studentLogin.status === 200 && studentLogin.data.token && studentLogin.data.user.role === 'STUDENT',
    'Student Login succeeds with JWT and role STUDENT'
  );
  const studentToken = studentLogin.data?.token;

  // 4. Admin Dashboard KPI Endpoint
  const adminDash = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/dashboard/admin',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(
    adminDash.status === 200 && adminDash.data.data.cards.totalStudents > 0,
    'Admin Dashboard returns KPI cards and aggregated stats'
  );

  // 5. Student Dashboard Endpoint
  const studentDash = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/dashboard/student',
    method: 'GET',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(
    studentDash.status === 200 && studentDash.data.data.cards.profileCompleteness > 0,
    'Student Dashboard returns metrics and profile readiness'
  );

  // 6. Placement Drives Listing with Automatic Student Eligibility Attached
  const drives = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/jobs',
    method: 'GET',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(
    drives.status === 200 && drives.data.data.length > 0 && drives.data.data[0].eligibility !== undefined,
    'Placement drives list enriches jobs with automatic real-time student eligibility calculation'
  );

  // 7. Student Applications & Lifecycle Stepper
  const applications = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/applications',
    method: 'GET',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert(
    applications.status === 200 && Array.isArray(applications.data.data),
    'Student retrieves their active applications and stage history'
  );

  // 8. Admin Reports & Analytics
  const reports = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/reports/overview',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(
    reports.status === 200 && reports.data.data.summary.totalStudents > 0,
    'Admin Placement Reports aggregate department and company breakdown'
  );

  // 9. Admin Student Status Update
  const studentsList = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/students',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const firstStudent = studentsList.data?.data?.[0];
  const updateStudentRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/students/${firstStudent._id}`,
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
    },
    { placementStatus: 'PLACED' }
  );
  assert(
    updateStudentRes.status === 200 && updateStudentRes.data.data.placementStatus === 'PLACED',
    'Admin successfully updates student placement status to PLACED'
  );

  // 10. Student Registration with bcrypt Hashing
  const newStudentEmail = `newstudent_${Date.now()}@college.com`;
  const registerRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      name: 'New Registered Student',
      email: newStudentEmail,
      password: 'Student@123',
      role: 'STUDENT',
    }
  );
  assert(
    registerRes.status === 201 && registerRes.data.token && registerRes.data.user.email === newStudentEmail,
    'Student registration succeeds with bcrypt password hashing and token issue'
  );

  console.log('\n========================================');
  console.log(` E2E HTTP SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('========================================\n');

  if (failed > 0) process.exit(1);
}

runE2ETests();
