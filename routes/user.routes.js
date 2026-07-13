const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  signup,
  login,
  verifyOTP,
  updateUser,
  deleteUser,
  getUser,
  sendSecretMessage,
  readSecretMessage
} = require("../controllers/user.controller");

router.post("/signup", signup);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);
router.patch("/", auth, updateUser);
router.delete("/", auth, deleteUser);
router.get("/", auth, getUser);
router.post("/send-secret", sendSecretMessage);
router.post("/read-secret", auth, readSecretMessage);

module.exports = router;