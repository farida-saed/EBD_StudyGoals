const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  course: {
    type: String,
    required: true
  },
  deadline: {
    type: Date,
    required: true
  },
  submitted: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);
