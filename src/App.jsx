import { useState } from "react";
import "./App.css";
import Auth from "./Auth";
import SupabaseTest from "./SupabaseTest";
import Discover from "./Discover";
import FriendRequests from "./FriendRequests";

function App() {
  const [showAuth, setShowAuth] = useState(() => {
    return (
      window.location.hash.includes("type=recovery") ||
      window.location.search.includes("reset-password=true") ||
      window.location.search.includes("code=")
    );
  });

  const [authMode, setAuthMode] = useState("login");
  const [showDiscover, setShowDiscover] = useState(false);
  const [showRequests, setShowRequests] = useState(false);

  const interests = [
    {
      icon: "💻",
      name: "Coders",
      count: "Connect with coders worldwide",
    },
    {
      icon: "🎮",
      name: "Gamers",
      count: "Meet gaming friends worldwide",
    },
  ];

  const countries = [
    ["🇮🇳", "India"],
    ["🇺🇸", "USA"],
    ["🇫🇷", "France"],
    ["🇯🇵", "Japan"],
    ["🇷🇺", "Russia"],
    ["🇨🇳", "China"],
    ["🇩🇪", "Germany"],
    ["🇨🇦", "Canada"],
    ["🇧🇷", "Brazil"],
    ["🇰🇷", "South Korea"],
    ["🇦🇺", "Australia"],
    ["🇦🇪", "UAE"],
    ["🇸🇬", "Singapore"],
    ["🇮🇹", "Italy"],
    ["🇬🇧", "UK"],
  ];

  if (showAuth) {
    return (
      <Auth
        initialMode={authMode}
        onBack={() => {
          setShowAuth(false);
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }}
      />
    );
  }

  if (showDiscover) {
    return <Discover />;
  }

  if (showRequests) {
    return <FriendRequests />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="logo" href="#">
          🌍 GlobeTalk<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#discover">Discover</a>
          <a href="#how">How it works</a>

          <button
            className="login-btn"
            onClick={() => setShowDiscover(true)}
          >
            Connect World
          </button>

          <button
            className="login-btn"
            onClick={() => setShowRequests(true)}
          >
            Friend Requests
          </button>
        </div>

        <div className="nav-actions">
          <button
            className="login-btn"
            onClick={() => {
              setAuthMode("login");
              setShowAuth(true);
            }}
          >
            Log in
          </button>

          <button
            className="signup-btn"
            onClick={() => {
              setAuthMode("signup");
              setShowAuth(true);
            }}
          >
            Sign up free
          </button>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="announcement">
              ✨ Meet the world. Break language barriers.
            </div>

            <h1>
              One world.
              <br />
              <span>Every language.</span>
            </h1>

            <p className="hero-description">
              Meet gamers and coders from around the world.
              Share your interests and chat freely. AI translates
              your messages so language never comes between you.
            </p>

            <div className="hero-actions">
              <button
                className="primary-btn"
                onClick={() => {
                  setAuthMode("signup");
                  setShowAuth(true);
                }}
              >
                Get started free <span>→</span>
              </button>

              <a className="secondary-btn" href="#how">
                Explore how it works
              </a>
            </div>

            <div className="language-info">
              <span>🇮🇳 Hindi</span>
              <span className="language-arrow">↔</span>
              <span>🇬🇧 English</span>
              <span className="ai-label">AI Translation</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="globe-circle globe-stage">
              <div className="globe">🌍</div>

              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>

              <div className="country-orbit">
                {countries.map((country, index) => (
                  <div
                    className="country-orbit-item"
                    key={country[1]}
                    style={{
                      "--angle": `${index * 24}deg`,
                    }}
                  >
                    <div className="country-pill">
                      <span>{country[0]}</span>
                      <span>{country[1]}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="floating-card card-world">
                ✨ One world
              </div>
            </div>
          </div>
        </section>

        <section className="discover" id="discover">
          <div className="section-heading">
            <span className="eyebrow">YOUR WORLD AWAITS</span>
            <h2>Find your people.</h2>
            <p>Connect with people who love what you love.</p>
          </div>

          <div className="interest-grid">
            {interests.map((item) => (
              <div className="interest-card" key={item.name}>
                <div className="interest-icon">{item.icon}</div>
                <h3>{item.name}</h3>
                <p>{item.count}</p>
                <span className="card-arrow">→</span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              className="primary-btn"
              onClick={() => setShowDiscover(true)}
            >
              Explore Connect World →
            </button>
          </div>
        </section>

        <section className="how-section" id="how">
          <span className="eyebrow">SIMPLE BY DESIGN</span>
          <h2>Talk naturally. Connect globally.</h2>
          <p>
            You write in Hindi. Your friend reads in English.
            Their reply comes back in Hindi.
          </p>
        </section>

        <section style={{ padding: "30px 20px", textAlign: "center" }}>
          <SupabaseTest />
        </section>
      </main>

      <footer>
        <a className="logo" href="#">
          🌍 GlobeTalk<span>.</span>
        </a>
        <p>Bringing the world closer, one conversation at a time.</p>
        <small>© 2026 GlobeTalk. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;