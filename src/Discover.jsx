import { useEffect, useState } from "react";
import "./Discover.css";
import { supabase } from "./supabaseClient";
import Chat from "./Chat";
import Profile from "./Profile";

function Discover() {
  const [profiles, setProfiles] = useState([]);
  const [interest, setInterest] = useState("Gamer");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sentRequests, setSentRequests] = useState([]);
  const [acceptedFriends, setAcceptedFriends] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [showMyProfile, setShowMyProfile] = useState(false);

  useEffect(() => {
    loadProfiles();
  }, [interest]);

  async function loadProfiles() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setError("Please login first.");
        setProfiles([]);
        return;
      }

      const { data: requests, error: requestError } = await supabase
        .from("friend_requests")
        .select("requester_id, receiver_id, status")
        .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`);

      if (requestError) throw requestError;

      const sent = (requests || [])
        .filter(
          (r) => r.requester_id === user.id && r.status === "pending"
        )
        .map((r) => r.receiver_id);

      const accepted = (requests || [])
        .filter((r) => r.status === "accepted")
        .map((r) =>
          r.requester_id === user.id ? r.receiver_id : r.requester_id
        );

      const incoming = (requests || [])
        .filter(
          (r) => r.receiver_id === user.id && r.status === "pending"
        )
        .map((r) => r.requester_id);

      setSentRequests(sent);
      setAcceptedFriends(accepted);
      setIncomingRequests(incoming);

      const { data: people, error: profileError } = await supabase
        .from("profiles")
        .select("id, name, username, country, language, interest, bio, xp, level")
        .eq("interest", interest)
        .neq("id", user.id)
        .order("created_at", { ascending: false });

      if (profileError) throw profileError;

      setProfiles(people || []);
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

    setSentRequests((previous) => [...previous, receiverId]);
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

  if (selectedFriend) {
    return (
      <Chat
        friend={selectedFriend}
        onBack={() => setSelectedFriend(null)}
      />
    );
  }

  const interestIcons = {
    Student: "🎓",
    Gamer: "🎮",
    Coder: "💻",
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
      </header>

      <main className="discover-main">
        <div className="discover-heading">
          <p className="discover-eyebrow">YOUR WORLD AWAITS</p>
          <h1>Meet your people.</h1>
          <p>
            Discover students, gamers and coders from around the world.
          </p>
        </div>

        <div className="discover-filters">
          <button
            className={interest === "Student" ? "active" : ""}
            onClick={() => setInterest("Student")}
          >
            🎓 Students
          </button>

          <button
            className={interest === "Gamer" ? "active" : ""}
            onClick={() => setInterest("Gamer")}
          >
            🎮 Gamers
          </button>

          <button
            className={interest === "Coder" ? "active" : ""}
            onClick={() => setInterest("Coder")}
          >
            💻 Coders
          </button>
        </div>

        {message && (
          <p className="discover-status">{message}</p>
        )}

        {error && (
          <p className="discover-error">{error}</p>
        )}

        {loading ? (
          <p className="discover-status">Finding people...</p>
        ) : profiles.length === 0 ? (
          <div className="discover-empty">
            No {interest.toLowerCase()} found yet.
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
                  <p>🗣️ {person.language || "Not selected"}</p>
                  <p>
                    {interestIcons[person.interest] || "🌍"}{" "}
                    {person.interest}
                  </p>
                </div>

                <p className="person-bio">
                  {person.bio || "This person hasn't added a bio yet."}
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
                  <button className="connect-button" disabled>
                    Request Sent ✓
                  </button>
                ) : incomingRequests.includes(person.id) ? (
                  <button className="connect-button" disabled>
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