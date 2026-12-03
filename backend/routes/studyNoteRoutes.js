const express = require("express");
const router = express.Router();

const {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} = require("../controllers/studyNoteController");

const protect = require("../middleware/authMiddleware");

// Require login for all Study Notes routes
router.use(protect);

// Get all notes
router.get("/", getNotes);

// Create a note
router.post("/", createNote);

// Update a note
router.put("/:id", updateNote);

// Delete a note
router.delete("/:id", deleteNote);

module.exports = router;