const express = require("express");
const AdminRouter = express.Router();
const { createAdminAccount, LoginAdmin } = require("../Controllers/Admin.controller");

// POST route to register/create admin account first
AdminRouter.post("/register", createAdminAccount);

// POST route to login to the account afterward
AdminRouter.post("/login", LoginAdmin);

module.exports = AdminRouter;