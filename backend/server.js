

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");
const authRoutes = require("./routes/authRoutes");
const examRoutes = require("./routes/examRoutes");
const studySessionRoutes = require("./routes/studySessionRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const studyNoteRoutes = require("./routes/studyNoteRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Authentication routes - Farida Sherif
app.use("/api/auth", authRoutes);

// Exam Planner routes - Judi
app.use("/api/exams", examRoutes);

// Study Schedule routes - Hala
app.use("/api/study-sessions", studySessionRoutes);

// Assignment Tracker routes - Salma
app.use("/api/assignments", assignmentRoutes);

// Study Notes routes - Farah
app.use("/api/study-notes", studyNoteRoutes);

// Task Management routes - Farida Abougabal
app.use("/api/tasks", taskRoutes);
// Connect to MongoDB and start the server
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});