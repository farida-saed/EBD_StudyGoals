
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  UserRound,
  CheckCircle2,
  ClipboardList,
  Clock3,
  GraduationCap,
  NotebookPen,
  ArrowUpRight,
  Check,
  Star,
  Heart,
} from "lucide-react";

import "../App.css";
import "../Auth.css";

const features = [
  {
    icon: CheckCircle2,
    title: "My Tasks",
    description: "Keep your to-do list under control.",
    color: "peach",
    number: "01",
  },
  {
    icon: ClipboardList,
    title: "Assignments",
    description: "Never lose track of a deadline.",
    color: "lavender",
    number: "02",
  },
  {
    icon: Clock3,
    title: "Study Sessions",
    description: "Make every study hour count.",
    color: "mint",
    number: "03",
  },
  {
    icon: GraduationCap,
    title: "Exam Planner",
    description: "Stay one step ahead of exam day.",
    color: "yellow",
    number: "04",
  },
  {
    icon: NotebookPen,
    title: "Study Notes",
    description: "All your ideas, neatly organized.",
    color: "blue",
    number: "05",
  },
  {
    icon: UserRound,
    title: "My Account",
    description: "Your own personalized study space.",
    color: "pink",
    number: "06",
  },
];

function Home({ user = null, onLogout }) {
  const navigate = useNavigate();

  const openFeature = (title) => {
    if (!user) {
      navigate("/login");
      return;
    }

   const routes = {
  "My Tasks": "/tasks",
  "Assignments": "/assignments",
  "Study Sessions": "/study-schedule",
  "Exam Planner": "/exam-planner",
  "Study Notes": "/study-notes",
};

    if (routes[title]) {
      navigate(routes[title]);
    } else if (title === "My Account") {
      document
        .getElementById("account")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.alert(`${title} is not connected to a page yet.`);
    }
  };

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const initials = user
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    : "SP";

  const currentDay = (today.getDay() + 6) % 7;

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">SP</div>

          <div>
            <h1 id="project-name">Student Planner</h1>
            <span>YOUR STUDY SPACE</span>
          </div>
        </div>

        <div className="sidebar-heading">WORKSPACE</div>

        <nav className="navigation">

          <a className="nav-link active" href="#home">
            <span><LayoutDashboard size={20} /></span>
            Overview
          </a>

          <a className="nav-link" href="#features">
            <span><BookOpen size={20} /></span>
            My Planner
          </a>

          <a className="nav-link" href="#week">
            <span><CalendarDays size={20} /></span>
            This Week
          </a>

          {user ? (
            <a className="nav-link" href="#account">
              <span><UserRound size={20} /></span>
              My Account
            </a>
          ) : (
            <Link className="nav-link" to="/login">
              <span><UserRound size={20} /></span>
              Log in
            </Link>
          )}

        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-illustration">
            <Sparkles size={45} />
          </div>

          <p>A little progress every day adds up.</p>
          <span>YOU'VE GOT THIS!</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content" id="home">

        {/* TOP BAR */}

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Overview
          </div>

          <div className="topbar-right">

            <span className="today-date">
              {formattedDate}
            </span>

            {user ? (
              <>
                <div className="avatar" title={user.name}>
                  {initials}
                </div>

                <button
                  className="auth-logout"
                  onClick={onLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="auth-actions">

                <Link to="/login" className="auth-login-link">
                  Log in
                </Link>

                <Link to="/register" className="auth-register-link">
                  Sign up
                </Link>

              </div>
            )}

          </div>
        </header>

        <div className="page-content">

          {/* PAGE HEADING */}

          <div className="page-heading">
            <div>

              <span className="eyebrow">
                YOUR ACADEMIC DASHBOARD
              </span>

              <h2>
                {user
                  ? `Welcome, ${user.name}`
                  : "Make today count"}

                <span className="dot">.</span>
              </h2>

              <p>
                {user
                  ? "Ready to make progress on your goals today?"
                  : "One place for everything on your academic journey."}
              </p>

            </div>

            <div className="heading-decoration">
              <Sparkles size={48} />
            </div>
          </div>

          {/* WELCOME BANNER */}

          <section className="welcome-banner">

            <div className="welcome-copy">

              <span className="welcome-tag">
                <Sparkles size={13} />
                YOUR STUDY COMPANION
              </span>

              <h2>
                Big goals start with
                <br />
                small steps.
              </h2>

              <p>
                Plan your days, organize your deadlines,
                and make room for what matters.
              </p>

              {user ? (
                <a
                  href="#features"
                  className="explore-button"
                >
                  Explore your workspace
                  <ArrowUpRight size={17} />
                </a>
              ) : (
                <Link
                  to="/register"
                  className="explore-button"
                >
                  Create your study space
                  <ArrowUpRight size={17} />
                </Link>
              )}

            </div>

            {/* CSS ILLUSTRATION */}

            <div className="welcome-art" aria-hidden="true">

              <div className="art-circle"></div>

              <div className="art-card card-back"></div>

              <div className="art-card card-front">
                <div className="art-line long"></div>
                <div className="art-line short"></div>

                <div className="art-check">
                  <Check size={29} />
                </div>

                <div className="art-line medium"></div>
              </div>

              <span className="art-star star-one">
                <Sparkles size={35} />
              </span>

              <span className="art-star star-two">
                <Star size={29} />
              </span>

            </div>

          </section>

          {/* FEATURE CARDS */}

          <section className="workspace-section" id="features">

            <div className="section-heading">

              <div>
                <span className="eyebrow">
                  EVERYTHING IN ONE PLACE
                </span>

                <h2>
                  Your workspace <span>✦</span>
                </h2>
              </div>

              <span className="section-count">
                06 SPACES
              </span>

            </div>

            <div className="feature-grid">

              {features.map((feature) => {
                const FeatureIcon = feature.icon;

                return (
                  <article
                    className={`feature-card ${feature.color}`}
                    key={feature.title}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${feature.title}`}
                    style={{ cursor: "pointer" }}
                    onClick={() => openFeature(feature.title)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        openFeature(feature.title);
                      }
                    }}
                  >

                    <div className="card-top">

                      <span className="feature-icon">
                        <FeatureIcon size={23} strokeWidth={1.8} />
                      </span>

                      <span className="feature-number">
                        {feature.number}
                      </span>

                    </div>

                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>

                    <span className="card-arrow" aria-hidden="true">
                      <ArrowUpRight size={22} />
                    </span>

                  </article>
                );
              })}

            </div>

          </section>

          {/* WEEKLY SECTION */}

          <section className="bottom-section" id="week">

            <div className="weekly-card">

              <div className="weekly-header">

                <div>
                  <span className="eyebrow">
                    STAY CONSISTENT
                  </span>

                  <h3>One day at a time.</h3>
                </div>

                <span className="weekly-symbol">
                  <CalendarDays size={27} />
                </span>

              </div>

              <p>
                A fresh week is a fresh opportunity to learn
                something new.
              </p>

              <div className="week-days">

                {["M", "T", "W", "T", "F", "S", "S"].map(
                  (day, index) => (
                    <div className="week-day" key={index}>

                      <span>{day}</span>

                      <div
                        className={
                          index === currentDay
                            ? "day-dot highlighted"
                            : "day-dot"
                        }
                      >
                        {index === currentDay && (
                          <Check size={15} />
                        )}
                      </div>

                    </div>
                  )
                )}

              </div>

              <span className="preview-note">
                Current day of the week
              </span>

            </div>

            <div className="quote-card">
              <span className="quote-mark">“</span>

              <h3>Progress, not perfection.</h3>

              <p>
                Your future self will thank you for the
                effort you put in today.
              </p>

              <span className="quote-decoration">
                <Sparkles size={22} />
              </span>

            </div>

          </section>

          {/* ACCOUNT SECTION */}

          {user && (
            <section
              className="workspace-section"
              id="account"
            >

              <div className="section-heading">

                <div>
                  <span className="eyebrow">
                    YOUR PERSONAL SPACE
                  </span>

                  <h2>
                    My Account <span>✦</span>
                  </h2>
                </div>

              </div>

              <div className="weekly-card">

                <div className="weekly-header">

                  <div>
                    <span className="eyebrow">
                      ACCOUNT INFORMATION
                    </span>

                    <h3>{user.name}</h3>
                  </div>

                  <div className="avatar">
                    {initials}
                  </div>

                </div>

                <p>
                  <strong>Email address:</strong>{" "}
                  {user.email}
                </p>

                <p>
                  <strong>Member since:</strong>{" "}
                  {new Date(user.createdAt).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>

                <button
                  className="auth-logout"
                  onClick={onLogout}
                >
                  Log out of your account
                </button>

              </div>

            </section>
          )}

          {/* FOOTER */}

          <footer className="footer">
            <span>© 2026 Student Planner</span>

            <span>
              Made for students, by students.{" "}
              <Heart size={13} />
            </span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Home;
