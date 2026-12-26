
import { useMemo } from "react";
import { useLocation, Link } from "react-router-dom";

import {
  BookOpen,
  CalendarCheck,
  TrendingUp,
  Target,
  ArrowUpRight,
  BrainCircuit,
  ClipboardList,
  Sparkles,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import Sidebar from "../components/Sidebar";
import "./Dashboard.css";

function getSavedData() {
  try {
    const saved = localStorage.getItem("examiqPredictionData");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function getSavedProfile() {
  try {
    const saved = localStorage.getItem("examiqStudentProfile");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function formatNumber(value) {
  return Number.isInteger(value) ? value : value.toFixed(1);
}

function Dashboard() {
  const location = useLocation();

  const predictionData =
    location.state?.predictionData || getSavedData();

  const studentProfile = useMemo(() => getSavedProfile(), []);

  const studentName = studentProfile.name?.trim() || "Student";

  const profileDetails = [
    studentProfile.studentId
      ? `ID: ${studentProfile.studentId}`
      : null,
    studentProfile.course,
    studentProfile.department,
    studentProfile.semester,
    studentProfile.academicYear,
  ].filter(Boolean);

  const subjects = predictionData?.subjects || [];

  const predictedTotals = subjects
    .map((subject) => Number(subject.prediction?.estimatedTotal))
    .filter((value) => Number.isFinite(value));

  const averagePredictedTotal =
    predictedTotals.length > 0
      ? predictedTotals.reduce((sum, value) => sum + value, 0) /
        predictedTotals.length
      : null;

  const stats = useMemo(() => {
    if (!subjects.length) {
      return {
        count: 0,
        averageInternal: 0,
        averageAttendance: 0,
      };
    }

    const totalInternal = subjects.reduce(
      (sum, subject) =>
        sum +
        Number(subject.internal) +
        Number(subject.assignment) +
        Number(subject.quiz),
      0
    );

    const totalAttendance = subjects.reduce(
      (sum, subject) => sum + Number(subject.attendance),
      0
    );

    return {
      count: subjects.length,
      averageInternal: totalInternal / subjects.length,
      averageAttendance: totalAttendance / subjects.length,
    };
  }, [subjects]);

  const chartData = subjects.map((subject) => ({
    name: subject.name,
    marks:
      Number(subject.internal) +
      Number(subject.assignment) +
      Number(subject.quiz),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <span className="dashboard-greeting">
              ACADEMIC WORKSPACE
            </span>

            <h1>Dashboard</h1>

            <p>
              Welcome back, {studentName}! Here's your academic overview.
            </p>
          </div>

          <div className="dashboard-date">
            <CalendarCheck size={17} />
            Student overview
          </div>
        </header>

        {/* PERSONALIZED WELCOME */}
        <section className="dashboard-welcome">
          <div>
            <span>YOUR ACADEMIC JOURNEY</span>

            <h2>Welcome, {studentName}!</h2>

            <p>
              Keep track of your academic performance and explore
              what you can improve.
            </p>

            {profileDetails.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "9px",
                  marginTop: "16px",
                  fontSize: "13px",
                }}
              >
                {profileDetails.map((detail, index) => (
                  <span
                    key={`${detail}-${index}`}
                    style={{
                      padding: "7px 11px",
                      borderRadius: "20px",
                      background: "rgba(255,255,255,0.14)",
                      color: "inherit",
                    }}
                  >
                    {detail}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="welcome-icon">
            <BrainCircuit size={53} />
          </div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen size={22} />
            </div>

            <span>Subjects tracked</span>

            <strong>{stats.count}</strong>

            <small>
              {stats.count
                ? "Subjects submitted"
                : "Awaiting student data"}
            </small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <Target size={22} />
            </div>

            <span>Average internal marks</span>

            <strong>
              {stats.count
                ? `${formatNumber(stats.averageInternal)} / 50`
                : "-- / 50"}
            </strong>

            <small>
              {stats.count
                ? "Across all subjects"
                : "Not entered yet"}
            </small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CalendarCheck size={22} />
            </div>

            <span>Average attendance</span>

            <strong>
              {stats.count
                ? `${formatNumber(stats.averageAttendance)}%`
                : "--%"}
            </strong>

            <small>
              {stats.count
                ? "Across all subjects"
                : "Not entered yet"}
            </small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <TrendingUp size={22} />
            </div>

            <span>Predicted total</span>

            <strong>
              {averagePredictedTotal !== null
                ? `${formatNumber(averagePredictedTotal)} / 100`
                : "Pending"}
            </strong>

            <small>
              {averagePredictedTotal !== null
                ? "Average predicted total across subjects"
                : "No predictions available"}
            </small>
          </div>

        </section>

        {/* CHART AND INSIGHTS */}
        <section className="dashboard-content-grid">

          {/* PERFORMANCE CHART */}
          <div className="dashboard-panel performance-panel">

            <div className="panel-heading">
              <div>
                <h3>Subject performance</h3>

                <p>
                  Internal assessment marks out of 50
                </p>
              </div>

              <span className="panel-badge">
                {stats.count ? "Your data" : "No data"}
              </span>
            </div>

            <div className="chart-area">

              {subjects.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 15,
                      left: -15,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      stroke="#edf0f7"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      domain={[0, 50]}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="marks"
                      name="Internal marks"
                      fill="#6876ed"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="dashboard-empty">
                  <ClipboardList size={35} />

                  <h3>No academic data yet</h3>

                  <p>
                    Add your subjects and marks to see your
                    performance chart here.
                  </p>

                  <Link
                    to="/prediction"
                    className="dashboard-action"
                  >
                    Enter marks <ArrowUpRight size={17} />
                  </Link>
                </div>
              )}

            </div>
          </div>

          {/* ACADEMIC INSIGHTS */}
          <div className="dashboard-panel insight-panel">

            <div className="panel-heading">
              <div>
                <h3>Academic insights</h3>

                <p>How ExamIQ helps you</p>
              </div>

              <BrainCircuit color="#7374e9" size={22} />
            </div>

            <div className="insight-item">
              <div className="insight-dot purple-dot" />

              <div>
                <strong>Track your marks</strong>

                <p>
                  Monitor internal exams, assignments and quizzes.
                </p>
              </div>
            </div>

            <div className="insight-item">
              <div className="insight-dot blue-dot" />

              <div>
                <strong>Understand your progress</strong>

                <p>
                  Compare your academic performance across subjects.
                </p>
              </div>
            </div>

            <div className="insight-item">
              <div className="insight-dot green-dot" />

              <div>
                <strong>Explore predictions</strong>

                <p>
                  Your ML model estimates final examination marks.
                </p>
              </div>
            </div>

            <div className="insight-note">
              <BrainCircuit size={17} />

              Predictions are estimates based on the current demo model.
            </div>

          </div>
        </section>

        {/* SUBJECT DETAILS */}
        {subjects.length > 0 && (
          <section className="dashboard-panel subject-results-panel">

            <div className="panel-heading">
              <div>
                <h3>Your subject details</h3>

                <p>Recently submitted academic information</p>
              </div>

              <div className="results-heading-actions">
                <span className="panel-badge">
                  {subjects.length} subjects
                </span>

                <Link
                  to="/prediction-results"
                  state={{ predictionData }}
                  className="dashboard-action"
                >
                  View Results <Sparkles size={16} />
                </Link>
              </div>
            </div>

            <div className="subject-table-wrapper">
              <table className="subject-results-table">

                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Internal</th>
                    <th>Assignment</th>
                    <th>Quiz</th>
                    <th>Attendance</th>
                    <th>Total / 50</th>
                  </tr>
                </thead>

                <tbody>
                  {subjects.map((subject) => {
                    const total =
                      Number(subject.internal) +
                      Number(subject.assignment) +
                      Number(subject.quiz);

                    return (
                      <tr key={subject.id}>
                        <td className="result-subject-name">
                          {subject.name}
                        </td>

                        <td>
                          {formatNumber(Number(subject.internal))}
                        </td>

                        <td>
                          {formatNumber(Number(subject.assignment))}
                        </td>

                        <td>
                          {formatNumber(Number(subject.quiz))}
                        </td>

                        <td>
                          {formatNumber(Number(subject.attendance))}%
                        </td>

                        <td className="result-total">
                          {formatNumber(total)} / 50
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>

          </section>
        )}

        {/* BOTTOM ACTION */}
        <section className="dashboard-panel bottom-panel">

          <div>
            <h3>
              {subjects.length
                ? "Explore your predicted performance"
                : "Ready to analyse your performance?"}
            </h3>

            <p>
              {subjects.length
                ? "View subject-wise estimates and academic recommendations."
                : "Enter your academic marks to get started."}
            </p>
          </div>

          <div className="bottom-panel-actions">

            {subjects.length > 0 && (
              <Link
                to="/prediction-results"
                state={{ predictionData }}
                className="dashboard-action results-action"
              >
                View Results <Sparkles size={17} />
              </Link>
            )}

            <Link
              to="/prediction"
              className="dashboard-action"
            >
              {subjects.length ? "Update marks" : "Open prediction"}
              <ArrowUpRight size={17} />
            </Link>

          </div>

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          ExamIQ · Academic performance insights
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
