const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid token" });
  }
};

const hashed_Password = async (password) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  return hashedPassword;
};

const isMatchPassword = async (new_password, original_password) => {
  console.log("----", new_password, original_password);
  const isMatch = await bcrypt.compare(new_password, original_password);
  return isMatch;
};

const validateFormData = async (data, schema) => {
  try {
    await schema.validateAsync(data, { abortEarly: false });
    return { status: true };
  } catch (error) {
    const errors = error.details.map((err) => err.message);
    return { status: false, errors };
  }
};

const sessionChecker = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const now = Date.now();
  const lastActivity = req.session.user.lastActivity;
  const diff = now - lastActivity;

  if (diff > 2 * 60 * 60 * 1000) {
    return res.status(401).json({
      status: false,
      message: "Session expired. Are you still working?",
      askUser: true,
    });
  }

  req.session.user.lastActivity = now;
  next();
};

module.exports = {
  authMiddleware,
  hashed_Password,
  validateFormData,
  isMatchPassword,
  sessionChecker,
};
