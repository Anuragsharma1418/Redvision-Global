const fs = require("fs");
const path = require("path");
const Candidate = require("../models/Candidate");

const checkDuplicateEmail = async (req, res, next) => {
  try {
    const { emailAddress } = req.body;

    if (!emailAddress) {
      if (req.file) {
        fs.unlinkSync(path.join(__dirname, "..", "uploads", req.file.filename));
      }
      return res.status(400).json({ error: "Email is required" });
    }

    const exists = await Candidate.findOne({ emailAddress });

    if (exists) {
      if (req.file) {
        fs.unlinkSync(path.join(__dirname, "..", "uploads", req.file.filename));
      }
      return res.status(409).json({ error: "Email already exists" });
    }

    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = checkDuplicateEmail;
