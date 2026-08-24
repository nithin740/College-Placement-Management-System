/**
 * Automated Eligibility Engine
 * Evaluates student profile against placement drive requirements
 * Returns { isEligible: boolean, reasons: string[], criteriaStatus: object }
 */
const checkEligibility = (student, job) => {
  if (!student) {
    return {
      isEligible: false,
      reasons: ['Student profile not found or incomplete.'],
      criteriaStatus: {},
    };
  }

  if (!job) {
    return {
      isEligible: false,
      reasons: ['Job details not found.'],
      criteriaStatus: {},
    };
  }

  const reasons = [];
  const criteriaStatus = {};

  // 1. Check Deadline
  const isPastDeadline = new Date() > new Date(job.applicationDeadline);
  criteriaStatus.deadline = {
    met: !isPastDeadline,
    required: job.applicationDeadline,
    actual: new Date(),
    label: isPastDeadline ? 'Application deadline has passed' : 'Deadline open',
  };
  if (isPastDeadline) {
    reasons.push('Application deadline has passed');
  }

  // 2. Check Drive Status
  const isDriveActive = job.status === 'ACTIVE';
  criteriaStatus.status = {
    met: isDriveActive,
    label: isDriveActive ? 'Drive active' : `Drive is ${job.status}`,
  };
  if (!isDriveActive) {
    reasons.push(`Drive is currently ${job.status}`);
  }

  // 3. Check CGPA
  const cgpaMet = Number(student.cgpa || 0) >= Number(job.minimumCGPA || 0);
  criteriaStatus.cgpa = {
    met: cgpaMet,
    required: job.minimumCGPA,
    actual: student.cgpa,
    label: cgpaMet
      ? `CGPA satisfied (${student.cgpa} >= ${job.minimumCGPA})`
      : `CGPA requirement not satisfied (${student.cgpa || 0} < ${job.minimumCGPA})`,
  };
  if (!cgpaMet) {
    reasons.push(`CGPA requirement not satisfied (${student.cgpa || 0} < ${job.minimumCGPA})`);
  }

  // 4. Check 10th Percentage
  const tenthMet = Number(student.tenthPercentage || 0) >= Number(job.minimumPercentage || 0);
  criteriaStatus.tenthPercentage = {
    met: tenthMet,
    required: job.minimumPercentage,
    actual: student.tenthPercentage,
    label: tenthMet
      ? `10th % satisfied (${student.tenthPercentage}% >= ${job.minimumPercentage}%)`
      : `10th % requirement not satisfied (${student.tenthPercentage || 0}% < ${job.minimumPercentage}%)`,
  };
  if (!tenthMet) {
    reasons.push(`10th % requirement not satisfied (${student.tenthPercentage || 0}% < ${job.minimumPercentage}%)`);
  }

  // 5. Check 12th Percentage
  const twelfthMet = Number(student.twelfthPercentage || 0) >= Number(job.minimumPercentage || 0);
  criteriaStatus.twelfthPercentage = {
    met: twelfthMet,
    required: job.minimumPercentage,
    actual: student.twelfthPercentage,
    label: twelfthMet
      ? `12th % satisfied (${student.twelfthPercentage}% >= ${job.minimumPercentage}%)`
      : `12th % requirement not satisfied (${student.twelfthPercentage || 0}% < ${job.minimumPercentage}%)`,
  };
  if (!twelfthMet) {
    reasons.push(`12th % requirement not satisfied (${student.twelfthPercentage || 0}% < ${job.minimumPercentage}%)`);
  }

  // 6. Check Backlogs
  const backlogsMet = Number(student.backlogs || 0) <= Number(job.maximumBacklogs ?? 0);
  criteriaStatus.backlogs = {
    met: backlogsMet,
    required: job.maximumBacklogs,
    actual: student.backlogs,
    label: backlogsMet
      ? `Backlog requirement satisfied (${student.backlogs} <= ${job.maximumBacklogs})`
      : `Backlog requirement not satisfied (${student.backlogs} backlogs > ${job.maximumBacklogs} allowed)`,
  };
  if (!backlogsMet) {
    reasons.push(`Backlog requirement not satisfied (${student.backlogs} backlogs > ${job.maximumBacklogs} allowed)`);
  }

  // 7. Check Department
  const deptAllowed =
    !job.allowedDepartments ||
    job.allowedDepartments.length === 0 ||
    job.allowedDepartments.includes(student.department);
  criteriaStatus.department = {
    met: deptAllowed,
    required: job.allowedDepartments,
    actual: student.department,
    label: deptAllowed
      ? `Department ${student.department} eligible`
      : `Department ${student.department} not in allowed list (${job.allowedDepartments.join(', ')})`,
  };
  if (!deptAllowed) {
    reasons.push(`Department ${student.department} not in allowed list (${job.allowedDepartments.join(', ')})`);
  }

  // 8. Check Graduation Year / Batch
  const batchMet =
    !job.graduationYear || Number(student.batch) === Number(job.graduationYear);
  criteriaStatus.graduationYear = {
    met: batchMet,
    required: job.graduationYear,
    actual: student.batch,
    label: batchMet
      ? `Graduation year ${student.batch} matches`
      : `Graduation year mismatch (Student: ${student.batch}, Drive: ${job.graduationYear})`,
  };
  if (!batchMet) {
    reasons.push(`Graduation year mismatch (Student: ${student.batch}, Drive: ${job.graduationYear})`);
  }

  // 9. Check Resume Uploaded
  const resumeUploaded = Boolean(student.resume && student.resume.trim() !== '');
  criteriaStatus.resume = {
    met: resumeUploaded,
    label: resumeUploaded ? 'Resume uploaded' : 'Resume not uploaded yet in profile',
  };
  if (!resumeUploaded) {
    reasons.push('Please upload your resume in your profile before applying');
  }

  const isEligible = reasons.length === 0;

  return {
    isEligible,
    reasons,
    criteriaStatus,
  };
};

module.exports = { checkEligibility };
