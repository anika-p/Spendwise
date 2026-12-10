// Profile.jsx: lets a signed-in user update their profile and password.
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";

function Profile() {
  useEffect(() => {
    document.title = "Profile | SpendWise";
  }, []);

  const { user, updateProfile, changePassword } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function saveProfile(event) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");
    try {
      await updateProfile(profile);
      setProfileMessage("Profile updated.");
    } catch (error) {
      setProfileError(error.message);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    try {
      await changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordMessage("Password changed. You are still signed in.");
    } catch (error) {
      setPasswordError(error.message);
    }
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1 className="page-title">Profile & security</h1>
        </div>
      </div>
      <div className="profile-grid">
        <section className="card">
          <h2 className="form-title">Personal details</h2>
          <p className="muted-copy">Signed in as {user.email}</p>
          {profileError && <div className="error-banner" role="alert">{profileError}</div>}
          {profileMessage && <p className="success-message" role="status">{profileMessage}</p>}
          <form className="auth-form" onSubmit={saveProfile}>
            <div className="form-group">
              <label htmlFor="profile-name">Name</label>
              <input id="profile-name" autoComplete="name" minLength="2" maxLength="60" required value={profile.name}
                onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="profile-email">Email</label>
              <input id="profile-email" type="email" autoComplete="email" required value={profile.email}
                onChange={(event) => setProfile({ ...profile, email: event.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Save profile</button>
          </form>
        </section>

        <section className="card">
          <h2 className="form-title">Change password</h2>
          <p className="muted-copy">Use at least 8 characters for your new password.</p>
          {passwordError && <div className="error-banner" role="alert">{passwordError}</div>}
          {passwordMessage && <p className="success-message" role="status">{passwordMessage}</p>}
          <form className="auth-form" onSubmit={savePassword}>
            <div className="form-group">
              <label htmlFor="current-password">Current password</label>
              <input id="current-password" type="password" autoComplete="current-password" required value={passwords.currentPassword}
                onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="new-password">New password</label>
              <input id="new-password" type="password" autoComplete="new-password" minLength="8" maxLength="72" required value={passwords.newPassword}
                onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="confirm-new-password">Confirm new password</label>
              <input id="confirm-new-password" type="password" autoComplete="new-password" required value={passwords.confirmPassword}
                onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Change password</button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Profile;
