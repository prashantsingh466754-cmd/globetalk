import { useState } from "react";
import "./App.css";
import Auth from "./Auth";
import SupabaseTest from "./SupabaseTest";
import Discover from "./Discover";
import FriendRequests from "./FriendRequests";
import DailyGlobalQuestion from "./DailyGlobalQuestion";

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
  const [showDailyQuestion, setShowDailyQuestion] = useState(false);

  const openSignup = () => {
    setAuthMode("signup");
    setShowAuth(true);
  };

  const interests = [
    {
      icon: "ðŸŽ“",
      name: "Students",
      count: "Connect with students worldwide",
    },
    {
      icon: "ðŸ’»",
      name: "Coders",
      count: "Connect with coders worldwide",
    },
    {
      icon: "ðŸŽ®",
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

  if (showDailyQuestion) {
    return <DailyGlobalQuestion onBack={() => setShowDailyQuestion(false)} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="logo" href="#">
          ðŸŒ GlobeTalk<span>.</span>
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
            onClick={() => setShowDailyQuestion(true)}
          >
            Daily Questions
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
              âœ¨ Meet the world. Break language barriers.
            </div>

            <h1>
              One World.
              <br />
              <span>Every Language.</span>
            </h1>

            <p className="hero-description">
              Connect with students, gamers and coders worldwide.
              <br />
              Write in your language. They read in theirs.
            </p>

            <p className="hero-tagline">
              ðŸŒ Make a friend in another country in under 60 seconds.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={openSignup}>
                Join Beta <span>â†’</span>
              </button>
            </div>

            <div className="language-info">
              <span>ðŸ‡®ðŸ‡³ Hindi</span>
              <span className="language-arrow">â†”</span>
              <span>ðŸ‡¬ðŸ‡§ English</span>
              <span className="ai-label">AI Translation</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="globe-stage">
              <div className="globe-glow"></div>

              <div className="earth-globe">
                <div className="earth-surface">ðŸŒ</div>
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
                âœ¨ One world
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
                <span className="demo-avatar">ðŸ‡®ðŸ‡³</span>
                <div>
                  <h3>Aman</h3>
                  <span>India Â· Original message</span>
                </div>
              </div>

              <div className="demo-message">
                Namaste dost! Tum kaun sa game khelte ho?
              </div>
              <span className="demo-language">HINGLISH</span>
            </div>

            <div className="atlas-connector">
              <div className="atlas-line"></div>
              <div className="atlas-icon">ðŸ¤–</div>
              <h3>Atlas AI</h3>
              <p>Instant AI Translation</p>
              <div className="atlas-line"></div>
            </div>

            <div className="demo-person">
              <div className="demo-person-heading">
                <span className="demo-avatar">ðŸ‡ºðŸ‡¸</span>
                <div>
                  <h3>Mike</h3>
                  <span>USA Â· Translated message</span>
                </div>
              </div>

              <div className="demo-message translated-message">
                Hello friend! What game do you play?
              </div>
              <span className="demo-language">ENGLISH</span>
            </div>

            <div className="demo-footer">
              <span>âœ¨</span>
              Same meaning. Different languages.
            </div>
          </div>
        </section>

        {/* FOUNDING EXPLORER PROGRAM */}

        <section className="founder-section" id="founding-explorer">
          <div className="founder-heading">
            <span className="eyebrow">BE PART OF HISTORY</span>
            <h2>â­ Founding Explorer</h2>
            <p>Become a pioneer.</p>
            <p>
              Join the first 100 explorers helping build a world
              without language barriers.
            </p>
          </div>

          <div className="founder-content">
            <div className="founder-info">
              <span className="eyebrow">
                â­ EXCLUSIVE FOUNDING PROGRAM
              </span>
              <h2>Only the first 100.</h2>
              <p>
                Be among the earliest members of GlobeTalk.
                Get a special identity in our growing global community.
              </p>

              <div className="founder-count">
                <strong>100</strong>
                <span>FOUNDING MEMBERS</span>
                <p>Limited founding positions</p>
              </div>

              <button className="primary-btn" onClick={openSignup}>
                Become a Founding Explorer â†’
              </button>
            </div>

            <div className="founder-card">
              <span>ðŸŒ GLOBETALK</span>
              <h2>â­ GOLD</h2>
              <div className="founder-star">âœ¦</div>
              <h3>YOUR NAME</h3>
              <p>FOUNDING EXPLORER</p>
              <strong>MEMBER #---</strong>
              <small>
                ONE OF GLOBETALK'S FIRST 100 MEMBERS
              </small>
              <div className="founder-card-footer">
                GLOBAL COMMUNITY Â· SINCE 2026
              </div>
              <small>
                Illustrative card preview. Membership numbers will be
                assigned after the real registration system is connected.
              </small>
            </div>
          </div>

          {/* HALL OF FAME */}

          <div className="hall-section">
            <div className="hall-heading">
              <span className="eyebrow">CELEBRATING OUR PIONEERS</span>
              <h2>ðŸ›ï¸ Hall of Fame</h2>
              <p>
                The people who helped GlobeTalk begin its journey.
              </p>
            </div>

            <div className="hall-empty">
              <div className="hall-empty-icon">ðŸŒ</div>
              <h3>Your name could be here.</h3>
              <p>
                Our first explorers will appear here as members
                officially join the program.
              </p>
              <button
                className="founder-secondary-btn"
                onClick={openSignup}
              >
                Join the First Explorers â†’
              </button>
            </div>
          </div>

          {/* GLOBAL CHALLENGE */}

          <div className="founder-challenge">
            <div className="challenge-icon">ðŸ”¥</div>
            <span className="eyebrow">YOUR GLOBAL ADVENTURE</span>
            <h2>Founding Explorer Challenge</h2>

            <p>
              Connect with people from 10 different countries
              and explore the world through GlobeTalk.
            </p>

            <div className="challenge-rewards">
              <h3>Potential rewards</h3>

              <div className="challenge-reward-item">
                <span>â­</span>
                <p>Founding Explorer Badge</p>
              </div>

              <div className="challenge-reward-item">
                <span>ðŸ›ï¸</span>
                <p>Hall of Fame Profile</p>
              </div>

              <div className="challenge-reward-item">
                <span>ðŸŒ</span>
                <p>World Passport Unlock</p>
              </div>
            </div>

            <span className="challenge-coming-soon">
              CHALLENGE TRACKING Â· COMING SOON
            </span>
          </div>
        </section>

        {/* DISCOVER */}

        <section className="discover" id="discover">
          <div className="section-heading">
            <span className="eyebrow">YOUR WORLD AWAITS</span>
            <h2>Find your people.</h2>
            <p>
              Connect with students, gamers and coders from around
              the world.
            </p>
          </div>

          <div className="interest-grid">
            {interests.map((item) => (
              <div className="interest-card" key={item.name}>
                <div className="interest-icon">{item.icon}</div>
                <h3>{item.name}</h3>
                <p>{item.count}</p>
                <span className="card-arrow">â†’</span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              className="primary-btn"
              onClick={() => setShowDiscover(true)}
            >
              Explore Connect World â†’
            </button>
          </div>
        </section>

        {/* HOW IT WORKS */}

        <section className="how-section">
          <span className="eyebrow">SIMPLE BY DESIGN</span>
          <h2>Talk naturally. Connect globally.</h2>
          <p>
            You write in Hindi. Your friend reads in English.
            Their reply comes back in Hindi.
          </p>
        </section>

        {/* SUPABASE CONNECTION TEST */}

        <section style={{ padding: "30px 20px", textAlign: "center" }}>
          <SupabaseTest />
        </section>
      </main>

      <footer>
        <a className="logo" href="#">
          ðŸŒ GlobeTalk<span>.</span>
        </a>
        <p>GlobeTalk Â· Connect Without Limits</p>
        <small>Â© 2026 GlobeTalk. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;
