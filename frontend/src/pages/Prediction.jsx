
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import {
  Plus,
  Trash2,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  BrainCircuit,
  ArrowRight,
  Info,
  AlertCircle,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "./Prediction.css";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_URL = "http://127.0.0.1:8000";

// ==========================================
// FIELD CONFIGURATION
// ==========================================

const fields = [
  {
    key: "internal",
    label: "Internal examination",
    max: 25,
    placeholder: "0 – 25",
  },
  {
    key: "assignment",
    label: "Assignments",
    max: 15,
    placeholder: "0 – 15",
  },
  {
    key: "quiz",
    label: "Quizzes",
    max: 10,
    placeholder: "0 – 10",
  },
  {
    key: "attendance",
    label: "Attendance",
    max: 100,
    placeholder: "0 – 100",
    suffix: "%",
  },
];

// ==========================================
// CREATE EMPTY SUBJECT
// ==========================================

const createSubject = () => ({
  id: `${Date.now()}-${Math.random()}`,
  name: "",
  internal: "",
  assignment: "",
  quiz: "",
  attendance: "",
});

// ==========================================
// CALL PYTHON PREDICTION API
// ==========================================

const getPrediction = async (subject) => {
  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      internal: Number(subject.internal),
      assignment: Number(subject.assignment),
      quiz: Number(subject.quiz),
      attendance: Number(subject.attendance),
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Prediction API error (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();

  if (
    !Number.isFinite(Number(data.estimated_final_marks)) ||
    !Number.isFinite(Number(data.estimated_total))
  ) {
    throw new Error("The API returned an invalid prediction response.");
  }

  return {
    estimatedFinalMarks: Number(data.estimated_final_marks),
    estimatedTotal: Number(data.estimated_total),
    internalMarks: Number(data.internal_marks),
    attendanceEligible: data.attendance_eligible,
    modelType: data.model_type,
    isRealWorldPrediction: data.is_real_world_prediction,
    warning: data.warning || "",
  };
};

// ==========================================
// MAIN COMPONENT
// ==========================================

function Prediction() {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([createSubject()]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ==========================================
  // UPDATE SUBJECT
  // ==========================================

  const updateSubject = (id, field, value) => {
    setSubjects((current) =>
      current.map((subject) =>
        subject.id === id
          ? { ...subject, [field]: value }
          : subject
      )
    );

    const errorKey =
      field === "name" ? `name-${id}` : `${id}-${field}`;

    setFieldErrors((previous) => {
      const updated = { ...previous };
      delete updated[errorKey];
      return updated;
    });

    setMessage("");
  };

  // ==========================================
  // VALIDATE MARK INPUT
  // ==========================================

  const handleMarkChange = (id, field, value, max) => {
    updateSubject(id, field, value);

    const errorKey = `${id}-${field}`;
    let error = "";

    if (value !== "") {
      const number = Number(value);

      if (!Number.isFinite(number) || number < 0) {
        error = "Enter a valid non-negative number.";
      } else if (number > max) {
        error = `Maximum allowed is ${max}.`;
      }
    }

    setFieldErrors((previous) => ({
      ...previous,
      [errorKey]: error,
    }));
  };

  // ==========================================
  // ADD SUBJECT
  // ==========================================

  const addSubject = () => {
    setSubjects((current) => [...current, createSubject()]);
    setMessage("");
  };

  // ==========================================
  // REMOVE SUBJECT
  // ==========================================

  const removeSubject = (id) => {
    if (subjects.length === 1) {
      setMessage("At least one subject is required.");
      setMessageType("error");
      return;
    }

    setSubjects((current) =>
      current.filter((subject) => subject.id !== id)
    );

    setFieldErrors((previous) => {
      const updated = { ...previous };

      Object.keys(updated).forEach((key) => {
        if (key.startsWith(`${id}-`) || key === `name-${id}`) {
          delete updated[key];
        }
      });

      return updated;
    });

    setMessage("");
  };

  // ==========================================
  // RESET SUBJECTS
  // ==========================================

  const resetSubjects = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all subjects and clear the latest prediction? Your previous prediction history will be preserved."
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem("examiqPredictionData");

      setSubjects([createSubject()]);
      setFieldErrors({});
      setMessage("");
      setMessageType("error");

      navigate("/prediction", {
        replace: true,
        state: null,
      });
    } catch {
      setMessage("Unable to reset your data. Please try again.");
      setMessageType("error");
    }
  };

  // ==========================================
  // CHECK INVALID MARKS
  // ==========================================

  const hasInvalidMarks = (subject) => {
    return fields.some((field) => {
      const value = subject[field.key];

      if (value === "") return false;

      const number = Number(value);

      return (
        !Number.isFinite(number) ||
        number < 0 ||
        number > field.max
      );
    });
  };

  // ==========================================
  // CALCULATE INTERNAL TOTAL
  // ==========================================

  const getInternalTotal = (subject) => {
    if (hasInvalidMarks(subject)) return null;

    return (
      Number(subject.internal || 0) +
      Number(subject.assignment || 0) +
      Number(subject.quiz || 0)
    );
  };

  // ==========================================
  // FORMAT MARKS
  // ==========================================

  const formatMarks = (value) =>
    Number.isInteger(value) ? value : value.toFixed(1);

  // ==========================================
  // SUBMIT FORM AND CALL API
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const errors = {};

    for (const subject of subjects) {
      if (!subject.name.trim()) {
        errors[`name-${subject.id}`] =
          "Subject name is required.";
      }

      for (const field of fields) {
        const value = subject[field.key];
        const key = `${subject.id}-${field.key}`;

        if (value === "") {
          errors[key] = "This field is required.";
          continue;
        }

        const number = Number(value);

        if (!Number.isFinite(number) || number < 0) {
          errors[key] = "Enter a valid non-negative number.";
        } else if (number > field.max) {
          errors[key] = `Maximum allowed is ${field.max}.`;
        }
      }
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setMessage(
        "Please correct all highlighted fields before continuing."
      );
      setMessageType("error");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      // Send every subject to the Python API.
      const subjectsWithPredictions = await Promise.all(
        subjects.map(async (subject) => {
          const prediction = await getPrediction(subject);

          return {
            id: subject.id,
            name: subject.name.trim(),
            internal: Number(subject.internal),
            assignment: Number(subject.assignment),
            quiz: Number(subject.quiz),
            attendance: Number(subject.attendance),
            internalTotal: getInternalTotal(subject),
            prediction,
          };
        })
      );

      // Prepare final data.
      const predictionData = {
        subjects: subjectsWithPredictions,
        model: {
          type: subjectsWithPredictions[0]?.prediction?.modelType,
          isRealWorldPrediction:
            subjectsWithPredictions.every(
              (subject) =>
                subject.prediction.isRealWorldPrediction === true
            ),
        },
        submittedAt: new Date().toISOString(),
      };

      // Save the latest prediction.
localStorage.setItem(
  "examiqPredictionData",
  JSON.stringify(predictionData)
);

// Save every prediction in history.
const savedHistory = localStorage.getItem(
  "examiqPredictionHistory"
);

let predictionHistory = [];

try {
  const parsedHistory = savedHistory
    ? JSON.parse(savedHistory)
    : [];

  predictionHistory = Array.isArray(parsedHistory)
    ? parsedHistory
    : [];
} catch {
  predictionHistory = [];
}

// Add the newest submission at the beginning.
predictionHistory.unshift({
  ...predictionData,
  historyId: `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`,
});

// Save updated history.
localStorage.setItem(
  "examiqPredictionHistory",
  JSON.stringify(predictionHistory)
);

      // Navigate to dashboard.
      navigate("/dashboard", {
        state: {
          predictionData,
        },
      });
    } catch (error) {
      console.error("Prediction submission failed:", error);

      setMessage(
        error.message ||
          "Unable to connect to the prediction API. Make sure your Python backend is running."
      );

      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="prediction-layout">
      <Sidebar />

      <main className="prediction-main">
        {/* HEADER */}

        <motion.header
          className="prediction-header"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div>
            <span className="prediction-eyebrow">
              ACADEMIC WORKSPACE
            </span>

            <h1>Performance Prediction</h1>

            <p>
              Enter your academic details for each subject
              to prepare your performance analysis.
            </p>
          </div>

          <div className="prediction-header-icon">
            <BrainCircuit size={29} />
          </div>
        </motion.header>

        {/* INTRO */}

        <motion.section
          className="prediction-intro"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <div className="intro-icon">
            <ClipboardList size={23} />
          </div>

          <div>
            <h3>
              Let's understand your academic performance
            </h3>

            <p>
              Add your subjects and enter your internal
              assessment marks and attendance. ExamIQ will
              send these details to its prediction API to
              prepare your performance analysis.
            </p>
          </div>
        </motion.section>

        {/* SUBJECT FORM */}

        <form onSubmit={handleSubmit} noValidate>
          <div className="subjects-heading">
            <div>
              <h2>Your subjects</h2>

              <p>
                {subjects.length}{" "}
                {subjects.length === 1 ? "subject" : "subjects"} added
              </p>
            </div>

            <div className="subject-actions">
              <button
                type="button"
                className="reset-subject-button"
                onClick={resetSubjects}
                disabled={isSubmitting}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="button"
                className="add-subject-button"
                onClick={addSubject}
                disabled={isSubmitting}
              >
                <Plus size={17} />
                Add subject
              </button>
            </div>
          </div>

          {/* SUBJECT CARDS */}

          <AnimatePresence mode="popLayout">
            {subjects.map((subject, index) => {
              const invalid = hasInvalidMarks(subject);

              return (
                <motion.section
                  className="subject-card"
                  key={subject.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -20, scale: 0.97 }}
                  transition={{
                    duration: 0.25,
                    layout: { duration: 0.3 },
                  }}
                >
                  {/* CARD HEADER */}

                  <div className="subject-card-heading">
                    <div className="subject-title">
                      <div className="subject-icon">
                        <BookOpen size={20} />
                      </div>

                      <div>
                        <span>
                          SUBJECT {String(index + 1).padStart(2, "0")}
                        </span>

                        <h3>{subject.name || "New subject"}</h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="remove-subject"
                      onClick={() => removeSubject(subject.id)}
                      aria-label="Remove subject"
                      title="Remove subject"
                      disabled={isSubmitting}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {/* SUBJECT NAME */}

                  <div className="subject-name-field">
                    <label htmlFor={`name-${subject.id}`}>
                      Subject name
                    </label>

                    <input
                      id={`name-${subject.id}`}
                      type="text"
                      placeholder="e.g. Engineering Mathematics"
                      maxLength={80}
                      value={subject.name}
                      disabled={isSubmitting}
                      className={
                        fieldErrors[`name-${subject.id}`]
                          ? "input-error"
                          : ""
                      }
                      onChange={(e) =>
                        updateSubject(
                          subject.id,
                          "name",
                          e.target.value
                        )
                      }
                    />

                    {fieldErrors[`name-${subject.id}`] && (
                      <small className="field-error">
                        <AlertCircle size={12} />
                        {fieldErrors[`name-${subject.id}`]}
                      </small>
                    )}
                  </div>

                  {/* MARKS INPUTS */}

                  <div className="marks-grid">
                    {fields.map((field) => {
                      const errorKey = `${subject.id}-${field.key}`;
                      const error = fieldErrors[errorKey];

                      return (
                        <div className="marks-field" key={field.key}>
                          <label htmlFor={`${field.key}-${subject.id}`}>
                            {field.label}

                            <span>
                              {field.suffix
                                ? ` ${field.suffix}`
                                : ` / ${field.max}`}
                            </span>
                          </label>

                          <input
                            id={`${field.key}-${subject.id}`}
                            type="number"
                            min="0"
                            max={field.max}
                            step="0.5"
                            placeholder={field.placeholder}
                            value={subject[field.key]}
                            disabled={isSubmitting}
                            aria-invalid={Boolean(error)}
                            className={error ? "input-error" : ""}
                            onChange={(e) =>
                              handleMarkChange(
                                subject.id,
                                field.key,
                                e.target.value,
                                field.max
                              )
                            }
                          />

                          {error ? (
                            <small className="field-error">
                              <AlertCircle size={12} />
                              {error}
                            </small>
                          ) : (
                            <small className="field-hint">
                              {field.suffix
                                ? "Enter percentage from 0 to 100"
                                : `Maximum marks: ${field.max}`}
                            </small>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* INTERNAL TOTAL */}

                  <div
                    className={`subject-total ${
                      invalid ? "total-invalid" : ""
                    }`}
                  >
                    <div>
                      <span>INTERNAL ASSESSMENT TOTAL</span>

                      <p>
                        Internal + Assignments + Quizzes
                      </p>
                    </div>

                    <strong>
                      {invalid
                        ? "Invalid"
                        : formatMarks(getInternalTotal(subject))}

                      {!invalid && <span> / 50</span>}
                    </strong>
                  </div>
                </motion.section>
              );
            })}
          </AnimatePresence>

          {/* INFORMATION */}

          <div className="marks-info">
            <Info size={18} />

            <div>
              <strong>How your marks are calculated</strong>

              <p>
                Internal examination: 25 marks · Assignments:
                15 marks · Quizzes: 10 marks. Together, these
                make 50 internal marks. The final examination
                contributes another 50 weighted marks after
                converting its raw score out of 100.
              </p>
            </div>
          </div>

          {/* MODEL DISCLAIMER */}

          <div className="marks-info">
            <BrainCircuit size={18} />

            <div>
              <strong>About the prediction model</strong>

              <p>
                Your marks are sent to the connected Python API.
                The current model uses synthetic demonstration
                data, so its estimates are experimental and
                have not been validated against real student results.
              </p>
            </div>
          </div>

          {/* MESSAGE */}

          <AnimatePresence>
            {message && (
              <motion.div
                className={`prediction-message ${messageType}`}
                role="alert"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <AlertCircle size={19} />
                <span>{message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SUBMIT */}

          <div className="prediction-submit-area">
            <div className="submit-note">
              <CalendarCheck size={17} />

              Your entries will be validated before submission.
            </div>

            <button
              type="submit"
              className="predict-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} className="spin" />
                  Connecting to prediction API...
                </>
              ) : (
                <>
                  Prepare my prediction
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default Prediction;
