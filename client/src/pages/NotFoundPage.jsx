import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="center-state">
      <h1 style={{ fontSize: "2.25rem", marginBottom: "10px", color: "#222" }}>404 — Page Not Found</h1>
      <p style={{ marginBottom: "20px" }}>The page you are looking for does not exist.</p>
      <Link to="/listings" className="btn-primary-brand" style={{ textDecoration: "none", display: "inline-block" }}>
        Back to Explore
      </Link>
    </div>
  );
}
