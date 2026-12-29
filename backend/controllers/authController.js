const User = require('../models/User');
const PendingSignup = require('../models/PendingSignup');
const LoginEvent = require('../models/LoginEvent');
const { generateOTP, sendEmailOTP, sendSmsOTP } = require('../services/otpService');
const generateToken = require('../utils/generateToken');
const bcrypt = require('bcryptjs');

// @desc    Register a new user & create account directly
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 6 characters.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    // Create user directly (password is hashed automatically by pre-save hook)
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : '',
      password: password,
      role: 'user',
      isVerified: true,
      status: 'active',
    });

    const token = generateToken(user._id);

    // Log successful registration event
    await LoginEvent.create({
      user: user._id,
      email: user.email,
      role: user.role,
      status: 'success',
      userAgent: req.headers['user-agent'] || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to WayGoQuest.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('[AuthController] Registration error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration.',
    });
  }
};

// @desc    Verify OTP and activate new user account
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
  try {
    const { email, otpCode } = req.body;

    if (!email || !otpCode) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP code are required.',
      });
    }

    const pending = await PendingSignup.findOne({ email: email.toLowerCase() });
    if (!pending) {
      return res.status(400).json({
        success: false,
        message: 'No pending registration found or verification request has expired.',
      });
    }

    if (new Date() > pending.otpExpiresAt) {
      await PendingSignup.deleteOne({ _id: pending._id });
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new OTP.',
      });
    }

    if (pending.otpCode !== otpCode.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check and try again.',
      });
    }

    // Create active user
    const newUser = new User({
      name: pending.name,
      email: pending.email,
      phone: pending.phone,
      password: pending.password, // already hashed
      isVerified: true,
      role: 'user',
      status: 'active',
    });

    // Save bypassing pre-save hook since already hashed
    await newUser.save({ validateBeforeSave: false });

    // Clean up pending signup
    await PendingSignup.deleteOne({ _id: pending._id });

    // Log successful registration event
    await LoginEvent.create({
      user: newUser._id,
      email: newUser.email,
      role: newUser.role,
      status: 'success',
      userAgent: req.headers['user-agent'] || '',
    });

    const token = generateToken(newUser._id, newUser.role);

    return res.status(201).json({
      success: true,
      message: 'Account verified and created successfully! Welcome to WayGoQuest.',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        avatar: newUser.avatar,
        bio: newUser.bio,
        isVerified: newUser.isVerified,
      },
    });
  } catch (error) {
    console.error('[AuthController] Verify OTP error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error verifying OTP.',
    });
  }
};

// @desc    Resend OTP for pending registration
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const pending = await PendingSignup.findOne({ email: email.toLowerCase() });
    if (!pending) {
      return res.status(404).json({
        success: false,
        message: 'No pending registration found for this email address.',
      });
    }

    const newOtp = generateOTP();
    pending.otpCode = newOtp;
    pending.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await pending.save();

    let deliveryResult;
    if (pending.verificationType === 'sms' && pending.phone) {
      deliveryResult = await sendSmsOTP(pending.phone, newOtp);
    } else {
      deliveryResult = await sendEmailOTP(pending.email, newOtp, 'Verification Code Resend');
    }

    return res.status(200).json({
      success: true,
      message: 'A fresh verification code has been dispatched.',
      devOtp: process.env.NODE_ENV !== 'production' || deliveryResult.mode !== 'smtp' ? newOtp : undefined,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    User Login
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      await LoginEvent.create({
        email: email.toLowerCase(),
        status: 'failed',
        failureReason: 'User not found',
        userAgent: req.headers['user-agent'] || '',
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.',
      });
    }

    if (user.status === 'suspended') {
      await LoginEvent.create({
        user: user._id,
        email: user.email,
        status: 'failed',
        failureReason: 'Account suspended',
        userAgent: req.headers['user-agent'] || '',
      });
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact administrator support.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      await LoginEvent.create({
        user: user._id,
        email: user.email,
        status: 'failed',
        failureReason: 'Incorrect password',
        userAgent: req.headers['user-agent'] || '',
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.',
      });
    }

    // Success login event
    await LoginEvent.create({
      user: user._id,
      email: user.email,
      role: user.role,
      status: 'success',
      userAgent: req.headers['user-agent'] || '',
    });

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        city: user.city,
        country: user.country,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error('[AuthController] Login error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login.',
    });
  }
};

// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No registered account found with this email address.',
      });
    }

    const resetOtp = generateOTP();
    user.resetPasswordToken = resetOtp;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    const deliveryResult = await sendEmailOTP(user.email, resetOtp, 'Password Reset');

    return res.status(200).json({
      success: true,
      message: 'Password reset code has been sent to your email.',
      email: user.email,
      devOtp: process.env.NODE_ENV !== 'production' || deliveryResult.mode !== 'smtp' ? resetOtp : undefined,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset Password with OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { email, otpCode, newPassword } = req.body;

    if (!email || !otpCode || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, reset code, and new password are required.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters in length.',
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordToken: otpCode.trim(),
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset code. Please request a new one.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now log in with your new password.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Current Logged in User
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  forgotPassword,
  resetPassword,
  getMe,
};
