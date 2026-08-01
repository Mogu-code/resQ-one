import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        Disaster Response Intelligence Platform
      </Link>
      <nav className="navbar-links">
        {user && (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/report/new">Submit Report</Link>
            <Link to="/resources">Resources</Link>
            <span className="navbar-user">
              {user.name} · {user.role}
            </span>
            <button onClick={handleLogout} className="link-button">
              Log out
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
