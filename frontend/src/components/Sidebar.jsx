
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  GraduationCap,
  LayoutDashboard,
  BrainCircuit,
  ChartNoAxesCombined,
  Settings,
  Menu,
  ChevronLeft,
  Home,
  UserRound,
  History,
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {
  const [expanded, setExpanded] = useState(false);

  const [studentName, setStudentName] = useState(() => {
    try {
      const saved = localStorage.getItem("examiqStudentProfile");
      return saved ? JSON.parse(saved).name || "" : "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    const updateStudentName = () => {
      try {
        const saved = localStorage.getItem("examiqStudentProfile");
        const profile = saved ? JSON.parse(saved) : {};
        setStudentName(profile.name || "");
      } catch {
        setStudentName("");
      }
    };

    window.addEventListener("storage", updateStudentName);
    window.addEventListener("focus", updateStudentName);

    return () => {
      window.removeEventListener("storage", updateStudentName);
      window.removeEventListener("focus", updateStudentName);
    };
  }, []);

  const displayName = studentName.trim() || "Student";
  const initial = displayName.charAt(0).toUpperCase();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Student Profile", path: "/profile", icon: UserRound },
    { name: "Prediction", path: "/prediction", icon: BrainCircuit },
    { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
    { name: "Prediction History", path: "/history", icon: History },
  ];

  const labelVariants = {
    hidden: { opacity: 0, x: -8 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  };

  function Label({ children }) {
    return (
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.span
            className="sidebar-text"
            variants={labelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    );
  }

  const toggleSidebar = () => {
    setExpanded((previous) => !previous);
  };

  return (
    <motion.aside
      className={`sidebar ${expanded ? "expanded" : "collapsed"}`}
      animate={{ width: expanded ? 248 : 76 }}
      transition={{
        type: "spring",
        stiffness: 240,
        damping: 28,
        mass: 0.8,
      }}
    >
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <GraduationCap size={23} strokeWidth={2} />
        </div>

        <Label>
          <span className="sidebar-brand-name">
            Exam<span>IQ</span>
          </span>
        </Label>

        <button
          type="button"
          className="collapse-button"
          onClick={toggleSidebar}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={expanded}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          {expanded ? <ChevronLeft size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <div className="sidebar-profile">
        <div className="profile-avatar">{initial}</div>

        <Label>
          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>Academic account</span>
          </div>
        </Label>
      </div>

      <div className="sidebar-label">
        <Label>WORKSPACE</Label>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              title={!expanded ? link.name : undefined}
            >
              <Icon size={21} strokeWidth={1.9} />
              <Label>{link.name}</Label>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          title={!expanded ? "Home" : undefined}
        >
          <Home size={21} strokeWidth={1.9} />
          <Label>Home</Label>
        </NavLink>

        {/* SETTINGS NAVIGATION */}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          title={!expanded ? "Settings" : undefined}
        >
          <Settings size={21} strokeWidth={1.9} />
          <Label>Settings</Label>
        </NavLink>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">
            <ChartNoAxesCombined size={19} />
          </div>

          <Label>
            <div className="sidebar-footer-info">
              <strong>ExamIQ</strong>
              <span>Academic insights</span>
            </div>
          </Label>
        </div>
      </div>
    </motion.aside>
  );
}

export default Sidebar;
