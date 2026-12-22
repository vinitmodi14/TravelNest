import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFlash } from "../context/FlashContext";

export default function LoginPage() {
  const { login } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = location.state?.from || "/listings";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!username.trim()) nextErrors.username = "Please enter your username or email.";
    if (!password) nextErrors.password = "Please enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ username: username.trim(), password });
      showFlash("success", "Welcome back to TravelNest!");
      navigate(redirectPath, { replace: true });
    } catch (err) {
      showFlash("error", err.message || "Invalid username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page narrow">
      <div className="form-card">
        <h1>Login</h1>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="username">Username or Email</label>
            <input
              id="username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
            {errors.username && <div className="form-error">{errors.username}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <button type="submit" className="btn-success-brand" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={{ marginTop: "16px", fontSize: "0.9rem", color: "#555", textAlign: "center" }}>
          New to TravelNest?{" "}
          <Link to="/signup" style={{ color: "#fe434d", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
