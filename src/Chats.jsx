import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Chat from "./Chat";
import "./Chats.css";

function Chats({ onBack }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedFriend, setSelectedFriend] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadChats() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Please login first.");

        const { data: requests, error: requestError } =
          await supabase
            .from("friend_requests")
            .select("requester_id, receiver_id")
            .eq("status", "accepted")
            .or(
              `requester_id.eq.${user.id},receiver_id.eq.${user.id}`
            );

        if (requestError) throw requestError;

        const friendIds = [
          ...new Set(
            (requests || []).map((request) =>
              request.requester_id === user.id
                ? request.receiver_id
                : request.requester_id
            )
          ),
        ];

        if (friendIds.length === 0) {
          if (active) setFriends([]);
          return;
        }

        const { data: profiles, error: profileError } =
          await supabase
            .from("profiles")
            .select(
              "id, name, username, country, language, learning_language, interest, bio, xp, level"
            )
            .in("id", friendIds);

        if (profileError) throw profileError;

        const { data: messages, error: messageError } =
          await supabase
            .from("messages")
            .select(
              "id, sender_id, receiver_id, content, translated_content, created_at"
            )
            .or(
              `sender_id.eq.${user.id},receiver_id.eq.${user.id}`
            )
            .order("created_at", { ascending: false });

        if (messageError) throw messageError;

        const latestMessages = {};

        (messages || []).forEach((item) => {
          const friendId =
            item.sender_id === user.id
              ? item.receiver_id
              : item.sender_id;

          if (
            friendIds.includes(friendId) &&
            !latestMessages[friendId]
          ) {
            latestMessages[friendId] = item;
          }
        });

        const chatList = (profiles || []).map((friend) => ({
          ...friend,
          lastMessage: latestMessages[friend.id] || null,
        }));

        chatList.sort((a, b) => {
          const timeA = a.lastMessage
            ? new Date(a.lastMessage.created_at).getTime()
            : 0;

          const timeB = b.lastMessage
            ? new Date(b.lastMessage.created_at).getTime()
            : 0;

          return timeB - timeA;
        });

        if (active) setFriends(chatList);
      } catch (err) {
        console.error("Chats loading error:", err);

        if (active) {
          setError(err.message || "Could not load chats.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadChats();

    return () => {
      active = false;
    };
  }, []);

  if (selectedFriend) {
    return (
      <Chat
        friend={selectedFriend}
        onBack={() => setSelectedFriend(null)}
      />
    );
  }

  const filteredFriends = friends.filter((friend) => {
    const query = search.toLowerCase();

    return (
      (friend.name || "").toLowerCase().includes(query) ||
      (friend.username || "").toLowerCase().includes(query) ||
      (friend.country || "").toLowerCase().includes(query)
    );
  });

  function getPreview(friend) {
    if (!friend.lastMessage) {
      return "Start your conversation!";
    }

    const message = friend.lastMessage;

    if (message.sender_id === friend.id) {
      return message.translated_content || message.content;
    }

    return message.content;
  }

  function getTime(date) {
    if (!date) return "";

    const messageDate = new Date(date);

    if (messageDate.toDateString() === new Date().toDateString()) {
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return messageDate.toLocaleDateString([], {
      day: "numeric",
      month: "short",
    });
  }

  return (
    <div className="chats-page">
      <header className="chats-header">
        <button className="chats-back" onClick={onBack}>
          ←
        </button>

        <div>
          <h1>Your Chats</h1>
          <p>Stay connected with your friends worldwide.</p>
        </div>
      </header>

      <main className="chats-main">
        <input
          className="chats-search"
          type="search"
          placeholder="Search friends..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <p className="chats-error">{error}</p>}

        {loading ? (
          <div className="chats-empty">
            Loading your conversations...
          </div>
        ) : friends.length === 0 ? (
          <div className="chats-empty">
            <div className="chats-empty-icon">💬</div>
            <h2>No friends yet</h2>
            <p>
              Find people around the world and send them
              a friend request to start chatting.
            </p>
          </div>
        ) : filteredFriends.length === 0 ? (
          <div className="chats-empty">
            No friends found.
          </div>
        ) : (
          <div className="chats-list">
            {filteredFriends.map((friend) => (
              <button
                className="chat-friend-item"
                key={friend.id}
                onClick={() => setSelectedFriend(friend)}
              >
                <div className="chat-friend-avatar">
                  {(friend.name || friend.username || "G")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="chat-friend-info">
                  <h3>
                    {friend.name || friend.username || "GlobeTalk User"}
                  </h3>

                  <p>{getPreview(friend)}</p>
                </div>

                <div className="chat-friend-meta">
                  <span>
                    {getTime(friend.lastMessage?.created_at)}
                  </span>
                  <strong>›</strong>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Chats;