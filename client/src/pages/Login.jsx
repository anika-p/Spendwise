// Login.jsx: lets a returning user start a protected SpendWise session.
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

function Login() {
  useEffect(() => {
    document.title = "Sign in | SpendWise";
  }, []);

  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await login(form);
      navigate(location.state?.from || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="card auth-card">
        <p className="eyebrow">WELCOME BACK</p>
        <h1 className="page-title">Sign in to SpendWise</h1>
        <p className="muted-copy">Keep your money picture clear and up to date.</p>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input id="login-email" type="email" autoComplete="email" required value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" autoComplete="current-password" required value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </div>
          <button className="btn btn-primary auth-submit" type="submit" disabled={saving || loading}>
            {saving ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">New to SpendWise? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  );
}

export default Login;
