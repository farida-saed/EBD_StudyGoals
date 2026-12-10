import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import ExamPlanner from "./components/ExamPlanner";
import StudySchedule from "./components/StudySchedule";
import AssignmentTracker from "./components/AssignmentTracker";
import StudyNotes from "./components/StudyNotes";
import TaskManager from "./components/TaskManager";

import "./App.css";
import "./Auth.css";

// Exam Planner - Judi
function ExamPlannerPage() {
  const navigate = useNavigate();

  return (
    <ExamPlanner
      onBack={() => navigate("/dashboard")}
    />
  );
}

// Study Schedule - Hala
function StudySchedulePage() {
  const navigate = useNavigate();

  return (
    <StudySchedule
      onBack={() => navigate("/dashboard")}
    />
  );
}

// Assignment Tracker - Salma
function AssignmentTrackerPage() {
  const navigate = useNavigate();

  return (
    <AssignmentTracker
      onBack={() => navigate("/dashboard")}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Homepage */}
        <Route path="/" element={<Home />} />

        {/* Registration */}
        <Route path="/register" element={<Register />} />

        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Exam Planner - Judi */}
        <Route
          path="/exam-planner"
          element={
            <ProtectedRoute>
              <ExamPlannerPage />
            </ProtectedRoute>
          }
        />

        {/* Study Schedule - Hala */}
        <Route
          path="/study-schedule"
          element={
            <ProtectedRoute>
              <StudySchedulePage />
            </ProtectedRoute>
          }
        />

        {/* Assignment Tracker - Salma */}
        <Route
          path="/assignments"
          element={
            <ProtectedRoute>
              <AssignmentTrackerPage />
            </ProtectedRoute>
          }
        />

        {/* Study Notes - Farah */}
        <Route
          path="/study-notes"
          element={
            <ProtectedRoute>
              <StudyNotes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <TaskManager />
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown pages */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
