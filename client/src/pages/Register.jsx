// Register.jsx: creates a personal account and signs the new user in.
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

function Register() {
  useEffect(() => {
    document.title = "Create account | SpendWise";
  }, []);

  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }

    setSaving(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="card auth-card">
        <p className="eyebrow">YOUR PERSONAL MONEY SPACE</p>
        <h1 className="page-title">Create your account</h1>
        <p className="muted-copy">Your transactions stay private to your account.</p>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-name">Name</label>
            <input id="register-name" autoComplete="name" minLength="2" maxLength="60" required value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="register-email">Email</label>
            <input id="register-email" type="email" autoComplete="email" required value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="register-password">Password</label>
            <input id="register-password" type="password" autoComplete="new-password" minLength="8" maxLength="72" required value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <span className="help-text">Use at least 8 characters.</span>
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" required value={form.confirmPassword}
              onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} />
          </div>
          <button className="btn btn-primary auth-submit" type="submit" disabled={saving || loading}>
            {saving ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </section>
  );
}

export default Register;
