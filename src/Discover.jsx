import { useEffect, useState } from "react";
import "./Discover.css";
import { supabase } from "./supabaseClient";
import Chat from "./Chat";
import Profile from "./Profile";
import WorldPassport from "./WorldPassport";
import CountryOfDay from "./CountryOfDay";
import DailyGlobalQuestion from "./DailyGlobalQuestion";
import FriendRequests from "./FriendRequests";

function Discover() {
  const [profiles, setProfiles] = useState([]);
  const [interest, setInterest] = useState("Gamer");
  const [viewMode, setViewMode] = useState("interests");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [sentRequests, setSentRequests] = useState([]);
  const [acceptedFriends, setAcceptedFriends] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);

  const [selectedFriend, setSelectedFriend] = useState(null);
  const [showMyProfile, setShowMyProfile] = useState(false);
  const [showWorldPassport, setShowWorldPassport] = useState(false);
  const [showCountryOfDay, setShowCountryOfDay] = useState(false);
  const [showDailyQuestion, setShowDailyQuestion] = useState(false);
  const [showFriendRequests, setShowFriendRequests] = useState(false);

  useEffect(() => {
    loadProfiles();
  }, [interest, viewMode]);

  async function loadProfiles() {
    setLoading(true);
    setError("");
    setMessage("");
    setProfiles([]);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setError("Please login first.");
        return;
      }

      const { data: myProfile, error: myProfileError } =
        await supabase
          .from("profiles")
          .select("language, learning_language")
          .eq("id", user.id)
          .single();

      if (myProfileError) throw myProfileError;

      const { data: requests, error: requestError } =
        await supabase
          .from("friend_requests")
          .select("requester_id, receiver_id, status")
          .or(
            `requester_id.eq.${user.id},receiver_id.eq.${user.id}`
          );

      if (requestError) throw requestError;

      const sent = (requests || [])
        .filter(
          (r) =>
            r.requester_id === user.id &&
            r.status === "pending"
        )
        .map((r) => r.receiver_id);

      const accepted = (requests || [])
        .filter((r) => r.status === "accepted")
        .map((r) =>
          r.requester_id === user.id
            ? r.receiver_id
            : r.requester_id
        );

      const incoming = (requests || [])
        .filter(
          (r) =>
            r.receiver_id === user.id &&
            r.status === "pending"
        )
        .map((r) => r.requester_id);

      setSentRequests(sent);
      setAcceptedFriends(accepted);
      setIncomingRequests(incoming);

      let query = supabase
        .from("profiles")
        .select(
          "id, name, username, country, language, learning_language, interest, bio, xp, level"
        )
        .neq("id", user.id)
        .order("created_at", { ascending: false });

      if (viewMode === "interests") {
        query = query.eq("interest", interest);
      }

      const { data: people, error: profileError } = await query;

      if (profileError) throw profileError;

      let filteredPeople = people || [];

      if (viewMode === "language") {
        const myLanguage = myProfile.language;
        const myLearningLanguage = myProfile.learning_language;

        if (!myLanguage || !myLearningLanguage) {
          setError(
            "Please update your preferred and learning languages in My Profile."
          );
          return;
        }

        filteredPeople = filteredPeople.filter((person) => {
          return (
            person.language === myLearningLanguage &&
            person.learning_language === myLanguage
          );
        });
      }

      setProfiles(filteredPeople);

      if (
        viewMode === "language" &&
        filteredPeople.length === 0
      ) {
        setMessage(
          "No matching language exchange partners found yet. Try again later!"
        );
      }
    } catch (err) {
      console.error("Discover error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function sendFriendRequest(receiverId) {
    setMessage("");
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError("Please login again.");
      return;
    }

    const { error: insertError } = await supabase
      .from("friend_requests")
      .insert({
        requester_id: user.id,
        receiver_id: receiverId,
        status: "pending",
      });

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "Friend request already exists."
          : insertError.message
      );
      return;
    }

    setSentRequests((previous) => [
      ...previous,
      receiverId,
    ]);

    setMessage("Friend request sent successfully!");
  }

  if (showMyProfile) {
    return (
      <Profile
        mode="edit"
        onBack={() => setShowMyProfile(false)}
      />
    );
  }

  if (showWorldPassport) {
    return (
      <WorldPassport
        onBack={() => setShowWorldPassport(false)}
      />
    );
  }

  if (showCountryOfDay) {
    return (
      <CountryOfDay
        onBack={() => setShowCountryOfDay(false)}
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

  if (showFriendRequests) {
    return (
      <FriendRequests
        onBack={() => setShowFriendRequests(false)}
      />
    );
  }

  if (selectedFriend) {
    return (
      <Chat
        friend={selectedFriend}
        onBack={() => setSelectedFriend(null)}
      />
    );
  }

  const interestIcons = {
    Gamer: "🎮",
  };

  return (
    <div className="discover-page">
      <header className="discover-header">
        <div className="discover-logo">🌍 GlobeTalk.</div>

        <div className="discover-tag">CONNECT WORLD</div>

        <button
          className="my-profile-button"
          onClick={() => setShowMyProfile(true)}
        >
          👤 My Profile
        </button>

        <button
          className="my-profile-button"
          onClick={() => setShowWorldPassport(true)}
        >
          🌍 World Passport
        </button>

        <button
          className="my-profile-button"
          onClick={() => setShowCountryOfDay(true)}
        >
          🌍 Country of the Day
        </button>

        <button
          className="my-profile-button"
          onClick={() => setShowDailyQuestion(true)}
        >
          🌍 Daily Questions
        </button>

        <button
          className="my-profile-button"
          onClick={() => setShowFriendRequests(true)}
        >
          👥 Friend Requests
        </button>
      </header>

      <main className="discover-main">

        {viewMode === "interests" && (
          <section className="freefire-banner">
            <img
              src="/free-fire-community.png"
              alt="GlobeTalk Free Fire Global Community"
            />

            <div className="freefire-banner-overlay">
              <span className="freefire-label">
                GLOBETALK GAMING COMMUNITY
              </span>

              <h1>FREE FIRE</h1>

              <h2>Global Community</h2>

              <p>
                Find your squad. Meet gamers. Connect worldwide.
              </p>

              <button
                onClick={loadProfiles}
                className="freefire-explore-button"
              >
                Explore Free Fire Players
                <span> →</span>
              </button>
            </div>
          </section>
        )}

        <div className="discover-heading">
          <p className="discover-eyebrow">
            YOUR WORLD AWAITS
          </p>

          <h1>Meet your people.</h1>

          <p>
            Find Free Fire players and gaming friends worldwide.
          </p>
        </div>

        <div className="discover-filters">
          <button
            className={
              viewMode === "interests" && interest === "Gamer"
                ? "active"
                : ""
            }
            onClick={() => {
              setViewMode("interests");
              setInterest("Gamer");
            }}
          >
            🎮 Gamers
          </button>

          <button
            className={
              viewMode === "language" ? "active" : ""
            }
            onClick={() => setViewMode("language")}
          >
            🌍 Language Exchange
          </button>
        </div>

        {viewMode === "interests" && (
          <section className="gaming-community-intro">
            <div>
              <span>🌎 WORLDWIDE GAMING</span>
              <h2>One Community. Players Around the World.</h2>
              <p>
                Connect with gamers, discover new friends and
                build your international gaming squad.
              </p>
            </div>
            <div className="gaming-community-icon">🎮</div>
          </section>
        )}

        {viewMode === "language" && (
          <div className="discover-empty">
            <h3>🌍 Language Exchange Partners</h3>
            <p>
              Find people who speak the language you want to
              learn and want to learn the language you speak.
            </p>
          </div>
        )}

        {message && (
          <p className="discover-status">{message}</p>
        )}

        {error && (
          <p className="discover-error">{error}</p>
        )}

        {loading ? (
          <p className="discover-status">
            Finding people...
          </p>
        ) : profiles.length === 0 ? (
          <div className="discover-empty">
            {viewMode === "language"
              ? "No language exchange partners found yet."
              : `No ${interest.toLowerCase()} found yet.`}
          </div>
        ) : (
          <div className="discover-grid">
            {profiles.map((person) => (
              <div className="person-card" key={person.id}>
                <div className="person-avatar">
                  {interestIcons[person.interest] || "🌍"}
                </div>

                <h2>{person.name || "GlobeTalk User"}</h2>

                <p className="person-username">
                  @{person.username || "user"}
                </p>

                <div className="person-details">
                  <p>🌍 {person.country || "Unknown"}</p>

                  <p>
                    🗣️ Speaks: {person.language || "Not selected"}
                  </p>

                  {viewMode === "language" && (
                    <p>
                      📚 Wants to learn:{" "}
                      {person.learning_language || "Not selected"}
                    </p>
                  )}

                  <p>
                    {interestIcons[person.interest] || "🌍"}{" "}
                    {person.interest || "Member"}
                  </p>
                </div>

                <p className="person-bio">
                  {person.bio ||
                    "This person hasn't added a bio yet."}
                </p>

                <p className="person-level">
                  ⭐ Level {person.level || 1} · {person.xp || 0} XP
                </p>

                {acceptedFriends.includes(person.id) ? (
                  <button
                    className="connect-button"
                    onClick={() => setSelectedFriend(person)}
                  >
                    Message 💬
                  </button>
                ) : sentRequests.includes(person.id) ? (
                  <button
                    className="connect-button"
                    disabled
                  >
                    Request Sent ✓
                  </button>
                ) : incomingRequests.includes(person.id) ? (
                  <button
                    className="connect-button"
                    disabled
                  >
                    Check Friend Requests
                  </button>
                ) : (
                  <button
                    className="connect-button"
                    onClick={() => sendFriendRequest(person.id)}
                  >
                    Add Friend +
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Discover;