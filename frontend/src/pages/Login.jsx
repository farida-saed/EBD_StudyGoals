import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("token", data.token);

      navigate("/dashboard", { replace: true });

    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-visual">

        <Link to="/" className="auth-brand">
          <span>✳</span> Student Planner
        </Link>

        <div className="auth-visual-content">

          <span className="auth-eyebrow">
            ✦ YOUR STUDY COMPANION
          </span>

          <h1>
            Small steps.
            <br />
            Big progress.
          </h1>

          <p>
            Pick up where you left off, stay organized,
            and get one step closer to your goals.
          </p>

          <div className="auth-decoration">✳</div>

        </div>

        <span className="auth-visual-footer">
          Made for students, by students. ♡
        </span>

      </div>

      <div className="auth-form-side">

        <div className="auth-form-container">

          <Link to="/" className="auth-back">
            ← Back to home
          </Link>

          <span className="auth-eyebrow">
            GOOD TO SEE YOU AGAIN
          </span>

          <h2>Welcome back.</h2>

          <p className="auth-subtitle">
            Your study space is waiting for you.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>

            <div className="auth-field">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in ↗"}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;