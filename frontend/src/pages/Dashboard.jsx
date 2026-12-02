import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Home from "./Home";
import "../Auth.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:3000/api/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        if (response.status === 401 || response.status === 404) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to retrieve profile.");
        }

        const data = await response.json();

        setUser(data);

      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();

  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="auth-status">
        <span className="auth-status-symbol">✳</span>
        <h2>Preparing your study space...</h2>
        <p>Just a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-status">
        <h2>Something went wrong.</h2>
        <p>{error}</p>

        <button
          className="auth-button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>

        <button
          className="auth-logout"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Home
      user={user}
      onLogout={handleLogout}
    />
  );
}

export default Dashboard;