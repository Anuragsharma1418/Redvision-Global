const User = require("../models/User");
const jwt = require("jsonwebtoken");
const joi = require("joi");
const {
  authMiddleware,
  hashed_Password,
  validateFormData,
  isMatchPassword,
} = require("../middleware/authMiddleware");
const Token = require("../models/Token");
const Otp = require("../models/Otp");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");

const register = async (req, res) => {
  try {
    const { name, email, password, confirm_password, role } = req.body;
    console.log("---", name, email, password, confirm_password, role);
    const validationSchema = joi
      .object({
        name: joi.string().min(3).required(),
        email: joi.string().email().required(),
        password: joi.string().min(6).required(),
        confirm_password: joi
          .any()
          .valid(joi.ref("password"))
          .required()
          .messages({ "any.only": "Passwords do not match" }),
        role: joi.string().valid("admin", "user").required(),
      })
      .options({ abortEarly: false });

    const validationResult = await validateFormData(req.body, validationSchema);
    if (!validationResult.status) {
      return res.status(400).json({
        status: false,
        errors: validationResult.errors,
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: false,
        message: "User already exists with this email",
      });
    }

    const hashedPassword = await hashed_Password(password);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });
    await newUser.save();
    return res.status(201).json({
      status: true,
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const validateLoginData = async (data) => {
      const schema = joi
        .object({
          email: joi.string().email().required(),
          password: joi.string().min(6).required(),
        })
        .options({ abortEarly: false });

      try {
        await schema.validateAsync(data);
        return { status: true };
      } catch (error) {
        const errors = error.details.map((err) => err.message);
        return { status: false, errors };
      }
    };

    const validation = await validateLoginData({ email, password });
    if (!validation.status) {
      return res.status(400).json({ status: false, errors: validation.errors });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ status: false, message: "Invalid email or password" });
    }

    const isMatch = await isMatchPassword(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ status: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });

    await Token.create({
      token,
      userId: user._id,
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), 
    });
    console.log("user -----", user);
    req.session.user = {
      id: user._id,
      email: user.email,
      role: user.role,
      lastActivity: Date.now(),
    };

    return res.status(200).json({
      status: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res
      .status(500)
      .json({ status: false, message: "Internal Server Error" });
  }
};

const forget = async (req, res) => {
  try {
    const { email } = req.body;

    const schema = joi.object({
      email: joi.string().email().required(),
    });
    const { error } = schema.validate({ email });
    if (error) {
      return res
        .status(400)
        .json({ status: false, message: error.details[0].message });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ status: false, message: "User not found with this email" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    await Otp.deleteMany({ userId: user._id });

    await Otp.create({
      userId: user._id,
      email,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "anuragsharma5145@gmail.com" || process.env.EMAIL_USER,
        pass: "itis dcym dhzo syko" || process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset OTP",
      text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
    });

    console.log("Generated OTP:", otp);

    return res.status(200).json({
      status: true,
      message: "OTP sent to your email",
    });
  } catch (error) {
    console.error("Forget error:", error);
    return res
      .status(500)
      .json({ status: false, message: "Internal Server Error" });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const record = await Otp.findOne({ email, otp }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ status: false, message: "Invalid OTP" });
    }

    if (record.expiresAt < Date.now()) {
      return res.status(400).json({ status: false, message: "OTP expired" });
    }

    return res.json({ status: true, message: "OTP verified successfully" });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    return res.status(500).json({ status: false, message: "Server Error" });
  }
};

const reset = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    const schema = joi.object({
      email: joi.string().email().required(),
      newPassword: joi.string().min(6).required(),
      confirmPassword: joi
        .any()
        .valid(joi.ref("newPassword"))
        .required()
        .messages({ "any.only": "Passwords do not match" }),
    });

    const { error } = schema.validate({ email, newPassword, confirmPassword });
    if (error) {
      return res
        .status(400)
        .json({ status: false, message: error.details[0].message });
    }

    const record = await Otp.findOne({ email }).sort({ createdAt: -1 });
    if (!record) {
      return res
        .status(400)
        .json({ status: false, message: "No OTP found for this email" });
    }

    if (record.expiresAt < Date.now()) {
      return res.status(400).json({ status: false, message: "OTP expired" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await User.findOneAndUpdate({ email }, { password: hashed });

    await Otp.deleteMany({ email });

    return res.json({ status: true, message: "Password reset successful" });
  } catch (err) {
    console.error("Reset Error:", err);
    return res.status(500).json({ status: false, message: "Server Error" });
  }
};

const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(400).json({ message: "Token not provided" });

    const tokenInDb = await Token.findOne({ token });
    if (!tokenInDb) {
      return res
        .status(401)
        .json({ message: "Token invalid or already deleted" });
    }

    await Token.deleteOne({ token });

    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      return res.json({ message: "Logged out successfully" });
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Logout failed" });
  }
};

module.exports = { register, login, forget, verifyOtp, reset, logout };
