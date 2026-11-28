const express = require("express");
const router = express.Router();
const {
  getExams,
  createExam,
  updateExam,
  deleteExam,
} = require("../controllers/examController");

// Uses Farida Sherif's login middleware once pushed; avoids crashing server until then
let auth;
try {
  auth = require("../middleware/auth");
} catch (err) {
  auth = (req, res, next) => next();
}

router.use(auth);

router.get("/", getExams);
router.post("/", createExam);
router.put("/:id", updateExam);
router.delete("/:id", deleteExam);

module.exports = router;