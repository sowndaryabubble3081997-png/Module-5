const Project = require("../Models/Project.Model");
const User = require("../Models/User.Model");

/*
===========================================================
CREATE PROJECT
===========================================================

ADMIN CAN:

A) Select a user
   -> Project is immediately assigned to that user.

B) Don't select a user
   -> Project goes to Project Pool.

===========================================================
*/

const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      dueDate,
      assignedTo,
      assignedBy,
    } = req.body;

    // ---------------------------------------------
    // VALIDATION
    // ---------------------------------------------

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Project title and description are required.",
      });
    }

    // ---------------------------------------------
    // IMAGE DATA
    // ---------------------------------------------

    const cardImage = req.files?.cardImage?.[0]
      ? `/uploads/projects/${req.files.cardImage[0].filename}`
      : "";

    const images = req.files?.images
      ? req.files.images.map(
          (file) => `/uploads/projects/${file.filename}`
        )
      : [];

    // ---------------------------------------------
    // CASE 1:
    // ADMIN SELECTED A USER
    // ---------------------------------------------

    if (assignedTo) {
      const user = await User.findById(assignedTo);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Selected user does not exist.",
        });
      }

      const project = await Project.create({
        title,
        description,

        cardImage,

        images,

        dueDate: dueDate || null,

        assignmentType: "Admin",

        assignedTo: user._id,

        assignedToName: user.name,

        assignedAt: new Date(),

        assignedBy: assignedBy || "Admin",

        status: "Pending",
      });

      return res.status(201).json({
        success: true,
        message: "Project created and assigned to user successfully.",
        project,
      });
    }

    // ---------------------------------------------
    // CASE 2:
    // ADMIN DID NOT SELECT A USER
    //
    // PROJECT GOES TO POOL
    // ---------------------------------------------

    const project = await Project.create({
      title,
      description,

      cardImage,

      images,

      dueDate: dueDate || null,

      assignmentType: "Pool",

      assignedTo: null,

      assignedToName: "",

      assignedAt: null,

      assignedBy: "",

      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message:
        "Project created successfully and added to the project pool.",
      project,
    });
  } catch (error) {
    console.error("CREATE PROJECT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project.",
      error: error.message,
    });
  }
};


/*
===========================================================
GET ALL PROJECTS
===========================================================

ADMIN DASHBOARD

Returns:

- Admin assigned projects
- Self assigned projects
- Pool projects
===========================================================
*/

const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate(
        "assignedTo",
        "name email mobile"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET ALL PROJECTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get projects.",
      error: error.message,
    });
  }
};


/*
===========================================================
GET USER PROJECTS
===========================================================

USER DASHBOARD

Only projects assigned to this user.

This includes:

- Admin assigned
- Self assigned
- Completed
- Pending
- In Progress
===========================================================
*/

const getUserProjects = async (req, res) => {
  try {
    const { userId } = req.params;

    const projects = await Project.find({
      assignedTo: userId,
    })
      .populate(
        "assignedTo",
        "name email mobile"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET USER PROJECTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get user projects.",
      error: error.message,
    });
  }
};


/*
===========================================================
GET PROJECT POOL
===========================================================

Only projects which:

assignedTo = null
AND
assignmentType = Pool
AND
status = Pending

are returned.

===========================================================
*/

const getProjectPool = async (req, res) => {
  try {
    const projects = await Project.find({
      assignedTo: null,

      assignmentType: "Pool",

      status: "Pending",
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET PROJECT POOL ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get project pool.",
      error: error.message,
    });
  }
};


/*
===========================================================
SELF ASSIGN PROJECT
===========================================================

USER CAN SELF-ASSIGN ONLY IF:

1. Project exists
2. Project belongs to Pool
3. Project is not already assigned
4. User exists
5. User has NO Pending project
6. User has NO In Progress project

===========================================================
*/

const selfAssignProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { userId } = req.body;

    // ---------------------------------------------
    // USER VALIDATION
    // ---------------------------------------------

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // ---------------------------------------------
    // PROJECT VALIDATION
    // ---------------------------------------------

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // ---------------------------------------------
    // PROJECT MUST BE IN POOL
    // ---------------------------------------------

    if (project.assignmentType !== "Pool") {
      return res.status(400).json({
        success: false,
        message:
          "This project is not available for self-assignment.",
      });
    }

    // ---------------------------------------------
    // PROJECT MUST NOT ALREADY BE ASSIGNED
    // ---------------------------------------------

    if (project.assignedTo) {
      return res.status(400).json({
        success: false,
        message:
          "This project has already been assigned to another user.",
      });
    }

    // ---------------------------------------------
    // CHECK USER ACTIVE PROJECT
    // ---------------------------------------------

    const activeProject = await Project.findOne({
      assignedTo: userId,

      status: {
        $in: [
          "Pending",
          "In Progress",
        ],
      },
    });

    // ---------------------------------------------
    // USER IS NOT IDLE
    // ---------------------------------------------

    if (activeProject) {
      return res.status(400).json({
        success: false,
        message:
          "You already have an active project. Complete it before self-assigning another project.",
        activeProject,
      });
    }

    // ---------------------------------------------
    // SELF ASSIGN
    // ---------------------------------------------

    project.assignedTo = user._id;

    project.assignedToName = user.name;

    project.assignmentType = "Self";

    project.assignedAt = new Date();

    project.assignedBy = "Self Assignment";

    project.status = "Pending";

    await project.save();

    await project.populate(
      "assignedTo",
      "name email mobile"
    );

    return res.status(200).json({
      success: true,
      message:
        "Project self-assigned successfully.",
      project,
    });
  } catch (error) {
    console.error("SELF ASSIGN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to self-assign project.",
      error: error.message,
    });
  }
};


/*
===========================================================
START PROJECT
===========================================================

Only the assigned user can start the project.

Pending
   ↓
In Progress

===========================================================
*/

const startProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { userId } = req.body;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // ---------------------------------------------
    // CHECK ASSIGNED USER
    // ---------------------------------------------

    if (
      !project.assignedTo ||
      project.assignedTo.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to start this project.",
      });
    }

    // ---------------------------------------------
    // ALREADY COMPLETED
    // ---------------------------------------------

    if (project.status === "Completed") {
      return res.status(400).json({
        success: false,
        message:
          "Completed project cannot be started again.",
      });
    }

    // ---------------------------------------------
    // START
    // ---------------------------------------------

    project.status = "In Progress";

    project.startedAt = new Date();

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project started successfully.",
      project,
    });
  } catch (error) {
    console.error("START PROJECT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start project.",
      error: error.message,
    });
  }
};


/*
===========================================================
COMPLETE / UPDATE PROJECT
===========================================================
*/

const updateProjectStatus = async (req, res) => {
  try {
    const { projectId } = req.params;

    const {
      userId,
      status,
    } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project status.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // ---------------------------------------------
    // USER MUST OWN PROJECT
    // ---------------------------------------------

    if (
      !project.assignedTo ||
      project.assignedTo.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to update this project.",
      });
    }

    project.status = status;

    // ---------------------------------------------
    // COMPLETED
    // ---------------------------------------------

    if (status === "Completed") {
      project.completedAt = new Date();
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message:
        "Project status updated successfully.",
      project,
    });
  } catch (error) {
    console.error(
      "UPDATE PROJECT STATUS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update project status.",
      error: error.message,
    });
  }
};


/*
===========================================================
GET USER PROJECT STATISTICS
===========================================================
*/

const getUserProjectStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const projects = await Project.find({
      assignedTo: userId,
    });

    const total = projects.length;

    const pending = projects.filter(
      (project) =>
        project.status === "Pending"
    ).length;

    const inProgress = projects.filter(
      (project) =>
        project.status === "In Progress"
    ).length;

    const completed = projects.filter(
      (project) =>
        project.status === "Completed"
    ).length;

    return res.status(200).json({
      success: true,

      stats: {
        total,
        pending,
        inProgress,
        completed,
      },
    });
  } catch (error) {
    console.error(
      "GET PROJECT STATS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get project statistics.",
      error: error.message,
    });
  }
};


module.exports = {
  createProject,
  getAllProjects,
  getUserProjects,
  getProjectPool,
  selfAssignProject,
  startProject,
  updateProjectStatus,
  getUserProjectStats,
};