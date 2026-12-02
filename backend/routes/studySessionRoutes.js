const express = require("express");

const {
  getStudySessions,
  createStudySession,
  updateStudySession,
  deleteStudySession,
} = require("../controllers/studySessionController");

const router = express.Router();

// Authentication is required for all Study Schedule routes.
// The team's authentication middleware will be connected here.
router.use((req, res, next) => {
  let authenticate;

  try {
    authenticate = require("../middleware/auth");
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") {
      return next(error);
    }

    return res.status(503).json({
      message: "Authentication middleware is not configured yet",
    });
  }

  if (typeof authenticate !== "function") {
    return res.status(503).json({
      message: "Authentication middleware is not configured correctly",
    });
  }

  return authenticate(req, res, next);
});

// GET /api/study-sessions
router.get("/", getStudySessions);

// POST /api/study-sessions
router.post("/", createStudySession);

// PUT /api/study-sessions/:id
router.put("/:id", updateStudySession);

// DELETE /api/study-sessions/:id
router.delete("/:id", deleteStudySession);

module.exports = router;