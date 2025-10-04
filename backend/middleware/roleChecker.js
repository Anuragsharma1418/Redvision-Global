const User = require("../models/User");

const roleChecker = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = req.user || req.session?.user;
      console.log("user =--------", user);

      if (!user) return res.status(401).json({ message: "Unauthorized" });

      const dbUser = await User.findById(user.id || user._id);
      if (!dbUser) return res.status(404).json({ message: "User not found" });

      console.log("User Role:================", dbUser.role, allowedRoles);

      if (!allowedRoles.includes(dbUser.role)) {
        return res
          .status(403)
          .json({ message: "Forbidden: Insufficient permissions" });
      }

      req.user = {
        id: dbUser._id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
      };

      next();
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  };
};

module.exports = { roleChecker };
