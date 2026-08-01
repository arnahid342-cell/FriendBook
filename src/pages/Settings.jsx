import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Settings() {
  const { currentUser, userData, logout, updateUserBio, updateUserName, changeUserPassword } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(userData?.name || "");
  const [bio, setBio] = useState(userData?.bio || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [privacy, setPrivacy] = useState("everyone");

  const [savingName, setSavingName] = useState(false);
  const [savingBio, setSavingBio] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function showMessage(msg) {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  }

  async function handleSaveName() {
    if (!name.trim()) return;
    setSavingName(true);
    setError("");
    try {
      await updateUserName(name.trim());
      showMessage("Name updated successfully!");
    } catch (err) {
      setError("Failed to update name: " + err.message);
    } finally {
      setSavingName(false);
    }
  }

  async function handleSaveBio() {
    setSavingBio(true);
    setError("");
    try {
      await updateUserBio(bio);
      showMessage("Bio updated successfully!");
    } catch (err) {
      setError("Failed to update bio: " + err.message);
    } finally {
      setSavingBio(false);
    }
  }

  async function handleChangePassword() {
    setError("");
    if (newPassword !== confirmPassword) {
      return setError("New passwords do not match");
    }
    if (newPassword.length < 6) {
      return setError("Password must be at least 6 characters");
    }
    setSavingPassword(true);
    try {
      await changeUserPassword(newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showMessage("Password changed successfully!");
    } catch (err) {
      setError("Failed to change password: " + err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  return (
    <div className="page settings-page">
      <div className="container">
        <h1>Settings</h1>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="settings-section">
          <h2>👤 Account Settings</h2>

          <div className="setting-item">
            <label>Display Name</label>
            <div className="setting-input-row">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
              <button
                className="btn btn-primary"
                onClick={handleSaveName}
                disabled={savingName || name === userData?.name}
              >
                {savingName ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          <div className="setting-item">
            <label>Bio</label>
            <div className="setting-input-row">
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={2}
              />
              <button
                className="btn btn-primary"
                onClick={handleSaveBio}
                disabled={savingBio || bio === userData?.bio}
              >
                {savingBio ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          <div className="setting-item">
            <label>Email</label>
            <input type="text" value={userData?.email || ""} disabled className="disabled-input" />
          </div>
        </div>

        <div className="settings-section">
          <h2>🔒 Change Password</h2>
          <div className="setting-item">
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
            />
          </div>
          <div className="setting-item">
            <label>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={handleChangePassword}
            disabled={savingPassword || !newPassword || !confirmPassword}
          >
            {savingPassword ? "Changing..." : "Change Password"}
          </button>
        </div>

        <div className="settings-section">
          <h2>🔒 Privacy</h2>
          <div className="setting-item">
            <label>Who can send you friend requests?</label>
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
              className="select-input"
            >
              <option value="everyone">Everyone</option>
              <option value="friends-of-friends">Friends of Friends</option>
            </select>
          </div>
        </div>

        <div className="settings-section">
          <h2>🔔 Notifications</h2>
          <div className="setting-item toggle-item">
            <label>Enable Notifications</label>
            <button
              className={`toggle-switch ${notifications ? "active" : ""}`}
              onClick={() => setNotifications(!notifications)}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h2>🎨 Appearance</h2>
          <div className="setting-item toggle-item">
            <label>Dark Mode</label>
            <button
              className={`toggle-switch ${darkMode ? "active" : ""}`}
              onClick={toggleTheme}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>

        <div className="settings-section danger-zone">
          <button className="btn btn-danger btn-full" onClick={handleLogout}>
            🚪 Log Out
          </button>
        </div>

        <footer className="settings-footer">
          <p>Made by <strong>Al Yeasinur Rahman Nahid</strong></p>
        </footer>
      </div>
    </div>
  );
}
