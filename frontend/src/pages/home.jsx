
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  GraduationCap,
  ClipboardCheck,
  CalendarCheck,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

import "../App.css";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-powered prediction",
    description:
      "Estimate your final examination performance using your academic records and machine learning.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Performance analytics",
    description:
      "Understand your academic progress with clear scores, insights and visual reports.",
  },
  {
    icon: CalendarCheck,
    title: "Attendance insights",
    description:
      "Include attendance in your academic profile to get a more informed prediction.",
  },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const goToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });

    setMenuOpen(false);
  };

  const goToDashboard = () => {
    setMenuOpen(false);
    navigate("/dashboard");
  };

  const goToPrediction = () => {
    setMenuOpen(false);
    navigate("/prediction");
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">

        <button
          className="brand"
          onClick={() => goToSection("home")}
          aria-label="ExamIQ home"
        >
          <span className="brand-icon">
            <GraduationCap size={23} />
          </span>

          <span>
            Exam<span className="brand-accent">IQ</span>
          </span>
        </button>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>

          <button onClick={() => goToSection("home")}>
            Home
          </button>

          <button onClick={() => goToSection("features")}>
            Features
          </button>

          <Link
            to="/dashboard"
            className="nav-route"
            onClick={() => setMenuOpen(false)}
          >
            Dashboard
          </Link>

          <Link
            to="/prediction"
            className="nav-route"
            onClick={() => setMenuOpen(false)}
          >
            Prediction
          </Link>

          <button
            className="nav-cta"
            onClick={goToDashboard}
          >
            Get started
            <ArrowRight size={16} />
          </button>

        </nav>
      </header>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="hero-content">

            <motion.div
              className="eyebrow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles size={15} />
              SMARTER ACADEMIC PLANNING
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              Your exams.
              <br />
              Your potential.
              <br />
              <span>Predicted smarter.</span>
            </motion.h1>

            <motion.p
              className="hero-description"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Take control of your academic journey. ExamIQ uses machine
              learning to help you estimate your final exam performance
              from your internal marks, assignments, quizzes and attendance.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >

              <button
                className="primary-button"
                onClick={goToPrediction}
              >
                Predict my performance
                <ArrowRight size={18} />
              </button>

              <button
                className="secondary-button"
                onClick={() => goToSection("features")}
              >
                Explore features
              </button>

            </motion.div>

            <div className="hero-note">
              <ShieldCheck size={16} />
              Built for academic insights and smarter preparation
            </div>

          </div>

          {/* HERO PREVIEW */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.3 }}
          >

            <div className="visual-orb orb-one" />
            <div className="visual-orb orb-two" />

            <div className="preview-card">

              <div className="preview-top">
                <div>
                  <span className="preview-label">
                    ACADEMIC OVERVIEW
                  </span>
                  <h3>Your progress matters.</h3>
                </div>

                <span className="preview-icon">
                  <BrainCircuit size={23} />
                </span>
              </div>

              <div className="preview-score">

                <div>
                  <span className="preview-label">
                    SAMPLE OVERALL SCORE
                  </span>

                  <div className="score-number">
                    81<span>/100</span>
                  </div>
                </div>

                <div className="score-circle">
                  <span>81%</span>
                </div>

              </div>

              <div className="preview-divider" />

              <div className="preview-stat">
                <span>Internal assessment</span>
                <strong>41 / 50</strong>
              </div>

              <div className="progress-track">
                <div className="progress-fill internal-fill" />
              </div>

              <div className="preview-stat">
                <span>Predicted final contribution</span>
                <strong>40 / 50</strong>
              </div>

              <div className="progress-track">
                <div className="progress-fill final-fill" />
              </div>

              <div className="preview-footer">
                <Sparkles size={16} />
                Example dashboard preview — not a real prediction
              </div>

            </div>

            <div className="floating-chip chip-top">
              <BrainCircuit size={18} />
              <span>Machine learning</span>
            </div>

            <div className="floating-chip chip-bottom">
              <ChartNoAxesCombined size={18} />
              <span>Academic insights</span>
            </div>

          </motion.div>
        </section>

        {/* FEATURES SECTION */}
        <section className="features-section" id="features">

          <div className="section-heading">
            <span className="section-tag">
              WHAT EXAMIQ OFFERS
            </span>

            <h2>Make every mark count.</h2>

            <p>
              Understand where you stand today and make more informed
              decisions about your academic preparation.
            </p>
          </div>

          <div className="feature-grid">

            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.article
                  className="feature-card"
                  key={feature.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.12,
                  }}
                >

                  <div className="feature-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                  <span className="feature-number">
                    0{index + 1}
                  </span>

                </motion.article>
              );
            })}

          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="about-section" id="about">

          <div className="about-icon">
            <ClipboardCheck size={30} />
          </div>

          <div>
            <span className="section-tag">
              OUR PURPOSE
            </span>

            <h2>More than just a marks calculator.</h2>

            <p>
              ExamIQ is being developed as an academic decision-support
              system. It combines student assessment data with machine
              learning to estimate final examination marks and present
              useful performance insights.
            </p>
          </div>

        </section>

        {/* GET STARTED SECTION */}
        <section className="start-section" id="marks">

          <div className="start-card">

            <span className="section-tag">
              YOUR JOURNEY STARTS HERE
            </span>

            <h2>Ready to explore your potential?</h2>

            <p>
              Enter your academic details and explore your estimated
              examination performance.
            </p>

            <button
              className="primary-button"
              onClick={goToPrediction}
            >
              Start prediction
              <ArrowRight size={18} />
            </button>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <button
          className="brand footer-brand"
          onClick={() => goToSection("home")}
        >
          <span className="brand-icon">
            <GraduationCap size={20} />
          </span>

          <span>
            Exam<span className="brand-accent">IQ</span>
          </span>
        </button>

        <p>Making academic insights more accessible.</p>

        <span>© 2026 ExamIQ</span>

      </footer>

    </div>
  );
}

export default App;
