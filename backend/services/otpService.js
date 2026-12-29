const nodemailer = require('nodemailer');

// Generate a secure 6-digit OTP code
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via Email (Nodemailer) with fallback simulator
const sendEmailOTP = async (email, otpCode, purpose = 'Verification') => {
  const isSmtpConfigured =
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS;

  console.log(`\n======================================================`);
  console.log(`[OTP SERVICE] Purpose: ${purpose}`);
  console.log(`[OTP SERVICE] Destination: ${email}`);
  console.log(`[OTP SERVICE] Verification Code: [ ${otpCode} ]`);
  console.log(`[OTP SERVICE] Valid for: 10 minutes`);
  console.log(`======================================================\n`);

  if (!isSmtpConfigured) {
    return {
      success: true,
      mode: 'mock',
      otp: otpCode,
      message: `Simulated OTP sent to ${email}. Check console or use code: ${otpCode}`,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: `"${process.env.APP_NAME || 'WayGoQuest'}" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: email,
      subject: `WayGoQuest - Your ${purpose} Code: ${otpCode}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #0f766e; margin: 0; font-size: 26px; letter-spacing: -0.5px;">WAYGOQUEST</h1>
            <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Your Luxury Travel & Hotel Booking Companion</p>
          </div>
          <p style="color: #334155; font-size: 15px; line-height: 1.6;">Hello,</p>
          <p style="color: #334155; font-size: 15px; line-height: 1.6;">Please use the one-time verification code below to complete your <strong>${purpose}</strong>. This code is valid for 10 minutes.</p>
          <div style="background: #f0fdfa; border: 2px dashed #0d9488; border-radius: 10px; text-align: center; padding: 18px; margin: 24px 0;">
            <span style="font-size: 34px; font-weight: 800; letter-spacing: 6px; color: #0f766e;">${otpCode}</span>
          </div>
          <p style="color: #64748b; font-size: 13px; line-height: 1.5;">If you did not request this verification code, please ignore this email or contact support if you suspect unauthorized activity.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
          <p style="color: #94a3b8; font-size: 11px; text-align: center; margin: 0;">&copy; ${new Date().getFullYear()} WayGoQuest Inc. All rights reserved.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true, mode: 'smtp', message: `OTP sent successfully to ${email}` };
  } catch (err) {
    console.error('[OTP SERVICE] Email delivery failed:', err.message);
    // Fall back to mock mode so dev never gets stuck
    return {
      success: true,
      mode: 'mock_fallback',
      otp: otpCode,
      message: `Email delivery issue. Fallback OTP provided: ${otpCode}`,
    };
  }
};

// Send OTP via SMS (Twilio or Mock)
const sendSmsOTP = async (phone, otpCode) => {
  const isTwilioConfigured =
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER;

  console.log(`\n======================================================`);
  console.log(`[SMS OTP SERVICE] Phone: ${phone}`);
  console.log(`[SMS OTP SERVICE] Verification Code: [ ${otpCode} ]`);
  console.log(`======================================================\n`);

  if (!isTwilioConfigured) {
    return {
      success: true,
      mode: 'mock',
      otp: otpCode,
      message: `Simulated SMS sent to ${phone}. Use code: ${otpCode}`,
    };
  }

  try {
    const twilio = require('twilio');
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    await client.messages.create({
      body: `Your WayGoQuest verification code is: ${otpCode}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    return { success: true, mode: 'twilio', message: `SMS sent to ${phone}` };
  } catch (err) {
    console.error('[SMS OTP SERVICE] Twilio delivery error:', err.message);
    return {
      success: true,
      mode: 'mock_fallback',
      otp: otpCode,
      message: `SMS fallback OTP provided: ${otpCode}`,
    };
  }
};

module.exports = {
  generateOTP,
  sendEmailOTP,
  sendSmsOTP,
};
