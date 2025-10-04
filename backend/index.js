const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const cors = require("cors");
const fileUpload = require("express-fileupload");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");
const { roleChecker } = require("./middleware/roleChecker");
const { verifyToken } = require("./middleware/sessionMiddleware");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".pdf")) {
        res.setHeader("Content-Type", "application/pdf");
        const fileName = path.basename(filePath);
        res.setHeader("Content-Disposition", `inline; filename="${fileName}"`);
      }
    },
  })
);

app.use(express.json());
app.use(fileUpload());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 2 * 60 * 60 * 1000,
      httpOnly: true,
      secure: false,
    },
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/user", verifyToken, roleChecker(["user"]), userRoutes);
app.use("/api/admin", verifyToken, roleChecker(["admin"]), adminRoutes);

const port = process.env.PORT;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(port || 3000, () =>
      console.log(`Server running on port ${port} `)
    );
  })
  .catch((err) => console.error("MongoDB connection error:", err));
