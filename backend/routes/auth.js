const express = require("express");
const {
  register,
  login,
  logout,
  forget,
  reset,
  verifyOtp,
} = require("../controllers/authController");
const {
  sessionChecker,
  verifyToken,
} = require("../middleware/sessionMiddleware");

const router = express.Router();

router.get("/session-protected", sessionChecker, (req, res) => {
  res.json({
    message: "Session active",
    user: req.session.user,
  });
});

router.get("/jwt-protected", verifyToken, (req, res) => {
  res.json({
    message: "JWT authorized",
    user: req.user,
  });
});

router.post("/register", register);
router.post("/login", login);
router.post("/forget", forget);
router.post("/verifyotp", verifyOtp);
router.post("/reset", reset);

router.post("/logout", sessionChecker, logout);

module.exports = router;
