const express = require("express");
const router = express.Router();

const {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment
} = require("../controllers/assignmentController");

router.use((req, res, next) => {
  let auth;
  try {
    auth = require("../middleware/auth");
  } catch (error) {
    return res.status(503).json({
      message: "Authentication is not configured yet"
    });
  }
  return auth(req, res, next);
});

router.get("/", getAssignments);
router.post("/", createAssignment);
router.put("/:id", updateAssignment);
router.delete("/:id", deleteAssignment);

module.exports = router;
