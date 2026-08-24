const Company = require('../models/Company');
const Job = require('../models/Job');

// @desc    Get all companies (Public / Students see verified, Admin sees all)
// @route   GET /api/companies
// @access  Public / Private
exports.getCompanies = async (req, res, next) => {
  try {
    const { industry, verified, search } = req.query;
    const query = {};

    if (industry) query.industry = industry;
    if (verified !== undefined) query.verified = verified === 'true';

    let companies = await Company.find(query).populate('recruiterId', 'name email').sort({ createdAt: -1 });

    if (search) {
      const term = search.toLowerCase();
      companies = companies.filter(
        (c) =>
          c.companyName.toLowerCase().includes(term) ||
          c.industry.toLowerCase().includes(term) ||
          c.location.toLowerCase().includes(term)
      );
    }

    res.status(200).json({
      success: true,
      count: companies.length,
      data: companies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current recruiter's company profile
// @route   GET /api/companies/profile/me
// @access  Private (RECRUITER)
exports.getMyCompanyProfile = async (req, res, next) => {
  try {
    let company = await Company.findOne({ recruiterId: req.user.id });
    if (!company) {
      // Auto create empty company profile if missing
      company = await Company.create({
        recruiterId: req.user.id,
        companyName: `${req.user.name}'s Organization`,
        email: req.user.email,
        industry: 'Technology',
        location: 'Remote',
      });
    }

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current recruiter's company profile
// @route   PUT /api/companies/profile/me
// @access  Private (RECRUITER)
exports.updateMyCompanyProfile = async (req, res, next) => {
  try {
    let company = await Company.findOne({ recruiterId: req.user.id });
    if (!company) {
      company = new Company({ recruiterId: req.user.id, ...req.body });
    } else {
      Object.assign(company, req.body);
    }

    await company.save();

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single company by ID
// @route   GET /api/companies/:id
// @access  Public / Private
exports.getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate('recruiterId', 'name email');
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // Also fetch company active jobs
    const jobs = await Job.find({ companyId: company._id, status: 'ACTIVE' });

    res.status(200).json({
      success: true,
      data: {
        ...company.toObject(),
        activeJobs: jobs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new company (Admin or Recruiter)
// @route   POST /api/companies
// @access  Private (ADMIN, RECRUITER)
exports.createCompany = async (req, res, next) => {
  try {
    const recruiterId = req.user.role === 'RECRUITER' ? req.user.id : req.body.recruiterId || req.user.id;
    const company = await Company.create({
      ...req.body,
      recruiterId,
    });

    res.status(201).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company
// @route   PUT /api/companies/:id
// @access  Private (ADMIN, RECRUITER)
exports.updateCompany = async (req, res, next) => {
  try {
    let company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    // If recruiter, check ownership
    if (req.user.role === 'RECRUITER' && company.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this company' });
    }

    company = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle company verification status (Admin)
// @route   PUT /api/companies/:id/verify
// @access  Private (ADMIN)
exports.toggleVerifyCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    company.verified = req.body.verified !== undefined ? req.body.verified : !company.verified;
    await company.save();

    res.status(200).json({
      success: true,
      message: `Company ${company.verified ? 'verified' : 'unverified'} successfully`,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete company
// @route   DELETE /api/companies/:id
// @access  Private (ADMIN)
exports.deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    await Company.findByIdAndDelete(req.params.id);
    await Job.deleteMany({ companyId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Company and associated jobs deleted',
    });
  } catch (error) {
    next(error);
  }
};
