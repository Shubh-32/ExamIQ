
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  History,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  BookOpen,
  ArrowRight,
  Trash2,
  Award,
  AlertCircle,
  GitCompareArrows,
  Minus,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import Sidebar from "../components/Sidebar";
import "./History.css";

function getGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  return "F";
}

function formatDate(date) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown date";
  }

  return parsed.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatSubjectName(name) {
  if (!name) return "Unnamed subject";

  const corrections = {
    maths: "Maths",
    math: "Maths",
    hisor: "History",
    history: "History",
    geo: "Geography",
    geography: "Geography",
  };

  const normalized = name.trim().toLowerCase();

  return (
    corrections[normalized] ||
    name.trim().charAt(0).toUpperCase() +
      name.trim().slice(1)
  );
}

function calculateAverage(scores) {
  if (!scores.length) return null;

  return (
    scores.reduce((sum, score) => sum + score, 0) /
    scores.length
  );
}

function getValidScores(subjects) {
  return subjects
    .map((subject) =>
      Number(subject.prediction?.estimatedTotal)
    )
    .filter(
      (score) =>
        Number.isFinite(score) &&
        score >= 0 &&
        score <= 100
    );
}

function getEntryAverage(entry) {
  const subjects = Array.isArray(entry.subjects)
    ? entry.subjects
    : [];

  return calculateAverage(getValidScores(subjects));
}

function getSubjectScores(entry) {
  const subjects = Array.isArray(entry.subjects)
    ? entry.subjects
    : [];

  const result = {};

  subjects.forEach((subject) => {
    const score = Number(
      subject.prediction?.estimatedTotal
    );

    if (
      subject.name &&
      Number.isFinite(score) &&
      score >= 0 &&
      score <= 100
    ) {
      result[formatSubjectName(subject.name)] = score;
    }
  });

  return result;
}

function getRecordId(entry, index) {
  return String(
    entry.historyId || `${entry.submittedAt}-${index}`
  );
}

function HistoryPage() {
  const [comparisonIds, setComparisonIds] = useState({
    first: "",
    second: "",
  });

  const history = useMemo(() => {
    try {
      const saved = localStorage.getItem(
        "examiqPredictionHistory"
      );

      const parsed = saved ? JSON.parse(saved) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const summary = useMemo(() => {
    const averages = history
      .map(getEntryAverage)
      .filter((average) => average !== null);

    return {
      total: history.length,
      average: calculateAverage(averages),
      best: averages.length ? Math.max(...averages) : null,
    };
  }, [history]);

  const comparison = useMemo(() => {
    const firstIndex = history.findIndex(
      (entry, index) =>
        getRecordId(entry, index) === comparisonIds.first
    );

    const secondIndex = history.findIndex(
      (entry, index) =>
        getRecordId(entry, index) === comparisonIds.second
    );

    if (
      firstIndex === -1 ||
      secondIndex === -1 ||
      firstIndex === secondIndex
    ) {
      return null;
    }

    const first = history[firstIndex];
    const second = history[secondIndex];

    const firstAverage = getEntryAverage(first);
    const secondAverage = getEntryAverage(second);

    const firstSubjects = getSubjectScores(first);
    const secondSubjects = getSubjectScores(second);

    const subjectNames = [
      ...new Set([
        ...Object.keys(firstSubjects),
        ...Object.keys(secondSubjects),
      ]),
    ];

    const subjects = subjectNames.map((name) => {
      const firstScore = firstSubjects[name];
      const secondScore = secondSubjects[name];

      return {
        name,
        firstScore,
        secondScore,
        difference:
          firstScore !== undefined &&
          secondScore !== undefined
            ? secondScore - firstScore
            : null,
      };
    });

    const overallChartData = [
      {
        name: "Average score",
        first: firstAverage,
        second: secondAverage,
      },
    ];

    const subjectChartData = subjectNames
      .map((name) => ({
        subject: name,
        first: firstSubjects[name] ?? null,
        second: secondSubjects[name] ?? null,
      }))
      .filter(
        (subject) =>
          subject.first !== null &&
          subject.second !== null
      );

    return {
      first,
      second,
      firstAverage,
      secondAverage,
      difference:
        firstAverage !== null && secondAverage !== null
          ? secondAverage - firstAverage
          : null,
      subjects,
      overallChartData,
      subjectChartData,
    };
  }, [history, comparisonIds]);

  const handleComparisonChange = (field, value) => {
    setComparisonIds((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const clearHistory = () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete all prediction history?"
    );

    if (!confirmed) return;

    localStorage.removeItem("examiqPredictionHistory");
    window.location.reload();
  };

  const renderDifference = (difference) => {
    if (difference === null) {
      return (
        <span className="comparison-neutral">N/A</span>
      );
    }

    if (difference > 0) {
      return (
        <span className="comparison-improved">
          <TrendingUp size={15} />
          +{difference.toFixed(1)}
        </span>
      );
    }

    if (difference < 0) {
      return (
        <span className="comparison-declined">
          <TrendingDown size={15} />
          {difference.toFixed(1)}
        </span>
      );
    }

    return (
      <span className="comparison-neutral">
        <Minus size={15} />
        0.0
      </span>
    );
  };

  return (
    <div className="history-layout">
      <Sidebar />

      <main className="history-main">
        {/* HEADER */}
        <header className="history-header">
          <div>
            <span className="history-eyebrow">
              ACADEMIC RECORDS
            </span>

            <h1>Prediction History</h1>

            <p>
              Review your previous predictions and track
              your academic performance over time.
            </p>
          </div>

          <div className="history-header-icon">
            <History size={29} />
          </div>
        </header>

        {/* STATISTICS */}
        <section className="history-stats">
          <div className="history-stat-card">
            <div className="history-stat-icon">
              <History size={21} />
            </div>

            <span>Total submissions</span>
            <strong>{summary.total}</strong>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon">
              <TrendingUp size={21} />
            </div>

            <span>Average prediction</span>

            <strong>
              {summary.average !== null
                ? `${summary.average.toFixed(1)}%`
                : "—"}
            </strong>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon">
              <Award size={21} />
            </div>

            <span>Best submission average</span>

            <strong>
              {summary.best !== null
                ? `${summary.best.toFixed(1)}%`
                : "—"}
            </strong>
          </div>
        </section>

        {/* PREDICTION COMPARISON */}
        {history.length >= 2 && (
          <section className="comparison-section">
            <div className="comparison-heading">
              <div className="comparison-heading-icon">
                <GitCompareArrows size={22} />
              </div>

              <div>
                <h2>Compare predictions</h2>
                <p>
                  Compare two submissions to understand
                  your academic progress.
                </p>
              </div>
            </div>

            {/* SELECT RECORDS */}
            <div className="comparison-selectors">
              <div className="comparison-field">
                <label htmlFor="comparison-first">
                  First prediction
                </label>

                <select
                  id="comparison-first"
                  value={comparisonIds.first}
                  onChange={(event) =>
                    handleComparisonChange(
                      "first",
                      event.target.value
                    )
                  }
                >
                  <option value="">Select a prediction</option>

                  {history.map((entry, index) => (
                    <option
                      key={getRecordId(entry, index)}
                      value={getRecordId(entry, index)}
                    >
                      Prediction #{history.length - index} —{" "}
                      {formatDate(entry.submittedAt)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="comparison-vs">VS</div>

              <div className="comparison-field">
                <label htmlFor="comparison-second">
                  Second prediction
                </label>

                <select
                  id="comparison-second"
                  value={comparisonIds.second}
                  onChange={(event) =>
                    handleComparisonChange(
                      "second",
                      event.target.value
                    )
                  }
                >
                  <option value="">Select a prediction</option>

                  {history.map((entry, index) => (
                    <option
                      key={getRecordId(entry, index)}
                      value={getRecordId(entry, index)}
                    >
                      Prediction #{history.length - index} —{" "}
                      {formatDate(entry.submittedAt)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {comparisonIds.first &&
              comparisonIds.first === comparisonIds.second && (
                <p className="comparison-error">
                  Please select two different predictions.
                </p>
              )}

            {/* COMPARISON RESULTS */}
            {comparison && (
              <div className="comparison-results">
                {/* SCORE CARDS */}
                <div className="comparison-overview">
                  <div className="comparison-score-card">
                    <span>First prediction</span>

                    <strong>
                      {comparison.firstAverage !== null
                        ? `${comparison.firstAverage.toFixed(1)}%`
                        : "—"}
                    </strong>

                    <small>
                      {formatDate(
                        comparison.first.submittedAt
                      )}
                    </small>
                  </div>

                  <div className="comparison-score-card">
                    <span>Second prediction</span>

                    <strong>
                      {comparison.secondAverage !== null
                        ? `${comparison.secondAverage.toFixed(1)}%`
                        : "—"}
                    </strong>

                    <small>
                      {formatDate(
                        comparison.second.submittedAt
                      )}
                    </small>
                  </div>

                  <div className="comparison-score-card comparison-difference-card">
                    <span>Overall difference</span>

                    <strong>
                      {comparison.difference !== null
                        ? `${
                            comparison.difference > 0
                              ? "+"
                              : ""
                          }${comparison.difference.toFixed(1)}%`
                        : "—"}
                    </strong>

                    <small>
                      {comparison.difference === null
                        ? "Not enough valid scores"
                        : comparison.difference > 0
                        ? "Improvement"
                        : comparison.difference < 0
                        ? "Decrease"
                        : "No change"}
                    </small>
                  </div>
                </div>

                {/* SUBJECT TABLE */}
                <div className="comparison-subject-heading">
                  <h3>Subject-wise comparison</h3>

                  <p>
                    Positive values mean the second prediction
                    is higher.
                  </p>
                </div>

                {comparison.subjects.length > 0 ? (
                  <div className="comparison-table-wrapper">
                    <table className="comparison-table">
                      <thead>
                        <tr>
                          <th>Subject</th>
                          <th>First</th>
                          <th>Second</th>
                          <th>Difference</th>
                        </tr>
                      </thead>

                      <tbody>
                        {comparison.subjects.map((subject) => (
                          <tr key={subject.name}>
                            <td>{subject.name}</td>

                            <td>
                              {subject.firstScore !== undefined
                                ? `${subject.firstScore.toFixed(1)}%`
                                : "—"}
                            </td>

                            <td>
                              {subject.secondScore !== undefined
                                ? `${subject.secondScore.toFixed(1)}%`
                                : "—"}
                            </td>

                            <td>
                              {renderDifference(
                                subject.difference
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="comparison-error">
                    No valid subject scores are available.
                  </p>
                )}

                {/* INSIGHT */}
                <div className="comparison-insight">
                  <Award size={19} />

                  <p>
                    {comparison.difference === null
                      ? "There are not enough valid scores to compare overall performance."
                      : comparison.difference > 0
                      ? `Your average predicted score increased by ${comparison.difference.toFixed(1)} percentage points in the second submission.`
                      : comparison.difference < 0
                      ? `Your average predicted score decreased by ${Math.abs(comparison.difference).toFixed(1)} percentage points in the second submission.`
                      : "Your average predicted score remained unchanged between these submissions."}
                  </p>
                </div>

                {/* VISUAL COMPARISON CHARTS */}
                <div className="comparison-charts">
                  {/* OVERALL PERFORMANCE */}
                  <div className="comparison-chart-card">
                    <h3>Overall performance comparison</h3>

                    <p>
                      Average predicted score across both
                      submissions.
                    </p>

                    {comparison.firstAverage !== null &&
                    comparison.secondAverage !== null ? (
                      <ResponsiveContainer
                        width="100%"
                        height={280}
                      >
                        <BarChart
                          data={comparison.overallChartData}
                          margin={{
                            top: 20,
                            right: 15,
                            left: 0,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />

                          <XAxis dataKey="name" />

                          <YAxis domain={[0, 100]} />

                          <Tooltip
                            formatter={(value) => [
                              `${Number(value).toFixed(1)}%`,
                              "Score",
                            ]}
                          />

                          <Legend />

                          <Bar
                            dataKey="first"
                            name="First prediction"
                            fill="#9278e8"
                            radius={[6, 6, 0, 0]}
                          />

                          <Bar
                            dataKey="second"
                            name="Second prediction"
                            fill="#4c9cdb"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="comparison-chart-empty">
                        Both submissions need valid scores to
                        display this chart.
                      </p>
                    )}
                  </div>

                  {/* SUBJECT PERFORMANCE */}
                  <div className="comparison-chart-card">
                    <h3>Subject-wise performance</h3>

                    <p>
                      Compare marks for subjects present in both
                      submissions.
                    </p>

                    {comparison.subjectChartData.length > 0 ? (
                      <ResponsiveContainer
                        width="100%"
                        height={Math.max(
                          280,
                          comparison.subjectChartData.length * 65
                        )}
                      >
                        <BarChart
                          data={comparison.subjectChartData}
                          layout="vertical"
                          margin={{
                            top: 10,
                            right: 25,
                            left: 15,
                            bottom: 10,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                          />

                          <XAxis
                            type="number"
                            domain={[0, 100]}
                          />

                          <YAxis
                            type="category"
                            dataKey="subject"
                            width={100}
                          />

                          <Tooltip
                            formatter={(value) => [
                              `${Number(value).toFixed(1)}%`,
                              "Score",
                            ]}
                          />

                          <Legend />

                          <Bar
                            dataKey="first"
                            name="First prediction"
                            fill="#9278e8"
                            radius={[0, 5, 5, 0]}
                          />

                          <Bar
                            dataKey="second"
                            name="Second prediction"
                            fill="#4c9cdb"
                            radius={[0, 5, 5, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="comparison-chart-empty">
                        No matching subjects with valid scores
                        are available.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* PREVIOUS SUBMISSIONS */}
        <section className="history-content">
          <div className="history-section-heading">
            <div>
              <h2>Previous submissions</h2>
              <p>Your saved prediction records</p>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                className="history-clear-button"
                onClick={clearHistory}
              >
                <Trash2 size={16} />
                Clear history
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="history-empty">
              <div className="history-empty-icon">
                <History size={34} />
              </div>

              <h3>No prediction history yet</h3>

              <p>
                Your successful prediction submissions will
                appear here automatically.
              </p>

              <Link
                to="/prediction"
                className="history-action-button"
              >
                Create your first prediction
                <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="history-list">
              {history.map((entry, index) => {
                const subjects = Array.isArray(entry.subjects)
                  ? entry.subjects
                  : [];

                const scores = getValidScores(subjects);
                const average = calculateAverage(scores);

                const recordId = getRecordId(entry, index);

                return (
                  <article
                    className="history-record"
                    key={recordId}
                  >
                    <div className="history-record-top">
                      <div className="history-record-icon">
                        <BookOpen size={21} />
                      </div>

                      <div className="history-record-info">
                        <h3>
                          Prediction #{history.length - index}
                        </h3>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(entry.submittedAt)}
                        </span>
                      </div>

                      <div className="history-record-score">
                        <strong>
                          {average !== null
                            ? `${average.toFixed(1)}%`
                            : "—"}
                        </strong>

                        <span>Average predicted score</span>
                      </div>
                    </div>

                    <div className="history-record-details">
                      <span>
                        {subjects.length}{" "}
                        {subjects.length === 1
                          ? "subject"
                          : "subjects"}
                      </span>

                      {average !== null && (
                        <span className="history-grade">
                          Grade {getGrade(average)}
                        </span>
                      )}
                    </div>

                    <div className="history-subjects">
                      {subjects.map((subject, subjectIndex) => {
                        const score = Number(
                          subject.prediction?.estimatedTotal
                        );

                        const validScore =
                          Number.isFinite(score) &&
                          score >= 0 &&
                          score <= 100;

                        return (
                          <div
                            className="history-subject-row"
                            key={
                              subject.id ||
                              `${subject.name}-${subjectIndex}`
                            }
                          >
                            <span>
                              {formatSubjectName(subject.name)}
                            </span>

                            <strong>
                              {validScore
                                ? `${score.toFixed(1)} / 100`
                                : "No prediction"}
                            </strong>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* DISCLAIMER */}
        <div className="history-disclaimer">
          <AlertCircle size={17} />

          <p>
            Historical predictions are stored locally in this
            browser. Estimates are experimental and use
            synthetic demonstration data.
          </p>
        </div>

        <footer className="history-footer">
          ExamIQ · Academic Performance Platform
        </footer>
      </main>
    </div>
  );
}

export default HistoryPage;
