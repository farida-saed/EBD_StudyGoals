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

import "./App.css";
import "./Auth.css";

function ExamPlannerPage() {
  const navigate = useNavigate();

  return (
    <ExamPlanner
      onBack={() => navigate("/dashboard")}
    />
  );
}

function StudySchedulePage() {
  const navigate = useNavigate();

  return (
    <StudySchedule
      onBack={() => navigate("/dashboard")}
    />
  );
}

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

        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/exam-planner"
          element={
            <ProtectedRoute>
              <ExamPlannerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/study-schedule"
          element={
            <ProtectedRoute>
              <StudySchedulePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assignments"
          element={
            <ProtectedRoute>
              <AssignmentTrackerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;