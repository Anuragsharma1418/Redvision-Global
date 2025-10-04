const Token = require("../models/Token");
const jwt = require("jsonwebtoken");

function sessionChecker(req, res, next) {
  if (req.session && req.session.user) {
    next();
  } else {
    return res.status(401).json({ message: "Session expired or unauthorized" });
  }
}

async function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader)
    return res.status(403).json({ message: "No token provided" });

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;
  if (!token) return res.status(403).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_super_secret_jwt_key"
    );
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      try {
        await Token.findOneAndDelete({ token });
      } catch (dbErr) {
        console.error("Failed to delete expired token from DB:", dbErr);
      }
      return res.status(401).json({ message: "Token expired" });
    } else {
      return res.status(401).json({ message: "Invalid token" });
    }
  }
}

module.exports = {
  sessionChecker,
  verifyToken,
};
