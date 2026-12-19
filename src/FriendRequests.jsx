import { useEffect, useState } from "react";
import "./FriendRequests.css";
import { supabase } from "./supabaseClient";

function FriendRequests({ onBack }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  async function loadRequests() {
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please log in first.");

      const { data: requestData, error: requestError } =
        await supabase
          .from("friend_requests")
          .select("id, requester_id, created_at")
          .eq("receiver_id", user.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false });

      if (requestError) throw requestError;

      if (!requestData || requestData.length === 0) {
        setRequests([]);
        return;
      }

      const requesterIds = requestData.map(
        (request) => request.requester_id
      );

      const { data: profiles, error: profileError } =
        await supabase
          .from("profiles")
          .select("id, name, username, country, interest, bio")
          .in("id", requesterIds);

      if (profileError) throw profileError;

      const profileMap = new Map(
        (profiles || []).map((profile) => [
          profile.id,
          profile,
        ])
      );

      const combinedRequests = requestData.map((request) => ({
        ...request,
        profile: profileMap.get(request.requester_id),
      }));

      setRequests(combinedRequests);
    } catch (error) {
      setMessage(error.message || "Could not load friend requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function respondToRequest(requestId, newStatus) {
    setProcessingId(requestId);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please log in first.");

      const { data, error } = await supabase
        .from("friend_requests")
        .update({ status: newStatus })
        .eq("id", requestId)
        .eq("receiver_id", user.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error("Request could not be updated. Please refresh.");
      }

      setRequests((previous) =>
        previous.filter((request) => request.id !== requestId)
      );

      setMessage(
        newStatus === "accepted"
          ? "Friend request accepted!"
          : "Friend request rejected."
      );
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="requests-page">
      <header className="requests-header">
        <a href="/" className="requests-logo">
          🌍 GlobeTalk<span>.</span>
        </a>

        <span className="requests-label">FRIEND REQUESTS</span>

        <button
          type="button"
          className="my-profile-button"
          onClick={onBack}
        >
          ← Back to Connect World
        </button>
      </header>

      <main className="requests-main">
        <div className="requests-heading">
          <span className="requests-eyebrow">YOUR CONNECTIONS</span>
          <h1>Friend Requests</h1>
          <p>People around the world want to connect with you.</p>
        </div>

        {loading && (
          <p className="requests-status">Loading requests...</p>
        )}

        {!loading && message && (
          <p className="requests-message">{message}</p>
        )}

        {!loading && requests.length === 0 && (
          <div className="requests-empty">
            <div>🌍</div>
            <h2>No pending requests</h2>
            <p>
              When someone sends you a friend request,
              it will appear here.
            </p>
          </div>
        )}

        <div className="requests-list">
          {requests.map((request) => (
            <article className="request-card" key={request.id}>
              <div className="request-avatar">
                {request.profile?.interest === "Gamer"
                  ? "🎮"
                  : "💻"}
              </div>

              <div className="request-person">
                <h2>
                  {request.profile?.name || "GlobeTalk User"}
                </h2>

                <p>
                  @{request.profile?.username || "unknown"}
                </p>

                <span>
                  🌍 {request.profile?.country || "Unknown country"}
                </span>

                <span>
                  {request.profile?.interest || "Member"}
                </span>
              </div>

              <div className="request-actions">
                <button
                  className="accept-button"
                  disabled={processingId === request.id}
                  onClick={() =>
                    respondToRequest(request.id, "accepted")
                  }
                >
                  {processingId === request.id
                    ? "Please wait..."
                    : "Accept"}
                </button>

                <button
                  className="reject-button"
                  disabled={processingId === request.id}
                  onClick={() =>
                    respondToRequest(request.id, "rejected")
                  }
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export default FriendRequests;