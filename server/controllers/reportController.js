const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Generate comprehensive placement reports with multi-dimensional aggregations
// @route   GET /api/reports/overview
// @access  Private (ADMIN)
exports.getPlacementReports = async (req, res, next) => {
  try {
    const { batch, department, companyId } = req.query;

    const studentFilter = {};
    if (batch) studentFilter.batch = Number(batch);
    if (department) studentFilter.department = department.toUpperCase();

    // 1. Core Summary Metrics
    const totalStudents = await Student.countDocuments(studentFilter);
    const placedStudents = await Student.countDocuments({ ...studentFilter, placementStatus: 'PLACED' });
    const unplacedStudents = totalStudents - placedStudents;
    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0;

    // 2. Department-wise analysis
    const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'];
    const departmentReports = await Promise.all(
      departments.map(async (dept) => {
        const total = await Student.countDocuments({ ...studentFilter, department: dept });
        const placed = await Student.countDocuments({
          ...studentFilter,
          department: dept,
          placementStatus: 'PLACED',
        });
        return {
          department: dept,
          total,
          placed,
          unplaced: total - placed,
          placementPercentage: total > 0 ? Number(((placed / total) * 100).toFixed(1)) : 0,
        };
      })
    );

    // 3. Company-wise hiring stats
    const companies = await Company.find().select('companyName industry location');
    const companyReports = await Promise.all(
      companies.map(async (comp) => {
        const companyJobs = await Job.find({ companyId: comp._id }).select('_id package');
        const jobIds = companyJobs.map((j) => j._id);
        const applicationsCount = await Application.countDocuments({ jobId: { $in: jobIds } });
        const selectedCount = await Application.countDocuments({
          jobId: { $in: jobIds },
          status: 'SELECTED',
        });

        const packages = companyJobs.map((j) => j.package);
        const maxPkg = packages.length > 0 ? Math.max(...packages) : 0;
        const avgPkg =
          packages.length > 0 ? (packages.reduce((a, b) => a + b, 0) / packages.length).toFixed(2) : 0;

        return {
          companyId: comp._id,
          companyName: comp.companyName,
          industry: comp.industry,
          drivesCount: companyJobs.length,
          totalApplicants: applicationsCount,
          selectedCount,
          maxPackage: maxPkg,
          avgPackage: Number(avgPkg),
        };
      })
    );

    // 4. Salary / Package Tier breakdown (< 5 LPA, 5-10 LPA, 10-20 LPA, > 20 LPA)
    const allJobs = await Job.find().select('package title');
    const tierStats = [
      { tier: '< 5 LPA', count: allJobs.filter((j) => j.package < 5).length },
      { tier: '5 - 10 LPA', count: allJobs.filter((j) => j.package >= 5 && j.package <= 10).length },
      { tier: '10 - 20 LPA', count: allJobs.filter((j) => j.package > 10 && j.package <= 20).length },
      { tier: '> 20 LPA', count: allJobs.filter((j) => j.package > 20).length },
    ];

    // 5. List of placed students details
    const placedStudentsList = await Student.find({ ...studentFilter, placementStatus: 'PLACED' })
      .populate('userId', 'name email')
      .sort({ cgpa: -1 });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalStudents,
          placedStudents,
          unplacedStudents,
          placementRate: Number(placementRate),
        },
        departmentReports: departmentReports.filter((d) => d.total > 0),
        companyReports: companyReports.filter((c) => c.drivesCount > 0 || c.totalApplicants > 0),
        salaryTiers: tierStats,
        placedStudentsList,
      },
    });
  } catch (error) {
    next(error);
  }
};
