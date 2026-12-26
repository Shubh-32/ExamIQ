
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

import Home from "./pages/home";
import Dashboard from "./pages/Dashboard";
import Prediction from "./pages/Prediction";
import PredictionResults from "./pages/PredictionResults";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import HistoryPage from "./pages/History";
import SettingsPage from "./pages/Settings";

// ==========================================
// SCROLL TO TOP
// ==========================================

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
}

// ==========================================
// ANIMATED ROUTES
// ==========================================

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{
            opacity: 0,
            y: 14,
            scale: 0.99,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: -10,
            scale: 0.99,
          }}
          transition={{
            duration: 0.35,
            ease: [0.22, 1, 0, 1],
          }}
          className="page-transition"
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/profile" element={<Profile />} />

            <Route path="/prediction" element={<Prediction />} />

            <Route
              path="/prediction-results"
              element={<PredictionResults />}
            />

            <Route path="/analytics" element={<Analytics />} />

            <Route path="/history" element={<HistoryPage />} />

            <Route path="/settings" element={<SettingsPage />} />

            <Route path="*" element={<Home />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
