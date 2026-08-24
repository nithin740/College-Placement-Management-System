const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');

// Generate JWT token
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'placement_secret_key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// @desc    Register user (STUDENT or RECRUITER)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, ...extraData } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Role validation (Default: STUDENT, ADMIN only via seed/admin)
    const validRole = ['STUDENT', 'RECRUITER'].includes(role) ? role : 'STUDENT';

    const user = await User.create({
      name,
      email,
      password,
      role: validRole,
    });

    // Auto-create initial profile according to role
    if (validRole === 'STUDENT') {
      await Student.create({
        userId: user._id,
        rollNumber: extraData.rollNumber || `STU${Date.now().toString().slice(-6)}`,
        department: extraData.department || 'CSE',
        batch: extraData.batch || new Date().getFullYear(),
        cgpa: extraData.cgpa || 0,
        tenthPercentage: extraData.tenthPercentage || 0,
        twelfthPercentage: extraData.twelfthPercentage || 0,
        backlogs: extraData.backlogs || 0,
        skills: extraData.skills || [],
        phone: extraData.phone || '',
      });
    } else if (validRole === 'RECRUITER') {
      await Company.create({
        recruiterId: user._id,
        companyName: extraData.companyName || `${name}'s Organization`,
        email: email,
        industry: extraData.industry || 'Technology',
        location: extraData.location || 'Bangalore, India',
        website: extraData.website || '',
        description: extraData.description || '',
        verified: false,
      });
    }

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: 'Your account is deactivated' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / Clear session
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = (await User.findById(userId)) || req.user;

    let profile = null;

    if (user && user.role === 'STUDENT') {
      profile = await Student.findOne({ userId: user._id || user.id });
    } else if (user && user.role === 'RECRUITER') {
      profile = await Company.findOne({ recruiterId: user._id || user.id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save({ validateBeforeSave: false });

    // In a real setup, send email. Here return token for easy demonstration/testing
    res.status(200).json({
      success: true,
      message: 'Password reset link / token generated',
      resetToken, // Provided for easy development reset flow
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};
