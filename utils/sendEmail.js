const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendOTPEmail = async (toEmail, otp) => {
  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: "SARAHA - Verify your account",
    html: `<h2>Your OTP code is: ${otp}</h2><p>This code will expire in 5 minutes.</p>`
  });

  console.log("Preview URL: " + nodemailer.getTestMessageUrl(info));
};

module.exports = sendOTPEmail;