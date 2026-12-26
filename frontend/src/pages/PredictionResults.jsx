
import { useLocation, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  BrainCircuit,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Award,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "./PredictionResults.css";

function getSavedData() {
  try {
    const saved = localStorage.getItem("examiqPredictionData");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function formatNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return "--";

  return Number.isInteger(number) ? number : number.toFixed(1);
}

// Default illustrative grading scale.
// Replace these bands with your institution's official grading rules.
function getGrade(total) {
  if (!Number.isFinite(Number(total))) return "--";

  const marks = Number(total);

  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B+";
  if (marks >= 60) return "B";
  if (marks >= 50) return "C";

  return "F";
}

function PredictionResults() {
  const location = useLocation();

  const predictionData =
    location.state?.predictionData || getSavedData();

  const subjects = predictionData?.subjects || [];

  const getSubjectResult = (subject) => {
    const attendance = Number(subject.attendance);

    const attendanceEligible =
      typeof subject.prediction?.attendanceEligible === "boolean"
        ? subject.prediction.attendanceEligible
        : attendance >= 75;

    const rawFinalMarks =
      subject.prediction?.estimatedFinalMarks;

    const rawEstimatedTotal =
      subject.prediction?.estimatedTotal;

    const finalMarks = Number(rawFinalMarks);
    const estimatedTotal = Number(rawEstimatedTotal);

    const hasPrediction =
      rawFinalMarks !== null &&
      rawFinalMarks !== undefined &&
      rawFinalMarks !== "" &&
      rawEstimatedTotal !== null &&
      rawEstimatedTotal !== undefined &&
      rawEstimatedTotal !== "" &&
      Number.isFinite(finalMarks) &&
      Number.isFinite(estimatedTotal) &&
      finalMarks >= 0 &&
      finalMarks <= 50 &&
      estimatedTotal >= 0 &&
      estimatedTotal <= 100;

    return {
      attendanceEligible,
      finalMarks,
      estimatedTotal,
      hasPrediction,
      grade: hasPrediction
        ? getGrade(estimatedTotal)
        : "--",
    };
  };

  const results = subjects.map((subject) => ({
    ...subject,
    result: getSubjectResult(subject),
  }));

  const predictedSubjects = results.filter(
    (subject) => subject.result.hasPrediction
  );

  const averageInternal = subjects.length
    ? subjects.reduce(
        (sum, subject) =>
          sum +
          Number(subject.internal || 0) +
          Number(subject.assignment || 0) +
          Number(subject.quiz || 0),
        0
      ) / subjects.length
    : 0;

  const averageAttendance = subjects.length
    ? subjects.reduce(
        (sum, subject) =>
          sum + Number(subject.attendance || 0),
        0
      ) / subjects.length
    : 0;

  const averagePredictedTotal = predictedSubjects.length
    ? predictedSubjects.reduce(
        (sum, subject) =>
          sum + subject.result.estimatedTotal,
        0
      ) / predictedSubjects.length
    : null;

  const detainedSubjects = results.filter(
    (subject) => !subject.result.attendanceEligible
  );

  const modelType =
    predictionData?.model?.type ||
    predictedSubjects[0]?.prediction?.modelType ||
    "Unknown";

  return (
    <div className="prediction-results-layout">
      <Sidebar />

      <main className="prediction-results-main">

        {/* HEADER */}
        <header className="results-header">
          <div>
            <span className="results-eyebrow">
              ACADEMIC ANALYTICS
            </span>

            <h1>Prediction Results</h1>

            <p>
              Your subject-wise academic performance and
              examination estimates.
            </p>
          </div>

          <div className="results-header-icon">
            <BrainCircuit size={30} />
          </div>
        </header>

        <Link to="/dashboard" className="results-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* NO DATA */}
        {!subjects.length ? (
          <section className="results-empty">
            <div className="results-empty-icon">
              <BookOpen size={35} />
            </div>

            <h2>No prediction data available</h2>

            <p>
              Enter your academic marks first to view your
              performance analysis.
            </p>

            <Link to="/prediction" className="results-primary-button">
              Enter Academic Details
              <Sparkles size={17} />
            </Link>
          </section>
        ) : (
          <>
            {/* SUMMARY */}
            <section className="results-summary-grid">

              <article className="results-stat-card">
                <div className="results-stat-icon purple">
                  <BookOpen size={22} />
                </div>

                <span>Subjects analysed</span>

                <strong>{subjects.length}</strong>

                <small>Submitted subjects</small>
              </article>

              <article className="results-stat-card">
                <div className="results-stat-icon blue">
                  <TargetIcon />
                </div>

                <span>Average internal marks</span>

                <strong>
                  {formatNumber(averageInternal)} / 50
                </strong>

                <small>Internal assessment</small>
              </article>

              <article className="results-stat-card">
                <div className="results-stat-icon green">
                  <CalendarCheck size={22} />
                </div>

                <span>Average attendance</span>

                <strong>
                  {formatNumber(averageAttendance)}%
                </strong>

                <small>Required attendance: 75%</small>
              </article>

              <article className="results-stat-card">
                <div className="results-stat-icon orange">
                  <TrendingUp size={22} />
                </div>

                <span>Average predicted total</span>

                <strong>
                  {averagePredictedTotal !== null
                    ? `${formatNumber(averagePredictedTotal)} / 100`
                    : "Pending"}
                </strong>

                <small>
                  {predictedSubjects.length} of {subjects.length} predictions available
                </small>
              </article>

            </section>

            {/* GRADE SCALE - MOVED ABOVE SUBJECT RESULTS */}
            <section className="results-grade-panel">
              <div className="results-section-heading">
                <div>
                  <h2>
                    <Award size={22} />
                    Grading system
                  </h2>

                  <p>
                    Illustrative grade bands based on overall marks.
                    Confirm your university's official grading scale.
                  </p>
                </div>
              </div>

              <div className="results-grade-grid">
                {[
                  ["A+", "90–100"],
                  ["A", "80–89"],
                  ["B+", "70–79"],
                  ["B", "60–69"],
                  ["C", "50–59"],
                  ["F", "Below 50"],
                ].map(([grade, range]) => (
                  <div className="grade-scale-item" key={grade}>
                    <strong>{grade}</strong>
                    <span>{range}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* MODEL INFORMATION */}
            <section className="results-model-panel">
              <div className="results-model-icon">
                <BrainCircuit size={25} />
              </div>

              <div className="results-model-content">
                <h3>Prediction model information</h3>

                <p>
                  Model: <strong>{modelType}</strong>
                </p>

                <p>
                  {predictionData?.model?.isRealWorldPrediction
                    ? "The API identifies these as real-world model predictions."
                    : "Demonstration only. This model was trained on synthetic data and is not validated for real exam predictions."}
                </p>
              </div>
            </section>

            {/* ATTENDANCE WARNING */}
            {detainedSubjects.length > 0 && (
              <section className="results-warning-panel">
                <AlertCircle size={23} />

                <div>
                  <h3>Attendance eligibility warning</h3>

                  <p>
                    {detainedSubjects.length} subject(s) have
                    attendance below 75%. Based on the eligibility
                    rule configured in ExamIQ, these subjects are
                    marked as detained and not eligible for the exam.
                  </p>
                </div>
              </section>
            )}

            {/* PERFORMANCE */}
            <section className="results-section">
              <div className="results-section-heading">
                <div>
                  <h2>Subject-wise performance</h2>

                  <p>
                    Detailed analysis of your submitted subjects.
                  </p>
                </div>

                <span className="results-count">
                  {subjects.length} subjects
                </span>
              </div>

              <div className="results-subject-grid">

                {results.map((subject) => {
                  const result = subject.result;

                  return (
                    <article
                      className="results-subject-card"
                      key={subject.id}
                    >
                      <div className="results-subject-heading">
                        <div className="results-subject-icon">
                          <BookOpen size={21} />
                        </div>

                        <div>
                          <span>SUBJECT</span>
                          <h3>{subject.name}</h3>
                        </div>

                        <span
                          className={`results-grade ${
                            result.grade === "F"
                              ? "grade-fail"
                              : ""
                          }`}
                        >
                          {result.grade}
                        </span>
                      </div>

                      {/* INTERNAL MARKS */}
                      <div className="results-marks-block">
                        <h4>Internal assessment</h4>

                        <div className="results-mark-row">
                          <span>Internal examination</span>
                          <strong>
                            {formatNumber(subject.internal)} / 25
                          </strong>
                        </div>

                        <div className="results-mark-row">
                          <span>Assignments</span>
                          <strong>
                            {formatNumber(subject.assignment)} / 15
                          </strong>
                        </div>

                        <div className="results-mark-row">
                          <span>Quizzes</span>
                          <strong>
                            {formatNumber(subject.quiz)} / 10
                          </strong>
                        </div>

                        <div className="results-mark-total">
                          <span>Internal total</span>
                          <strong>
                            {formatNumber(
                              subject.internalTotal ??
                              (
                                Number(subject.internal || 0) +
                                Number(subject.assignment || 0) +
                                Number(subject.quiz || 0)
                              )
                            )} / 50
                          </strong>
                        </div>
                      </div>

                      {/* FINAL PREDICTION */}
                      <div className="results-prediction-block">
                        <h4>
                          <Sparkles size={16} />
                          ML prediction
                        </h4>

                        {result.hasPrediction ? (
                          <>
                            <div className="results-mark-row">
                              <span>
                                Estimated final examination marks
                              </span>

                              <strong>
                                {formatNumber(result.finalMarks)} / 50
                              </strong>
                            </div>

                            <div className="results-mark-total predicted-total">
                              <span>Estimated overall total</span>

                              <strong>
                                {formatNumber(result.estimatedTotal)} / 100
                              </strong>
                            </div>
                          </>
                        ) : (
                          <div className="results-pending">
                            <AlertCircle size={17} />

                            Prediction unavailable. Check your
                            Python API response.
                          </div>
                        )}
                      </div>

                      {/* ATTENDANCE */}
                      <div className="results-attendance">
                        <div>
                          <span>Attendance</span>

                          <strong>
                            {formatNumber(subject.attendance)}%
                          </strong>
                        </div>

                        <div
                          className="results-progress-track"
                          role="progressbar"
                          aria-valuenow={Number(subject.attendance)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className={`results-progress-fill ${
                              !result.attendanceEligible
                                ? "progress-danger"
                                : ""
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  Number(subject.attendance) || 0
                                )
                              )}%`,
                            }}
                          />
                        </div>

                        <div
                          className={`results-eligibility ${
                            result.attendanceEligible
                              ? "eligible"
                              : "detained"
                          }`}
                        >
                          {result.attendanceEligible ? (
                            <>
                              <CheckCircle2 size={16} />
                              Eligible for examination
                            </>
                          ) : (
                            <>
                              <XCircle size={16} />
                              Detained – not eligible
                            </>
                          )}
                        </div>
                      </div>

                      {subject.prediction?.warning && (
                        <p className="results-api-warning">
                          <AlertCircle size={15} />
                          {subject.prediction.warning}
                        </p>
                      )}
                    </article>
                  );
                })}

              </div>
            </section>

            {/* FOOTER ACTIONS */}
            <section className="results-bottom-panel">
              <div>
                <h3>Your academic analysis is ready</h3>

                <p>
                  Review your results or update your academic
                  information to generate another analysis.
                </p>
              </div>

              <div className="results-bottom-actions">
                <Link to="/prediction" className="results-secondary-button">
                  Update marks
                </Link>

                <Link to="/dashboard" className="results-primary-button">
                  Dashboard
                  <ArrowLeft size={17} />
                </Link>
              </div>
            </section>
          </>
        )}

        <footer className="results-footer">
          ExamIQ · Academic performance insights
        </footer>

      </main>
    </div>
  );
}

// Small reusable icon component.
function TargetIcon() {
  return <Award size={22} />;
}

export default PredictionResults;
