const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const CryptoJS = require("crypto-js");
const crypto = require("crypto");
const sendOTPEmail = require("../utils/sendEmail");

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone, age } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.json({ message: "Email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const encryptedPhone = CryptoJS.AES.encrypt(
      phone,
      process.env.PHONE_SECRET || "phoneSecret"
    ).toString();

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" }
    });

    await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: encryptedPhone,
      age,
      otp,
      otpExpires,
      isVerified: false,
      publicKey,
      privateKey
    });

    await sendOTPEmail(email, otp);

    res.json({ message: "User added successfully. OTP sent to email." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.json({ message: "User already verified" });
    }

    if (user.otp !== otp) {
      return res.json({ message: "Invalid OTP" });
    }

    if (user.otpExpires < new Date()) {
      return res.json({ message: "OTP expired" });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: "Account verified successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.json({ message: "Please verify your email first" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || "secretKey",
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, email, age, phone } = req.body;

    if (email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists && exists._id.toString() !== userId) {
        return res.json({ message: "Email already exists" });
      }
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (age !== undefined) updateData.age = age;

    if (phone !== undefined) {
      updateData.phone = CryptoJS.AES.encrypt(
        phone,
        process.env.PHONE_SECRET || "phoneSecret"
      ).toString();
    }

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true
    });

    if (!user) {
      return res.json({ message: "User not found" });
    }

    res.json({ message: "User updated", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.json({ message: "User not found" });
    }

    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select("-password -privateKey");

    if (!user) {
      return res.json({ message: "User not found" });
    }

    const decryptedPhone = CryptoJS.AES.decrypt(
      user.phone,
      process.env.PHONE_SECRET || "phoneSecret"
    ).toString(CryptoJS.enc.Utf8);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: decryptedPhone,
      age: user.age,
      publicKey: user.publicKey,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendSecretMessage = async (req, res) => {
  try {
    const { email, message } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({ message: "User not found" });
    }

    const encryptedMessage = crypto.publicEncrypt(
      user.publicKey,
      Buffer.from(message)
    ).toString("base64");

    res.json({
      message: "Message encrypted and sent",
      encryptedMessage
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.readSecretMessage = async (req, res) => {
  try {
    const userId = req.userId;
    const { encryptedMessage } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.json({ message: "User not found" });
    }

    const decryptedMessage = crypto.privateDecrypt(
      user.privateKey,
      Buffer.from(encryptedMessage, "base64")
    ).toString("utf8");

    res.json({
      message: "Message decrypted successfully",
      decryptedMessage
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};