const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getUserProjects,
  getProjectPool,
  selfAssignProject,
  startProject,
  updateProjectStatus,
  getUserProjectStats,
} = require("../Controllers/Project.controller");

const projectUpload = require("../Middleware/projectupload");

// Create project
router.post(
  "/create-project",
  projectUpload.fields([
    {
      name: "cardImage",
      maxCount: 1,
    },
    {
      name: "images",
      maxCount: 10,
    },
  ]),
  createProject
);

// Get ALL projects
router.get("/get-all-projects", getAllProjects);

// IMPORTANT: pool must come BEFORE /user/:userId
router.get("/pool", getProjectPool);

// Get projects assigned to a particular user
router.get("/user/:userId", getUserProjects);

// User self-assigns a project from pool
router.put("/self-assign/:projectId", selfAssignProject);

// Start project
router.put("/start/:projectId", startProject);

// Update project status
router.put("/update-status/:projectId", updateProjectStatus);

// User project statistics
router.get("/stats/:userId", getUserProjectStats);

module.exports = router;