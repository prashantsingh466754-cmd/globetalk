import { useEffect, useState } from "react";
import "./Discover.css";
import { supabase } from "./supabaseClient";
import Chat from "./Chat";

function Discover() {
  const [profiles, setProfiles] = useState([]);
  const [interest, setInterest] = useState("Gamer");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  const [sentRequests, setSentRequests] = useState([]);
  const [acceptedFriends, setAcceptedFriends] = useState([]);
  const [sendingId, setSendingId] = useState(null);
  const [selectedFriend, setSelectedFriend] = useState(null);

  useEffect(() => {
    async function loadProfiles() {
      setLoading(true);
      setMessage("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error("Please log in first.");

        setCurrentUserId(user.id);

        const { data: requestData, error: requestError } =
          await supabase
            .from("friend_requests")
            .select("requester_id, receiver_id, status")
            .or(
              `requester_id.eq.${user.id},receiver_id.eq.${user.id}`
            );

        if (requestError) throw requestError;

        const requests = requestData || [];

        setSentRequests(
          requests
            .filter((request) => request.requester_id === user.id)
            .map((request) => request.receiver_id)
        );

        setAcceptedFriends(
          requests
            .filter((request) => request.status === "accepted")
            .map((request) =>
              request.requester_id === user.id
                ? request.receiver_id
                : request.requester_id
            )
        );

        const { data, error } = await supabase
          .from("profiles")
          .select(
            "id, name, username, country, language, interest, bio, xp, level"
          )
          .eq("interest", interest)
          .neq("id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setProfiles(data || []);
      } catch (error) {
        setMessage(error.message || "Could not load profiles.");
      } finally {
        setLoading(false);
      }
    }

    loadProfiles();
  }, [interest]);

  async function handleSendRequest(receiverId) {
    if (!currentUserId) {
      setMessage("Please log in first.");
      return;
    }

    setSendingId(receiverId);
    setMessage("");

    try {
      const { error } = await supabase
        .from("friend_requests")
        .insert({
          requester_id: currentUserId,
          receiver_id: receiverId,
        });

      if (error) {
        if (error.code === "23505") {
          throw new Error("Friend request already sent.");
        }
        throw error;
      }

      setSentRequests((previous) => [...previous, receiverId]);
      setMessage("Friend request sent successfully!");
    } catch (error) {
      setMessage(error.message || "Could not send friend request.");
    } finally {
      setSendingId(null);
    }
  }

  if (selectedFriend) {
    return (
      <Chat
        friend={selectedFriend}
        onBack={() => setSelectedFriend(null)}
      />
    );
  }

  return (
    <div className="discover-page">
      <header className="discover-header">
        <a className="discover-logo" href="/">
          🌍 GlobeTalk<span>.</span>
        </a>
        <span className="discover-tag">CONNECT WORLD</span>
      </header>

      <main className="discover-main">
        <div className="discover-heading">
          <span className="discover-eyebrow">YOUR WORLD AWAITS</span>
          <h1>Meet your people.</h1>
          <p>
            Discover gamers and coders from around the world.
          </p>
        </div>

        <div className="discover-filters">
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

        {loading && (
          <p className="discover-status">
            Finding people around the world...
          </p>
        )}

        {!loading && message && (
          <p className="discover-status discover-error">
            {message}
          </p>
        )}

        {!loading && !message && profiles.length === 0 && (
          <div className="discover-empty">
            <div>🌍</div>
            <h2>No {interest.toLowerCase()} found yet.</h2>
            <p>
              New people will appear here when they join GlobeTalk.
            </p>
          </div>
        )}

        <div className="discover-grid">
          {profiles.map((person) => {
            const isFriend = acceptedFriends.includes(person.id);
            const requestSent = sentRequests.includes(person.id);

            return (
              <article className="person-card" key={person.id}>
                <div className="person-avatar">
                  {person.interest === "Gamer" ? "🎮" : "💻"}
                </div>

                <h2>{person.name}</h2>
                <p className="person-username">@{person.username}</p>

                <div className="person-details">
                  <span>🌍 {person.country}</span>
                  <span>🗣️ {person.language}</span>
                </div>

                <p className="person-bio">
                  {person.bio || "This person hasn't added a bio yet."}
                </p>

                <div className="person-level">
                  ⭐ Level {person.level || 1} · {person.xp || 0} XP
                </div>

                {isFriend ? (
                  <button
                    className="connect-button"
                    onClick={() => setSelectedFriend(person)}
                  >
                    Message 💬
                  </button>
                ) : (
                  <button
                    className="connect-button"
                    disabled={requestSent || sendingId === person.id}
                    onClick={() => handleSendRequest(person.id)}
                  >
                    {sendingId === person.id
                      ? "Sending..."
                      : requestSent
                        ? "Request Sent ✓"
                        : "Add Friend +"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default Discover;