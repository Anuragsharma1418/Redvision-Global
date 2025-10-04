const express = require("express");
const {
  getAllUsers,
  updateUser,
  deleteUser,
} = require("../controllers/adminController");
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

router.get("/get", getAllUsers);
router.post("/update/:id", updateUser);
router.post("/delete/:id", deleteUser);

module.exports = router;
