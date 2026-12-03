const StudySession = require("../models/StudySession");

// GET: View all study sessions belonging to the logged-in user
const getStudySessions = async (req, res) => {
  try {
    const sessions = await StudySession.find({
      user: req.user.id,
    }).sort({ date: 1, startTime: 1 });

    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch study sessions" });
  }
};

// POST: Create a new study session
const createStudySession = async (req, res) => {
  try {
    const { subject, date, startTime, endTime, notes } = req.body;

    if (!subject || !date || !startTime || !endTime) {
      return res.status(400).json({
        message: "Subject, date, start time, and end time are required",
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be after start time",
      });
    }

    const session = await StudySession.create({
      user: req.user.id,
      subject,
      date,
      startTime,
      endTime,
      notes: notes || "",
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: "Failed to create study session" });
  }
};

// PUT: Update an existing study session
const updateStudySession = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found",
      });
    }

    const allowedFields = [
      "subject",
      "date",
      "startTime",
      "endTime",
      "notes",
      "completed",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        session[field] = req.body[field];
      }
    });

    if (session.startTime >= session.endTime) {
      return res.status(400).json({
        message: "End time must be after start time",
      });
    }

    await session.save();

    res.status(200).json(session);
  } catch (error) {
    res.status(500).json({ message: "Failed to update study session" });
  }
};

// DELETE: Remove a study session
const deleteStudySession = async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found",
      });
    }

    res.status(200).json({
      message: "Study session deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete study session" });
  }
};

module.exports = {
  getStudySessions,
  createStudySession,
  updateStudySession,
  deleteStudySession,
};