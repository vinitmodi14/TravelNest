import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFlash } from "../context/FlashContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showFlash } = useFlash();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) {
      params.set("search", trimmed);
    }
    setMenuOpen(false);
    navigate(params.toString() ? `/listings?${params.toString()}` : "/listings");
  };

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    showFlash("success", "You are logged out!");
    navigate("/listings");
  };

  return (
    <nav className="tn-navbar">
      <div className="tn-navbar-inner">
        <div className="tn-nav-left">
          <Link className="tn-brand" to="/listings" onClick={() => setMenuOpen(false)}>
            <i className="fa-regular fa-compass"></i>
            <span className="tn-brand-text">TravelNest</span>
          </Link>
          <Link className="tn-nav-link" to="/listings" onClick={() => setMenuOpen(false)}>
            Explore
          </Link>
        </div>

        <button
          className="tn-hamburger"
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`}></i>
        </button>

        <form className={`tn-search-form tn-navbar-collapse ${menuOpen ? "open" : ""}`} onSubmit={handleSearch}>
          <input
            className="tn-search-input"
            type="search"
            placeholder="Search destinations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search"
          />
          <button className="btn-search" type="submit" aria-label="Submit search">
            <i className="fa-solid fa-magnifying-glass"></i>
          </button>
        </form>

        <div className={`tn-nav-right tn-navbar-collapse ${menuOpen ? "open" : ""}`}>
          <Link className="tn-nav-link" to="/listings/new" onClick={() => setMenuOpen(false)}>
            Airbnb Your Home
          </Link>

          {!user ? (
            <>
              <Link className="tn-nav-link" to="/signup" onClick={() => setMenuOpen(false)}>
                <b>Sign Up</b>
              </Link>
              <Link className="tn-nav-link" to="/login" onClick={() => setMenuOpen(false)}>
                <b>Login</b>
              </Link>
            </>
          ) : (
            <>
              <span className="tn-user-pill">
                <i className="fa-regular fa-user"></i>
                {user.username}
              </span>
              <button type="button" className="tn-nav-link" onClick={handleLogout}>
                <b>Logout</b>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
