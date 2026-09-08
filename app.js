const express = require("express");
const cors = require("cors");
const logger = require("morgan");
const path = require("path");

// Import routers
const UserRouter = require("./src/routers/User.route");
const AdminRouter = require("./src/routers/Admin.route");
const Taskrouter = require("./src/routers/Task.route");
const Projectrouter = require("./src/routers/Project.route");

const app = express();

app.use(cors());

app.use(logger("dev"));
app.use(express.json());

// Serve uploaded project images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Router Middleware
app.use("/api/UserAccounts", UserRouter);
app.use("/api/admin", AdminRouter);
app.use("/api/Task", Taskrouter);
app.use("/api/Project", Projectrouter);

app.listen(8000, () => {
  console.log(
    "Server is running on port 8000. Welcome to the Express app..."
  );
});

module.exports = app;