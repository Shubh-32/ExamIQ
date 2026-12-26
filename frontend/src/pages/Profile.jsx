
import { useState } from "react";
import {
  UserRound,
  GraduationCap,
  Mail,
  IdCard,
  Building2,
  BookOpen,
  CalendarDays,
  Save,
  RotateCcw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "./Profile.css";

const defaultProfile = {
  name: "",
  studentId: "",
  email: "",
  college: "",
  course: "",
  department: "",
  semester: "",
  academicYear: "",
};

function getSavedProfile() {
  try {
    const saved = localStorage.getItem("examiqStudentProfile");
    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function Profile() {
  const [profile, setProfile] = useState(getSavedProfile);
  const [message, setMessage] = useState("");

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
    setMessage("");
  };

  const handleSave = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(
        "examiqStudentProfile",
        JSON.stringify(profile)
      );

      setMessage("Your profile has been saved successfully.");
    } catch {
      setMessage("Unable to save your profile. Please try again.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your profile information?"
    );

    if (!confirmed) return;

    localStorage.removeItem("examiqStudentProfile");
    setProfile(defaultProfile);
    setMessage("Profile information has been cleared.");
  };

  const fields = [
    {
      name: "name",
      label: "Full Name",
      placeholder: "Enter your full name",
      icon: UserRound,
      required: true,
    },
    {
      name: "studentId",
      label: "Student ID / Roll Number",
      placeholder: "Enter your student ID",
      icon: IdCard,
    },
    {
      name: "email",
      label: "Email Address",
      placeholder: "Enter your email address",
      icon: Mail,
      type: "email",
    },
    {
      name: "college",
      label: "College / University",
      placeholder: "Enter your college name",
      icon: Building2,
    },
    {
      name: "course",
      label: "Course",
      placeholder: "e.g. B.Tech, BCA, B.Sc",
      icon: GraduationCap,
    },
    {
      name: "department",
      label: "Department",
      placeholder: "e.g. Computer Science",
      icon: BookOpen,
    },
    {
      name: "semester",
      label: "Current Semester",
      placeholder: "e.g. Semester 4",
      icon: CalendarDays,
    },
    {
      name: "academicYear",
      label: "Academic Year",
      placeholder: "e.g. 2026–2027",
      icon: CalendarDays,
    },
  ];

  const initials = profile.name.trim()
    ? profile.name.trim().charAt(0).toUpperCase()
    : "S";

  return (
    <div className="profile-layout">
      <Sidebar />

      <main className="profile-main">
        <header className="profile-header">
          <div>
            <span className="profile-eyebrow">
              STUDENT ACCOUNT
            </span>

            <h1>Student Profile</h1>

            <p>
              Manage your personal and academic information.
            </p>
          </div>

          <div className="profile-header-icon">
            <UserRound size={30} />
          </div>
        </header>

        <section className="profile-overview">
          <div className="profile-large-avatar">
            {initials}
          </div>

          <div>
            <h2>{profile.name || "Your Name"}</h2>
            <p>
              {profile.course || "Your Course"}
              {profile.department
                ? ` · ${profile.department}`
                : ""}
            </p>
            <span className="profile-account-label">
              Academic Profile
            </span>
          </div>
        </section>

        <form className="profile-form" onSubmit={handleSave}>
          <div className="profile-form-heading">
            <div>
              <h2>Personal & Academic Details</h2>
              <p>
                Enter your information and save your profile.
              </p>
            </div>
          </div>

          <div className="profile-fields-grid">
            {fields.map((field) => {
              const Icon = field.icon;

              return (
                <div className="profile-field" key={field.name}>
                  <label htmlFor={field.name}>
                    {field.label}
                    {field.required && (
                      <span className="profile-required"> *</span>
                    )}
                  </label>

                  <div className="profile-input-wrapper">
                    <Icon size={18} />

                    <input
                      id={field.name}
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      value={profile[field.name]}
                      required={field.required || false}
                      onChange={(event) =>
                        updateField(field.name, event.target.value)
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {message && (
            <p
              className="profile-message"
              role="status"
            >
              {message}
            </p>
          )}

          <div className="profile-actions">
            <button
              type="button"
              className="profile-reset-button"
              onClick={handleReset}
            >
              <RotateCcw size={17} />
              Clear Profile
            </button>

            <button
              type="submit"
              className="profile-save-button"
            >
              <Save size={17} />
              Save Profile
            </button>
          </div>
        </form>

        <footer className="profile-footer">
          ExamIQ · Academic insights
        </footer>
      </main>
    </div>
  );
}

export default Profile;
