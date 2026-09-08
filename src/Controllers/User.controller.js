const User = require("../Models/User.Model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// =====================================================
// JWT SECRET
// =====================================================

const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";

// =====================================================
// CREATE USER
// =====================================================

const createUser = async (req, res) => {
  try {
    const {
      name,
      mobile,
      password,
      role,
    } = req.body;

    // -----------------------------------------------
    // Validation
    // -----------------------------------------------

    if (!name || !mobile || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, mobile number, password, and role are required",
      });
    }

    // -----------------------------------------------
    // Clean values
    // -----------------------------------------------

    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanRole = role.trim();

    // -----------------------------------------------
    // Basic mobile validation
    // -----------------------------------------------

    if (!/^[0-9+\-\s()]{10,15}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid mobile number",
      });
    }

    // -----------------------------------------------
    // Check duplicate username
    // -----------------------------------------------

    const existingUser = await User.findOne({
      name: cleanName,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username already exists",
      });
    }

    // -----------------------------------------------
    // Check duplicate mobile number
    // -----------------------------------------------

    const existingMobile = await User.findOne({
      mobile: cleanMobile,
    });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already exists",
      });
    }

    // -----------------------------------------------
    // Hash password
    // -----------------------------------------------

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // -----------------------------------------------
    // Create user
    // -----------------------------------------------

    const user = await User.create({
      name: cleanName,
      mobile: cleanMobile,
      password: hashedPassword,
      role: cleanRole,

      isOnline: false,
      loginTime: null,
      logoutTime: null,
      lastActivity: null,
      totalWorkingMinutes: 0,
    });

    // -----------------------------------------------
    // Response
    // -----------------------------------------------

    return res.status(201).json({
      success: true,
      message: "User created successfully",

      user: {
        _id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role,

        isOnline: user.isOnline,
        loginTime: user.loginTime,
        logoutTime: user.logoutTime,
        lastActivity: user.lastActivity,
        totalWorkingMinutes:
          user.totalWorkingMinutes,
      },
    });
  } catch (error) {
    console.error("CREATE USER ERROR:", error);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      const duplicateField =
        Object.keys(error.keyPattern || {})[0];

      if (duplicateField === "mobile") {
        return res.status(409).json({
          success: false,
          message: "Mobile number already exists",
        });
      }

      if (duplicateField === "name") {
        return res.status(409).json({
          success: false,
          message: "Username already exists",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating user",
      error: error.message,
    });
  }
};

// =====================================================
// USER LOGIN
// =====================================================

const LoginUser = async (req, res) => {
  try {
    const {
      name,
      password,
    } = req.body;

    // -----------------------------------------------
    // Validation
    // -----------------------------------------------

    if (!name || !password) {
      return res.status(400).json({
        success: false,
        message: "Name and password are required",
      });
    }

    // -----------------------------------------------
    // Find user by username
    // -----------------------------------------------

    const user = await User.findOne({
      name: name.trim(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // -----------------------------------------------
    // Check password
    // -----------------------------------------------

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // =================================================
    // START NEW WORKING SESSION
    // =================================================

    const currentLoginTime = new Date();

    user.isOnline = true;
    user.loginTime = currentLoginTime;
    user.lastActivity = currentLoginTime;

    // IMPORTANT:
    // Do NOT reset totalWorkingMinutes.
    // Previous working hours must remain.

    await user.save();

    // =================================================
    // CREATE JWT
    // =================================================

    const token = jwt.sign(
      {
        id: user._id,
        userId: user._id,
        name: user.name,
        role: user.role,
      },
      JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        _id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role,

        isOnline: user.isOnline,
        loginTime: user.loginTime,
        logoutTime: user.logoutTime,
        lastActivity: user.lastActivity,
        totalWorkingMinutes:
          user.totalWorkingMinutes,
      },
    });
  } catch (error) {
    console.error("LOGIN USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
};

// =====================================================
// USER LOGOUT
// =====================================================

const LogoutUser = async (req, res) => {
  try {
    // -----------------------------------------------
    // Get user ID from JWT
    // -----------------------------------------------

    const userId =
      req.user?.id ||
      req.user?.userId ||
      req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    // -----------------------------------------------
    // Find user
    // -----------------------------------------------

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // -----------------------------------------------
    // Logout time
    // -----------------------------------------------

    const currentLogoutTime = new Date();

    // =================================================
    // CALCULATE CURRENT SESSION
    // =================================================

    if (
      user.isOnline === true &&
      user.loginTime
    ) {
      const loginTime = new Date(
        user.loginTime
      );

      const sessionMilliseconds =
        currentLogoutTime.getTime() -
        loginTime.getTime();

      const sessionMinutes =
        Math.max(
          0,
          sessionMilliseconds
        ) / 60000;

      // Add current session
      user.totalWorkingMinutes =
        (Number(
          user.totalWorkingMinutes
        ) || 0) + sessionMinutes;
    }

    // =================================================
    // MARK USER OFFLINE
    // =================================================

    user.isOnline = false;

    user.logoutTime =
      currentLogoutTime;

    user.lastActivity =
      currentLogoutTime;

    // IMPORTANT
    // Clear loginTime so Admin timer stops.

    user.loginTime = null;

    await user.save();

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      success: true,
      message: "Logout successful",

      user: {
        _id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role,

        isOnline: user.isOnline,
        loginTime: user.loginTime,
        logoutTime: user.logoutTime,
        lastActivity: user.lastActivity,
        totalWorkingMinutes:
          user.totalWorkingMinutes,
      },
    });
  } catch (error) {
    console.error("LOGOUT USER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during logout",
      error: error.message,
    });
  }
};

// =====================================================
// GET LOGGED-IN USER PROFILE
// =====================================================

const getProfile = async (req, res) => {
  try {
    const userId =
      req.user?.id ||
      req.user?.userId ||
      req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await User.findById(
      userId
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
      profile: user,
    });
  } catch (error) {
    console.error(
      "GET PROFILE ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// =====================================================
// GET ALL USERS
// =====================================================

const getAllProfiles = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,

      users: users,
      userList: users,
      getprofile: users,
    });
  } catch (error) {
    console.error(
      "GET ALL USERS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching users",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE PASSWORD
// =====================================================

const updatePasswordById = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      password,
      newPassword,
    } = req.body;

    const finalPassword =
      newPassword || password;

    if (!finalPassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password is required",
      });
    }

    const user =
      await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        finalPassword,
        10
      );

    user.password =
      hashedPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      message:
        "Password updated successfully",
    });
  } catch (error) {
    console.error(
      "UPDATE PASSWORD ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while updating password",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE LAST ACTIVITY
// =====================================================

const updateLastActive = async (
  req,
  res
) => {
  try {
    const userId =
      req.user?.id ||
      req.user?.userId ||
      req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });
    }

    const user =
      await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isOnline === true) {
      user.lastActivity =
        new Date();

      await user.save();
    }

    return res.status(200).json({
      success: true,
      message:
        "Activity updated",

      lastActivity:
        user.lastActivity,
    });
  } catch (error) {
    console.error(
      "UPDATE ACTIVE ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createUser,
  LoginUser,
  LogoutUser,
  getProfile,
  getAllProfiles,
  updatePasswordById,
  updateLastActive,
};