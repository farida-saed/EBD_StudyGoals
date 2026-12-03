const Assignment = require("../models/Assignment");

exports.getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ user: req.user.id });
    res.status(200).json(assignments);
  } catch (error) {
    res.status(500).json({ message: "Failed to get assignments" });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    const { title, course, deadline } = req.body;
    const assignment = await Assignment.create({
      user: req.user.id,
      title,
      course,
      deadline
    });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(400).json({ message: "Failed to create assignment" });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const { title, course, deadline, submitted } = req.body;
    const changes = {};
    if (title !== undefined) changes.title = title;
    if (course !== undefined) changes.course = course;
    if (deadline !== undefined) changes.deadline = deadline;
    if (submitted !== undefined) changes.submitted = submitted;

    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      changes,
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json(assignment);
  } catch (error) {
    res.status(400).json({ message: "Failed to update assignment" });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json({ message: "Assignment deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete assignment" });
  }
};
