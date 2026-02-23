import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const Navbar = () => {

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="nav-shell">
      <div className="nav-inner">

        {/* Logo */}
        <Link to="/dashboard" className="brand">
          <span className="brand-dot" />
          Creator Junction
        </Link>

        {/* Right Side */}
        <div className="nav-actions">

          {user && (
            <>
              {/* Create Asset Button */}
              <Link to="/create-asset" className="nav-pill">
                + Create Asset
              </Link>
              <Link
  to="/my-assets"
  className="nav-link"
>
  My Assets
</Link>
              <Link to="/inbox" className="nav-link">
                Inbox
              </Link>

              {/* Username */}
              <span className="text-sm text-slate-500">
                {user.name}
              </span>

              {/* Logout */}
              <button onClick={handleLogout} className="nav-ghost">
                Logout
              </button>
            </>
          )}

          {!user && (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link
                to="/signup"
                className="nav-pill"
              >
                Signup
              </Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
};

export default Navbar;