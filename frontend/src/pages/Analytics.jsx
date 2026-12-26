
import { useMemo } from "react";
import { Link } from "react-router-dom";

import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  CalendarCheck,
  Target,
  BrainCircuit,
  ArrowUpRight,
  BookOpen,
  AlertTriangle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import Sidebar from "../components/Sidebar";
import "./Analytics.css";

function getSavedData() {
  try {
    const saved = localStorage.getItem("examiqPredictionData");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function formatNumber(value) {
  return Number.isInteger(value) ? value : value.toFixed(1);
}

function getGrade(total) {
  if (total >= 90) return "A+";
  if (total >= 80) return "A";
  if (total >= 70) return "B+";
  if (total >= 60) return "B";
  if (total >= 50) return "C";
  return "F";
}

function Analytics() {
  const predictionData = useMemo(() => getSavedData(), []);
  const subjects = predictionData?.subjects || [];

  const analytics = useMemo(() => {
    if (!subjects.length) {
      return {
        average: 0,
        highest: null,
        lowest: null,
        attendance: 0,
        grades: [],
        performance: [],
        lowAttendance: [],
      };
    }

    const performance = subjects.map((subject) => {
      const internal =
        Number(subject.internal || 0) +
        Number(subject.assignment || 0) +
        Number(subject.quiz || 0);

      const predicted = Number(
        subject.prediction?.estimatedTotal
      );

      return {
        name: subject.name,
        internal,
        predicted: Number.isFinite(predicted) ? predicted : null,
        attendance: Number(subject.attendance || 0),
      };
    });

    const validPredictions = performance.filter(
      (item) => item.predicted !== null
    );

    const average =
      validPredictions.length > 0
        ? validPredictions.reduce(
            (sum, item) => sum + item.predicted,
            0
          ) / validPredictions.length
        : 0;

    const sorted = [...validPredictions].sort(
      (a, b) => b.predicted - a.predicted
    );

    const averageAttendance =
      performance.reduce(
        (sum, item) => sum + item.attendance,
        0
      ) / performance.length;

    const gradeCounts = {
      "A+": 0,
      A: 0,
      "B+": 0,
      B: 0,
      C: 0,
      F: 0,
    };

    validPredictions.forEach((item) => {
      gradeCounts[getGrade(item.predicted)]++;
    });

    const grades = Object.entries(gradeCounts)
      .filter(([, count]) => count > 0)
      .map(([name, value]) => ({ name, value }));

    return {
      average,
      highest: sorted[0] || null,
      lowest: sorted[sorted.length - 1] || null,
      attendance: averageAttendance,
      grades,
      performance,
      lowAttendance: performance.filter(
        (item) => item.attendance < 75
      ),
    };
  }, [subjects]);

  const gradeColors = {
    "A+": "#16a36a",
    A: "#399bdb",
    "B+": "#7773ed",
    B: "#e4a23b",
    C: "#e17b49",
    F: "#df5555",
  };

  return (
    <div className="analytics-layout">
      <Sidebar />

      <main className="analytics-main">

        {/* HEADER */}
        <header className="analytics-header">
          <div>
            <span className="analytics-eyebrow">
              PERFORMANCE INTELLIGENCE
            </span>

            <h1>Academic Analytics</h1>

            <p>
              Understand your academic performance through data.
            </p>
          </div>

          <div className="analytics-header-icon">
            <BarChart3 size={29} />
          </div>
        </header>

        {subjects.length === 0 ? (
          <section className="analytics-empty">
            <BrainCircuit size={48} />

            <h2>No analytics available yet</h2>

            <p>
              Submit your subjects and marks first.
              Your performance charts will appear here.
            </p>

            <Link to="/prediction" className="analytics-action">
              Enter your marks <ArrowUpRight size={17} />
            </Link>
          </section>
        ) : (
          <>
            {/* SUMMARY CARDS */}
            <section className="analytics-stats">

              <div className="analytics-stat-card">
                <div className="analytics-stat-icon purple">
                  <Target size={22} />
                </div>

                <span>Average predicted score</span>

                <strong>
                  {formatNumber(analytics.average)} / 100
                </strong>

                <small>Across subjects with predictions</small>
              </div>

              <div className="analytics-stat-card">
                <div className="analytics-stat-icon green">
                  <TrendingUp size={22} />
                </div>

                <span>Strongest subject</span>

                <strong>
                  {analytics.highest?.name || "--"}
                </strong>

                <small>
                  {analytics.highest
                    ? `${formatNumber(analytics.highest.predicted)} / 100`
                    : "No prediction available"}
                </small>
              </div>

              <div className="analytics-stat-card">
                <div className="analytics-stat-icon orange">
                  <TrendingDown size={22} />
                </div>

                <span>Needs improvement</span>

                <strong>
                  {analytics.lowest?.name || "--"}
                </strong>

                <small>
                  {analytics.lowest
                    ? `${formatNumber(analytics.lowest.predicted)} / 100`
                    : "No prediction available"}
                </small>
              </div>

              <div className="analytics-stat-card">
                <div className="analytics-stat-icon blue">
                  <CalendarCheck size={22} />
                </div>

                <span>Average attendance</span>

                <strong>
                  {formatNumber(analytics.attendance)}%
                </strong>

                <small>Across all submitted subjects</small>
              </div>

            </section>

            {/* CHARTS */}
            <section className="analytics-charts-grid">

              {/* SUBJECT PERFORMANCE */}
              <div className="analytics-panel">
                <div className="analytics-panel-heading">
                  <div>
                    <h2>Subject comparison</h2>
                    <p>Internal marks and predicted totals</p>
                  </div>

                  <BookOpen size={22} />
                </div>

                <div className="analytics-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.performance}
                      margin={{
                        top: 10,
                        right: 10,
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
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        domain={[0, 100]}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip />

                      <Legend />

                      <Bar
                        dataKey="internal"
                        name="Internal marks / 50"
                        fill="#8c83ed"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="predicted"
                        name="Predicted total / 100"
                        fill="#36a6a0"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* GRADE DISTRIBUTION */}
              <div className="analytics-panel">
                <div className="analytics-panel-heading">
                  <div>
                    <h2>Grade distribution</h2>
                    <p>Based on predicted totals</p>
                  </div>

                  <Target size={22} />
                </div>

                <div className="analytics-chart">
                  {analytics.grades.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.grades}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="48%"
                          outerRadius={95}
                          innerRadius={55}
                          paddingAngle={3}
                          label
                        >
                          {analytics.grades.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={gradeColors[entry.name]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="analytics-chart-empty">
                      No predicted grades available.
                    </div>
                  )}
                </div>
              </div>

            </section>

            {/* ATTENDANCE ANALYSIS */}
            <section className="analytics-panel attendance-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h2>Attendance analysis</h2>
                  <p>
                    Subjects below the illustrative 75% threshold
                  </p>
                </div>

                <CalendarCheck size={22} />
              </div>

              {analytics.lowAttendance.length > 0 ? (
                <div className="attendance-warning">
                  <AlertTriangle size={21} />

                  <div>
                    <strong>Attendance needs attention</strong>

                    <p>
                      {analytics.lowAttendance.length} subject(s)
                      are currently below 75%.
                      Check your institution's actual attendance policy.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="attendance-success">
                  <CalendarCheck size={21} />

                  <div>
                    <strong>No subjects below 75%</strong>

                    <p>
                      All submitted subjects meet the illustrative
                      attendance threshold.
                    </p>
                  </div>
                </div>
              )}

              <div className="attendance-list">
                {analytics.performance.map((subject) => (
                  <div
                    className="attendance-row"
                    key={subject.name}
                  >
                    <span>{subject.name}</span>

                    <div className="attendance-track">
                      <div
                        className="attendance-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, subject.attendance)
                          )}%`,
                        }}
                      />
                    </div>

                    <strong>{formatNumber(subject.attendance)}%</strong>
                  </div>
                ))}
              </div>
            </section>

            {/* SUBJECT PERFORMANCE TABLE */}
            <section className="analytics-panel analytics-table-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h2>Detailed performance</h2>
                  <p>Subject-wise academic summary</p>
                </div>
              </div>

              <div className="analytics-table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Internal / 50</th>
                      <th>Predicted / 100</th>
                      <th>Grade</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>

                  <tbody>
                    {analytics.performance.map((subject) => (
                      <tr key={subject.name}>
                        <td>{subject.name}</td>

                        <td>{formatNumber(subject.internal)}</td>

                        <td>
                          {subject.predicted !== null
                            ? formatNumber(subject.predicted)
                            : "Pending"}
                        </td>

                        <td>
                          {subject.predicted !== null
                            ? getGrade(subject.predicted)
                            : "--"}
                        </td>

                        <td>{formatNumber(subject.attendance)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* DISCLAIMER */}
            <div className="analytics-disclaimer">
              <BrainCircuit size={18} />

              <p>
                Analytics are calculated from your saved data.
                Predicted scores and grades are illustrative estimates
                from the synthetic demo model, not validated academic
                outcomes. Grade boundaries may differ by institution.
              </p>
            </div>

            {/* ACTION */}
            <div className="analytics-bottom-action">
              <div>
                <h2>Want to improve your performance?</h2>
                <p>Update your marks to explore new estimates.</p>
              </div>

              <Link to="/prediction" className="analytics-action">
                Update marks <ArrowUpRight size={17} />
              </Link>
            </div>
          </>
        )}

        <footer className="analytics-footer">
          ExamIQ · Academic performance insights
        </footer>

      </main>
    </div>
  );
}

export default Analytics;
