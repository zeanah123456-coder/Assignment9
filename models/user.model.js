const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 60
    },
    otp: {
      type: String
    },
    otpExpires: {
      type: Date
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    publicKey: {
      type: String
    },
    privateKey: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);