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

  const openSignup = () => {
    setAuthMode("signup");
    setShowAuth(true);
  };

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
    { name: "India", code: "in" },
    { name: "USA", code: "us" },
    { name: "France", code: "fr" },
    { name: "Japan", code: "jp" },
    { name: "Russia", code: "ru" },
    { name: "China", code: "cn" },
    { name: "Germany", code: "de" },
    { name: "Canada", code: "ca" },
    { name: "Brazil", code: "br" },
    { name: "South Korea", code: "kr" },
    { name: "Australia", code: "au" },
    { name: "UAE", code: "ae" },
    { name: "Singapore", code: "sg" },
    { name: "Italy", code: "it" },
    { name: "UK", code: "gb" },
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
          <a href="#founding-explorer">Founders</a>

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

          <button className="signup-btn" onClick={openSignup}>
            Sign up free
          </button>
        </div>
      </nav>

      <main>
        {/* HERO SECTION */}

        <section className="hero">
          <div className="hero-content">
            <div className="announcement">
              ✨ Meet the world. Break language barriers.
            </div>

            <h1>
              One World.
              <br />
              <span>Every Language.</span>
            </h1>

            <p className="hero-description">
              Connect with gamers and coders worldwide.
              <br />
              Write in your language. They read in theirs.
            </p>

            <p className="hero-tagline">
              🌍 Make a friend in another country in under 60 seconds.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={openSignup}>
                Join Beta <span>→</span>
              </button>
            </div>

            <div className="language-info">
              <span>🇮🇳 Hindi</span>
              <span className="language-arrow">↔</span>
              <span>🇬🇧 English</span>
              <span className="ai-label">AI Translation</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="globe-stage">
              <div className="globe-glow"></div>

              <div className="earth-globe">
                <div className="earth-surface">🌍</div>
              </div>

              <div className="earth-orbit earth-orbit-one"></div>
              <div className="earth-orbit earth-orbit-two"></div>

              <div className="country-labels">
                {countries.map((country, index) => (
                  <div
                    className={`country-label country-position-${index + 1}`}
                    key={country.code}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${country.code}.png`}
                      srcSet={`https://flagcdn.com/w80/${country.code}.png 2x`}
                      alt={`${country.name} flag`}
                    />
                    <span>{country.name}</span>
                  </div>
                ))}
              </div>

              <div className="floating-card card-world">
                ✨ One world
              </div>
            </div>
          </div>
        </section>

        {/* AI TRANSLATION DEMO */}

        <section className="translation-demo" id="how">
          <div className="demo-heading">
            <span className="eyebrow">MEET ATLAS AI</span>
            <h2>One message. Two languages.</h2>
            <p>
              See how GlobeTalk brings people closer,
              no matter which language they speak.
            </p>
          </div>

          <div className="demo-box">
            <div className="demo-person">
              <div className="demo-person-heading">
                <span className="demo-avatar">🇮🇳</span>
                <div>
                  <h3>Aman</h3>
                  <span>India · Original message</span>
                </div>
              </div>

              <div className="demo-message">
                Namaste dost! Tum kaun sa game khelte ho?
              </div>
              <span className="demo-language">HINGLISH</span>
            </div>

            <div className="atlas-connector">
              <div className="atlas-line"></div>
              <div className="atlas-icon">🤖</div>
              <h3>Atlas AI</h3>
              <p>Instant AI Translation</p>
              <div className="atlas-line"></div>
            </div>

            <div className="demo-person">
              <div className="demo-person-heading">
                <span className="demo-avatar">🇺🇸</span>
                <div>
                  <h3>Mike</h3>
                  <span>USA · Translated message</span>
                </div>
              </div>

              <div className="demo-message translated-message">
                Hello friend! What game do you play?
              </div>
              <span className="demo-language">ENGLISH</span>
            </div>

            <div className="demo-footer">
              <span>✨</span>
              Same meaning. Different languages.
            </div>
          </div>
        </section>

        {/* FOUNDING EXPLORER PROGRAM */}

        <section className="founder-section" id="founding-explorer">
          <div className="founder-heading">
            <span className="eyebrow">BE PART OF HISTORY</span>

            <h2>
              ⭐ Founding Explorer
              <br />
              <span>Become a pioneer.</span>
            </h2>

            <p>
              Join the first 100 explorers helping build a world
              without language barriers.
            </p>
          </div>

          <div className="founder-invitation">
            <div className="founder-star">⭐</div>

            <span className="founder-exclusive">
              EXCLUSIVE FOUNDING PROGRAM
            </span>

            <h3>Only the first 100.</h3>

            <p>
              Be among the earliest members of GlobeTalk.
              Get a special identity in our growing global community.
            </p>

            <div className="founder-limit">
              <span>FOUNDING MEMBERS</span>
              <strong>100</strong>
              <small>Limited founding positions</small>
            </div>

            <button className="founder-join-btn" onClick={openSignup}>
              Become a Founding Explorer →
            </button>

            <small className="founder-note">
              Sign up to join the GlobeTalk community.
            </small>
          </div>

          {/* MEMBERSHIP CARD PREVIEW */}

          <div className="founder-card-section">
            <div className="founder-card-heading">
              <span className="eyebrow">YOUR EXCLUSIVE IDENTITY</span>
              <h2>Founding Explorer Card</h2>
              <p>A special membership identity for early explorers.</p>
            </div>

            <div className="founder-membership-card">
              <div className="membership-card-top">
                <span>🌍 GLOBETALK</span>
                <strong>⭐ GOLD</strong>
              </div>

              <div className="membership-card-center">
                <div className="membership-card-star">✦</div>
                <h3>YOUR NAME</h3>
                <span>FOUNDING EXPLORER</span>
                <strong>MEMBER #---</strong>
                <p>ONE OF GLOBETALK'S FIRST 100 MEMBERS</p>
              </div>

              <div className="membership-card-bottom">
                <span>GLOBAL COMMUNITY</span>
                <span>SINCE 2026</span>
              </div>
            </div>

            <p className="membership-preview-note">
              Illustrative card preview. Membership numbers will be
              assigned after the real registration system is connected.
            </p>
          </div>

          {/* HALL OF FAME */}

          <div className="founder-hall">
            <div className="founder-hall-heading">
              <span className="eyebrow">CELEBRATING OUR PIONEERS</span>
              <h2>🏛️ Hall of Fame</h2>
              <p>
                The people who helped GlobeTalk begin its journey.
              </p>
            </div>

            <div className="hall-empty">
              <div className="hall-empty-icon">🌍</div>
              <h3>Your name could be here.</h3>
              <p>
                Our first explorers will appear here as members
                officially join the program.
              </p>
              <button className="founder-secondary-btn" onClick={openSignup}>
                Join the First Explorers →
              </button>
            </div>
          </div>

          {/* GLOBAL CHALLENGE */}

          <div className="founder-challenge">
            <div className="challenge-icon">🔥</div>
            <span className="eyebrow">YOUR GLOBAL ADVENTURE</span>
            <h2>Founding Explorer Challenge</h2>

            <p>
              Connect with people from 10 different countries
              and explore the world through GlobeTalk.
            </p>

            <div className="challenge-rewards">
              <h3>Potential rewards</h3>

              <div className="challenge-reward-item">
                <span>⭐</span>
                <p>Founding Explorer Badge</p>
              </div>

              <div className="challenge-reward-item">
                <span>🏛️</span>
                <p>Hall of Fame Profile</p>
              </div>

              <div className="challenge-reward-item">
                <span>🌍</span>
                <p>World Passport Unlock</p>
              </div>
            </div>

            <span className="challenge-coming-soon">
              CHALLENGE TRACKING · COMING SOON
            </span>
          </div>
        </section>

        {/* DISCOVER */}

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

        <section className="how-section">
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
        <p>GlobeTalk · Connect Without Limits</p>
        <small>© 2026 GlobeTalk. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;