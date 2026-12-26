
import { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Palette,
  GraduationCap,
  Bell,
  Database,
  Info,
  Sun,
  Moon,
  Check,
  Trash2,
  RotateCcw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "./Settings.css";

const DEFAULT_SETTINGS = {
  theme: "light",
  attendanceThreshold: 75,
  notifications: true,
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem("examiqSettings");
    return saved
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function SettingsPage() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      settings.theme
    );

    localStorage.setItem(
      "examiqSettings",
      JSON.stringify(settings)
    );
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("Settings updated successfully.");
  };

  const clearData = (key, label) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${label}? This action cannot be undone.`
    );

    if (!confirmed) return;

    localStorage.removeItem(key);
    setMessage(`${label} cleared successfully.`);
  };

  const resetSettings = () => {
    const confirmed = window.confirm(
      "Reset all settings to their default values?"
    );

    if (!confirmed) return;

    setSettings(DEFAULT_SETTINGS);
    setMessage("Settings restored to defaults.");
  };

  return (
    <div className="settings-layout">
      <Sidebar />

      <main className="settings-main">
        <header className="settings-header">
          <div>
            <span className="settings-eyebrow">
              PREFERENCES
            </span>
            <h1>Settings</h1>
            <p>
              Customize your ExamIQ experience and manage
              your academic preferences.
            </p>
          </div>

          <div className="settings-header-icon">
            <SettingsIcon size={27} />
          </div>
        </header>

        {message && (
          <div className="settings-message">
            <Check size={17} />
            {message}
          </div>
        )}

        {/* APPEARANCE */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Palette size={21} />
            </div>
            <div>
              <h2>Appearance</h2>
              <p>Customize how ExamIQ looks.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <strong>Interface theme</strong>
              <p>Choose your preferred appearance.</p>
            </div>

            <div className="theme-options">
              <button
                className={
                  settings.theme === "light" ? "selected" : ""
                }
                onClick={() => updateSetting("theme", "light")}
              >
                <Sun size={17} />
                Light
              </button>

              <button
                className={
                  settings.theme === "dark" ? "selected" : ""
                }
                onClick={() => updateSetting("theme", "dark")}
              >
                <Moon size={17} />
                Dark
              </button>
            </div>
          </div>
        </section>

        {/* ACADEMIC SETTINGS */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <GraduationCap size={21} />
            </div>
            <div>
              <h2>Academic Settings</h2>
              <p>Configure your academic preferences.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <strong>Attendance threshold</strong>
              <p>
                Your preferred minimum attendance percentage.
              </p>
            </div>

            <div className="threshold-control">
              <input
                type="number"
                min="0"
                max="100"
                value={settings.attendanceThreshold}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  if (
                    event.target.value !== "" &&
                    value >= 0 &&
                    value <= 100
                  ) {
                    updateSetting(
                      "attendanceThreshold",
                      value
                    );
                  }
                }}
              />
              <span>%</span>
            </div>
          </div>

          <p className="settings-note">
            This is a personal preference. It does not
            automatically change your institution's official
            attendance policy or existing prediction calculations.
          </p>
        </section>

        {/* NOTIFICATIONS */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Bell size={21} />
            </div>
            <div>
              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <strong>Academic reminders</strong>
              <p>
                Enable or disable notification preferences.
              </p>
            </div>

            <button
              className={`settings-toggle ${
                settings.notifications ? "enabled" : ""
              }`}
              onClick={() =>
                updateSetting(
                  "notifications",
                  !settings.notifications
                )
              }
              aria-label="Toggle academic reminders"
              aria-pressed={settings.notifications}
            >
              <span />
            </button>
          </div>

          <p className="settings-note">
            This currently saves your preference only.
            Automatic reminders are not implemented yet.
          </p>
        </section>

        {/* DATA MANAGEMENT */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Database size={21} />
            </div>
            <div>
              <h2>Data Management</h2>
              <p>Manage your locally stored ExamIQ data.</p>
            </div>
          </div>

          <div className="settings-data-row">
            <div>
              <strong>Latest prediction</strong>
              <p>Delete your most recent prediction.</p>
            </div>

            <button
              className="settings-danger-button"
              onClick={() =>
                clearData(
                  "examiqPredictionData",
                  "latest prediction"
                )
              }
            >
              <Trash2 size={16} />
              Clear
            </button>
          </div>

          <div className="settings-data-row">
            <div>
              <strong>Prediction history</strong>
              <p>Delete all saved prediction records.</p>
            </div>

            <button
              className="settings-danger-button"
              onClick={() =>
                clearData(
                  "examiqPredictionHistory",
                  "prediction history"
                )
              }
            >
              <Trash2 size={16} />
              Clear
            </button>
          </div>

          <div className="settings-data-row">
            <div>
              <strong>Student profile</strong>
              <p>Delete your saved student profile.</p>
            </div>

            <button
              className="settings-danger-button"
              onClick={() =>
                clearData(
                  "examiqStudentProfile",
                  "student profile"
                )
              }
            >
              <Trash2 size={16} />
              Clear
            </button>
          </div>
        </section>

        {/* ABOUT */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">
              <Info size={21} />
            </div>
            <div>
              <h2>About ExamIQ</h2>
              <p>Application information.</p>
            </div>
          </div>

          <div className="settings-about">
            <strong>ExamIQ</strong>
            <span>Student Performance Dashboard</span>
            <span>Version 1.0.0</span>
          </div>
        </section>

        {/* RESET */}
        <div className="settings-reset">
          <button onClick={resetSettings}>
            <RotateCcw size={17} />
            Reset Settings
          </button>
        </div>
      </main>
    </div>
  );
}

export default SettingsPage;
