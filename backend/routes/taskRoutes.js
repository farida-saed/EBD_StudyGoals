const express = require("express");
const router = express.Router();

const {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");

// All task routes require the user to be logged in
router.use(protect);

// View all tasks
router.get("/", getTasks);

// Add a task
router.post("/", createTask);

// Edit a task or its completion status
router.put("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);

module.exports = router;