import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  const navLinks = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/friends", label: "Friends", icon: "👥" },
    { path: "/messages", label: "Messages", icon: "💬" },
    { path: "/profile", label: "Profile", icon: "👤" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">📘</span>
          <span className="brand-text">FriendBook</span>
        </Link>

        {currentUser && (
          <>
            <div className="nav-links desktop-only">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link ${location.pathname === link.path ? "active" : ""}`}
                >
                  <span className="nav-icon">{link.icon}</span>
                  <span className="nav-label">{link.label}</span>
                </Link>
              ))}
            </div>

            <div className="nav-actions">
              <div className="dropdown">
                <button
                  className="btn-icon"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Menu"
                >
                  ⋮
                </button>
                {menuOpen && (
                  <div className="dropdown-menu">
                    <Link to="/settings" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                      ⚙️ Settings
                    </Link>
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        toggleTheme();
                        setMenuOpen(false);
                      }}
                    >
                      {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
                    </button>
                    <button
                      className="dropdown-item logout-item"
                      onClick={() => {
                        handleLogout();
                        setMenuOpen(false);
                      }}
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {currentUser && (
        <div className="mobile-nav">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`mobile-nav-link ${location.pathname === link.path ? "active" : ""}`}
            >
              <span className="mobile-nav-icon">{link.icon}</span>
              <span className="mobile-nav-label">{link.label}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
