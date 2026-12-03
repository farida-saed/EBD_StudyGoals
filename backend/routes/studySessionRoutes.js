const express = require("express");

const {
  getStudySessions,
  createStudySession,
  updateStudySession,
  deleteStudySession,
} = require("../controllers/studySessionController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Require login for all Study Schedule routes
router.use(protect);

// Get all study sessions
router.get("/", getStudySessions);

// Create a new study session
router.post("/", createStudySession);

// Update a study session
router.put("/:id", updateStudySession);

// Delete a study session
router.delete("/:id", deleteStudySession);

module.exports = router;