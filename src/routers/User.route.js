const express = require("express");

const {
  createUser,
  LoginUser,
  LogoutUser,
  getProfile,
  getAllProfiles,
  updatePasswordById,
  updateLastActive,
} = require("../Controllers/User.controller");

const userAuth = require("../Middleware/auth");

const Userrouter = express.Router();

// =====================================================
// CREATE USER
// =====================================================

Userrouter.post(
  "/create-Account",
  createUser
);

// =====================================================
// USER LOGIN
// =====================================================

Userrouter.post(
  "/Log-in",
  LoginUser
);

// =====================================================
// USER LOGOUT
// =====================================================

Userrouter.post(
  "/logout",
  userAuth,
  LogoutUser
);

// =====================================================
// GET LOGGED-IN USER PROFILE
// =====================================================

Userrouter.get(
  "/get-profile",
  userAuth,
  getProfile
);

// =====================================================
// GET ALL USERS
// =====================================================

Userrouter.get(
  "/get-All-Profiles",
  getAllProfiles
);

// =====================================================
// UPDATE PASSWORD
// =====================================================

Userrouter.put(
  "/update-PasswordById/:id",
  updatePasswordById
);

// =====================================================
// UPDATE USER ACTIVITY
// =====================================================

Userrouter.put(
  "/update-last-active",
  userAuth,
  updateLastActive
);

module.exports = Userrouter;