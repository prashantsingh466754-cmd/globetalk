import { useEffect, useState } from "react";
import "./App.css";
import Auth from "./Auth";
import SupabaseTest from "./SupabaseTest";
import Discover from "./Discover";
import Chats from "./Chats";
import FriendRequests from "./FriendRequests";
import DailyGlobalQuestion from "./DailyGlobalQuestion";
import CountryOfDay from "./CountryOfDay";
import PushNotificationSetup from "./PushNotificationSetup";
import { supabase } from "./supabaseClient";

function App() {
  const isRecoveryUrl =
    window.location.hash.includes("type=recovery") ||
    window.location.search.includes("reset-password=true") ||
    window.location.search.includes("code=");

  const [checkingSession, setCheckingSession] = useState(true);
  const [session, setSession] = useState(null);

  const [showAuth, setShowAuth] = useState(isRecoveryUrl);
  const [authMode, setAuthMode] = useState("login");

  const [showDiscover, setShowDiscover] = useState(false);
  const [showChats, setShowChats] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [showDailyQuestion, setShowDailyQuestion] = useState(false);
  const [showCountryOfDay, setShowCountryOfDay] = useState(false);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!active) return;

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setSession(newSession);

        if (event === "SIGNED_IN" && newSession && !isRecoveryUrl) {
          setShowAuth(false);
          setShowDiscover(false);
          setShowChats(false);
          setShowRequests(false);
          setShowDailyQuestion(false);
          setShowCountryOfDay(false);

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
      }

      if (event === "PASSWORD_RECOVERY") {
        setShowAuth(true);
        setShowDiscover(false);
        setShowChats(false);
        setShowRequests(false);
        setShowDailyQuestion(false);
        setShowCountryOfDay(false);
      }

      if (event === "SIGNED_OUT") {
        setSession(null);
        setShowAuth(false);
        setShowDiscover(false);
        setShowChats(false);
        setShowRequests(false);
        setShowDailyQuestion(false);
        setShowCountryOfDay(false);
      }
    });

    async function restoreSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!active) return;

        if (error) {
          console.error("Session restore error:", error);
        }

        setSession(data?.session || null);
      } catch (error) {
        console.error("Session restore error:", error);
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openSignup = () => {
    setAuthMode("signup");
    setShowAuth(true);
  };

  const openLogin = () => {
    setAuthMode("login");
    setShowAuth(true);
  };

  const openDiscover = () => {
    setShowChats(false);
    setShowRequests(false);
    setShowDailyQuestion(false);
    setShowCountryOfDay(false);
    setShowDiscover(true);
  };

  const openChats = () => {
    setShowDiscover(false);
    setShowRequests(false);
    setShowDailyQuestion(false);
    setShowCountryOfDay(false);
    setShowChats(true);
  };

  const interests = [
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

  if (checkingSession) {
    return (
      <div className="app-session-loading">
        <div>🌍</div>
        <p>Connecting to GlobeTalk...</p>
      </div>
    );
  }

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

  if (showChats) {
    return <Chats onBack={() => setShowChats(false)} />;
  }

  if (showCountryOfDay) {
    return (
      <CountryOfDay
        onBack={() => setShowCountryOfDay(false)}
      />
    );
  }

  if (showDiscover) {
    return <Discover />;
  }

  if (showRequests) {
    return (
      <FriendRequests
        onBack={() => setShowRequests(false)}
      />
    );
  }

  if (showDailyQuestion) {
    return (
      <DailyGlobalQuestion
        onBack={() => setShowDailyQuestion(false)}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="logo" href="#">
          <img
            className="logo-mark"
            src="/globetalk-logo.jpeg"
            alt="GlobeTalk AI"
          />
          GlobeTalk<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#discover">Discover</a>
          <a href="#how">How it works</a>
          <a href="#founding-explorer">Founders</a>

          <button className="login-btn" onClick={openDiscover}>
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
            onClick={() => setShowCountryOfDay(true)}
          >
            🌍 Country of the Day
          </button>

          <button
            className="login-btn"
            onClick={() => setShowRequests(true)}
          >
            Friend Requests
          </button>
        </div>

        <div className="nav-actions">
          <PushNotificationSetup />

          {!session ? (
            <>
              <button className="login-btn" onClick={openLogin}>
                Log in
              </button>

              <button className="signup-btn" onClick={openSignup}>
                Sign up free
              </button>
            </>
          ) : (
            <button className="login-btn" onClick={openDiscover}>
              Open GlobeTalk →
            </button>
          )}
        </div>
      </nav>

      <main>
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
              Connect with gamers worldwide.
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

        <section className="home-actions-section">
          <div className="section-heading">
            <span className="eyebrow">YOUR WORLD STARTS HERE</span>
            <h2>What would you like to do?</h2>
            <p>Meet people, make friends and explore the world.</p>
          </div>

          <div className="home-actions-grid">
            <button
              className="home-action-card"
              onClick={openDiscover}
            >
              <span className="home-action-icon">🌍</span>
              <h3>Find Friends</h3>
              <p>Meet gaming friends worldwide.</p>
              <span className="home-action-arrow">Explore →</span>
            </button>

            <button
              className="home-action-card"
              onClick={openChats}
            >
              <span className="home-action-icon">💬</span>
              <h3>Start Chatting</h3>
              <p>Open your conversations with friends.</p>
              <span className="home-action-arrow">Open Chats →</span>
            </button>

            <button
              className="home-action-card"
              onClick={openDiscover}
            >
              <span className="home-action-icon">🗣️</span>
              <h3>Learn Languages</h3>
              <p>Connect with people who speak other languages.</p>
              <span className="home-action-arrow">Explore →</span>
            </button>

            <button
              className="home-action-card"
              onClick={() => setShowCountryOfDay(true)}
            >
              <span className="home-action-icon">🧭</span>
              <h3>Explore the World</h3>
              <p>Discover countries, cultures and traditions.</p>
              <span className="home-action-arrow">Discover →</span>
            </button>
          </div>

          <p className="home-actions-note">
            🎮 Gamers · Free Fire Global Community
          </p>
        </section>

        <section className="home-country-section">
          <div className="home-country-content">
            <span className="eyebrow">
              🌍 DISCOVER SOMETHING NEW EVERY DAY
            </span>

            <h2>Country of the Day</h2>

            <p>
              Explore a new country's culture, language, food and
              interesting facts every day.
            </p>

            <button
              className="primary-btn"
              onClick={() => setShowCountryOfDay(true)}
            >
              Explore Today's Country →
            </button>
          </div>

          <div className="home-country-visual">
            <div className="home-country-globe">🌍</div>
            <span>One day. One country.</span>
            <strong>A world of discovery.</strong>
          </div>
        </section>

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

        <section className="founder-section" id="founding-explorer">
          <div className="founder-heading">
            <span className="eyebrow">BE PART OF HISTORY</span>
            <h2>⭐ Founding Explorer</h2>
            <p>Become a pioneer.</p>
            <p>
              Join the first 100 explorers helping build a world
              without language barriers.
            </p>
          </div>

          <div className="founder-content">
            <div className="founder-info">
              <span className="eyebrow">
                ⭐ EXCLUSIVE FOUNDING PROGRAM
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
                Become a Founding Explorer →
              </button>
            </div>

            <div className="founder-card">
              <span>🌍 GLOBETALK</span>
              <h2>⭐ GOLD</h2>
              <div className="founder-star">✦</div>
              <h3>YOUR NAME</h3>
              <p>FOUNDING EXPLORER</p>
              <strong>MEMBER #---</strong>
              <small>
                ONE OF GLOBETALK'S FIRST 100 MEMBERS
              </small>
              <div className="founder-card-footer">
                GLOBAL COMMUNITY · SINCE 2026
              </div>
              <small>
                Illustrative card preview. Membership numbers will be
                assigned after the real registration system is connected.
              </small>
            </div>
          </div>

          <div className="hall-section">
            <div className="hall-heading">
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
              <button
                className="founder-secondary-btn"
                onClick={openSignup}
              >
                Join the First Explorers →
              </button>
            </div>
          </div>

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

        <section className="discover" id="discover">
          <div className="section-heading">
            <span className="eyebrow">YOUR WORLD AWAITS</span>
            <h2>Find your people.</h2>
            <p>
              Connect with gamers from around the world.
            </p>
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
            <button className="primary-btn" onClick={openDiscover}>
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
          <img
            className="logo-mark"
            src="/globetalk-logo.jpeg"
            alt="GlobeTalk AI"
          />
          GlobeTalk<span>.</span>
        </a>
        <p>GlobeTalk · Connect Without Limits</p>
        <small>© 2026 GlobeTalk. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;