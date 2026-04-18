const User = require('../models/User.model');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
   service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  });
  await transporter.sendMail({ from: `"Nexus Platform" <${process.env.EMAIL_USER}>`, to, subject, html });
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role)
      return res.status(400).json({ success: false, message: 'All fields required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Account deactivated' });

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, isEmailVerified: user.isEmailVerified },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// POST /api/auth/send-otp
exports.sendOTP = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.twoFactorOTP = otp;
    user.twoFactorOTPExpire = Date.now() + 10 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    let emailSent = false;
    let emailError = null;

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        await sendEmail({
          to: user.email,
          subject: 'Nexus — Your Verification Code',
          html: `
            <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f172a;color:#f1f5f9;border-radius:12px">
              <div style="text-align:center;margin-bottom:24px">
                <div style="display:inline-block;background:#4f46e5;border-radius:12px;padding:12px 20px;font-size:20px;font-weight:700;color:#fff">⚡ Nexus</div>
              </div>
              <h2 style="font-size:22px;font-weight:600;color:#fff;margin-bottom:8px">Verification Code</h2>
              <p style="color:#94a3b8;margin-bottom:24px">Use the code below to verify your email. It expires in 10 minutes.</p>
              <div style="background:#1e293b;border-radius:10px;padding:24px;text-align:center;margin-bottom:24px">
                <span style="font-size:36px;font-weight:700;letter-spacing:12px;color:#6366f1">${otp}</span>
              </div>
              <p style="color:#64748b;font-size:13px">If you did not request this, ignore this email.</p>
            </div>
          `,
        });
        emailSent = true;
      } catch (e) {
        emailError = e.message;
      }
    }

    const response = { success: true, message: emailSent ? `OTP sent to ${user.email}` : 'OTP generated (email not configured)' };
    // Always include OTP in dev mode or if email failed
    if (!emailSent || process.env.NODE_ENV !== 'production') {
      response.otp_dev = otp;
      if (emailError) response.email_error = emailError;
    }

    res.json(response);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user._id).select('+twoFactorOTP +twoFactorOTPExpire');

    if (!user.twoFactorOTP || user.twoFactorOTP !== otp)
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    if (user.twoFactorOTPExpire < Date.now())
      return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });

    user.twoFactorOTP = undefined;
    user.twoFactorOTPExpire = undefined;
    user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
