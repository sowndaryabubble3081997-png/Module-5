const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    // ==============================
    // USER DETAILS
    // ==============================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      required: true,
    },

    // ==============================
    // EMPLOYEE ATTENDANCE / ACTIVITY
    // ==============================

    isOnline: {
      type: Boolean,
      default: false,
    },

    loginTime: {
      type: Date,
      default: null,
    },

    logoutTime: {
      type: Date,
      default: null,
    },

    lastActivity: {
      type: Date,
      default: null,
    },

    totalWorkingMinutes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("UserAccounts", UserSchema);

module.exports = User;