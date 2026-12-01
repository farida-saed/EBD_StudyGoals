import { useState } from "react";
import "./App.css";
import ExamPlanner from "./components/ExamPlanner";
import AssignmentTracker from "./components/AssignmentTracker";

const features = [
  {
    icon: "âœ“",
    title: "My Tasks",
    description: "Keep your to-do list under control.",
    color: "peach",
    number: "01"
  },
  {
    icon: "âœ¦",
    title: "Assignments",
    description: "Never lose track of a deadline.",
    color: "lavender",
    number: "02"
  },
  {
    icon: "â—·",
    title: "Study Sessions",
    description: "Make every study hour count.",
    color: "mint",
    number: "03"
  },
  {
    icon: "â–¤",
    title: "Exam Planner",
    description: "Stay one step ahead of exam day.",
    color: "yellow",
    number: "04"
  },
  {
    icon: "âœŽ",
    title: "Study Notes",
    description: "All your ideas, neatly organized.",
    color: "blue",
    number: "05"
  },
  {
    icon: "â™™",
    title: "My Account",
    description: "Your own personalized study space.",
    color: "pink",
    number: "06"
  }
];

function App() {
  const [activePage, setActivePage] = useState("overview");
  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">âœ³</div>
          <div>
            <h1 id="project-name">Student Planner</h1>
            <span>YOUR STUDY SPACE</span>
          </div>
        </div>

        <div className="sidebar-heading">WORKSPACE</div>

        <nav className="navigation">
          <a
            className={`nav-link ${activePage === "overview" ? "active" : ""}`}
            href="#home"
            onClick={() => setActivePage("overview")}
          >
            <span>â—«</span> Overview
          </a>
          <a
            className="nav-link"
            href="#features"
            onClick={() => setActivePage("overview")}
          >
            <span>âœ“</span> My Planner
          </a>
          <a
            className="nav-link"
            href="#week"
            onClick={() => setActivePage("overview")}
          >
            <span>â–¦</span> This Week
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-illustration">âœ¦</div>
          <p>A little progress every day adds up.</p>
          <span>YOU'VE GOT THIS!</span>
        </div>
      </aside>

      <main className="main-content" id="home">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>{" "}
            {activePage === "exam-planner" ? "Exam Planner" : activePage === "assignments" ? "Assignments" : "Overview"}
          </div>
          <div className="topbar-right">
            <span className="today-date">{formattedDate}</span>
            <div className="avatar">SP</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "exam-planner" ? (
            <ExamPlanner onBack={() => setActivePage("overview")} />
          ) : activePage === "assignments" ? (
            <AssignmentTracker onBack={() => setActivePage("overview")} />
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">YOUR ACADEMIC DASHBOARD</span>
                  <h2>Make today count<span className="dot">.</span></h2>
                  <p>One place for everything on your academic journey.</p>
                </div>
                <div className="heading-decoration">âœ³</div>
              </div>

              <section className="welcome-banner">
                <div className="welcome-copy">
                  <span className="welcome-tag">âœ¦ YOUR STUDY COMPANION</span>
                  <h2>Big goals start with<br />small steps.</h2>
                  <p>
                    Plan your days, organize your deadlines,
                    and make room for what matters.
                  </p>
                  <a href="#features" className="explore-button">
                    Explore your workspace <span>â†—</span>
                  </a>
                </div>

                <div className="welcome-art" aria-hidden="true">
                  <div className="art-circle"></div>
                  <div className="art-card card-back"></div>
                  <div className="art-card card-front">
                    <div className="art-line long"></div>
                    <div className="art-line short"></div>
                    <div className="art-check">âœ“</div>
                    <div className="art-line medium"></div>
                  </div>
                  <span className="art-star star-one">âœ¦</span>
                  <span className="art-star star-two">âœ³</span>
                </div>
              </section>

              <section className="workspace-section" id="features">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">EVERYTHING IN ONE PLACE</span>
                    <h2>Your workspace <span>âœ³</span></h2>
                  </div>
                  <span className="section-count">06 SPACES</span>
                </div>

                <div className="feature-grid">
                  {features.map((feature) => (
                    <article
                      className={`feature-card ${feature.color}`}
                      key={feature.title}
                      onClick={() => {
                        if (feature.title === "Assignments") {
                          setActivePage("assignments");
                        } else if (feature.title === "Exam Planner") {
                          setActivePage("exam-planner");
                        }
                      }}
                      style={{
                        cursor:
                          (feature.title === "Exam Planner" || feature.title === "Assignments") ? "pointer" : "default"
                      }}
                    >
                      <div className="card-top">
                        <span className="feature-icon">{feature.icon}</span>
                        <span className="feature-number">{feature.number}</span>
                      </div>
                      <div>
                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>
                      </div>
                      <span className="card-arrow" aria-hidden="true">â†—</span>
                    </article>
                  ))}
                </div>
              </section>

              <section className="bottom-section" id="week">
                <div className="weekly-card">
                  <div className="weekly-header">
                    <div>
                      <span className="eyebrow">STAY CONSISTENT</span>
                      <h3>One day at a time.</h3>
                    </div>
                    <span className="weekly-symbol">âœ³</span>
                  </div>
                  <p>
                    A fresh week is a fresh opportunity to learn
                    something new.
                  </p>
                  <div className="week-days">
                    {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                      <div className="week-day" key={index}>
                        <span>{day}</span>
                        <div className={index === 2 ? "day-dot highlighted" : "day-dot"}>
                          {index === 2 ? "âœ¦" : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                  <span className="preview-note">Weekly planning preview</span>
                </div>

                <div className="quote-card">
                  <span className="quote-mark">â€œ</span>
                  <h3>Progress, not perfection.</h3>
                  <p>
                    Your future self will thank you for the
                    effort you put in today.
                  </p>
                  <span className="quote-decoration">âœ¦ âœ³ âœ¦</span>
                </div>
              </section>

              <footer className="footer">
                <span>Â© 2026 Student Planner</span>
                <span>Made for students, by students. â™¡</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
