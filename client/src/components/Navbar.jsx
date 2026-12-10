// Navbar.jsx: shows account navigation on every page.
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Receipt, UserRound, Wallet, Landmark, Repeat2, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import toast from "react-hot-toast";

function Navbar({ theme, onToggleTheme }) {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    toast.success("You have signed out.");
    navigate("/login", { replace: true });
  }

  return (
    <aside className="navbar">
      <div className="navbar-inner">
        <NavLink className="brand" to={user ? "/" : "/login"} aria-label="SpendWise home">
          <Wallet size={26} />
          <span>SpendWise</span>
        </NavLink>

        {!loading && user && (
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end aria-label="Dashboard">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/transactions" aria-label="Transactions">
              <Receipt size={18} />
              <span>Transactions</span>
            </NavLink>
            <NavLink to="/accounts" aria-label="Accounts"><Landmark size={18} /><span>Accounts</span></NavLink>
            <NavLink to="/recurring" aria-label="Recurring transactions"><Repeat2 size={18} /><span>Recurring</span></NavLink>
            <NavLink to="/profile" aria-label="Profile and security">
              <UserRound size={18} />
              <span className="nav-profile-label">Profile</span>
            </NavLink>
            <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-pressed={theme === "dark"} aria-label={`Use ${theme === "dark" ? "light" : "dark"} theme`}>
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              <span>Use {theme === "dark" ? "light" : "dark"} theme</span>
            </button>
            <button className="nav-logout" type="button" onClick={handleLogout} aria-label="Sign out">
              <LogOut size={18} />
              <span>Sign out</span>
            </button>
          </nav>
        )}

        {!loading && !user && <nav className="nav-links public-links" aria-label="Account navigation">
          <NavLink to="/">Home</NavLink><NavLink to="/login">Sign in</NavLink><NavLink to="/register">Create account</NavLink>
          <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-pressed={theme === "dark"} aria-label={`Use ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}<span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
        </nav>}
      </div>
    </aside>
  );
}

export default Navbar;
