import { useEffect, useState, useRef } from "react";
import { supabase } from "./supabaseClient";
import "./Chat.css";

function Chat({ friend, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    let channel;
    let active = true;

    async function setupChat() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error("Please log in again.");

        if (!active) return;
        setUserId(user.id);

        const { data, error } = await supabase
          .from("messages")
          .select("*")
          .or(
            `and(sender_id.eq.${user.id},receiver_id.eq.${friend.id}),and(sender_id.eq.${friend.id},receiver_id.eq.${user.id})`
          )
          .order("created_at", { ascending: true });

        if (error) throw error;
        if (!active) return;

        setMessages(data || []);
        setLoading(false);

        channel = supabase
          .channel(`chat-${user.id}-${friend.id}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "messages",
            },
            (payload) => {
              const newMessage = payload.new;

              const belongsToChat =
                (newMessage.sender_id === user.id &&
                  newMessage.receiver_id === friend.id) ||
                (newMessage.sender_id === friend.id &&
                  newMessage.receiver_id === user.id);

              if (belongsToChat) {
                setMessages((previous) => {
                  if (previous.some((item) => item.id === newMessage.id)) {
                    return previous;
                  }
                  return [...previous, newMessage];
                });
              }
            }
          )
          .subscribe();
      } catch (error) {
        if (active) {
          setMessage(error.message || "Could not open chat.");
          setLoading(false);
        }
      }
    }

    setupChat();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [friend.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();

    const cleanText = text.trim();
    if (!cleanText || !userId || sending) return;

    setSending(true);
    setMessage("");

    try {
      const targetLanguage = friend.language || "English";

      // Send the last 8 original messages as conversation context.
      const conversationContext = messages
        .slice(-8)
        .map((item) => ({
          speaker: item.sender_id === userId ? "me" : "friend",
          text: item.content,
        }));

      const {
        data: translation,
        error: translationError,
      } = await supabase.functions.invoke("translate-message", {
        body: {
          text: cleanText,
          sourceLanguage: "auto",
          targetLanguage,
          conversationContext,
        },
      });

      if (translationError) {
        console.error("Translation function error:", translationError);
        throw new Error(
          translationError.message || "Translation function failed."
        );
      }

      if (!translation?.translatedText) {
        throw new Error(
          translation?.error || "Translation was not received."
        );
      }

      const { data, error } = await supabase
        .from("messages")
        .insert({
          sender_id: userId,
          receiver_id: friend.id,

          // Always preserve the original message.
          content: cleanText,

          // Store the translated message separately.
          translated_content: translation.translatedText,
          source_language: translation.sourceLanguage || "auto",
          target_language: targetLanguage,
          translation_status: "translated",
        })
        .select()
        .single();

      if (error) throw error;

      setMessages((previous) => {
        if (previous.some((item) => item.id === data.id)) {
          return previous;
        }
        return [...previous, data];
      });

      setText("");
    } catch (error) {
      console.error("Message sending error:", error);
      setMessage(
        error.message || "Message could not be sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-page">
      <header className="chat-header">
        <button onClick={onBack} className="chat-back">
          ← Back
        </button>

        <div className="chat-friend">
          <div className="chat-avatar">
            {friend.interest === "Gamer" ? "🎮" : "💻"}
          </div>

          <div>
            <h2>{friend.name}</h2>
            <p>@{friend.username}</p>
          </div>
        </div>
      </header>

      <main className="chat-messages">
        {loading && (
          <p className="chat-status">Loading messages...</p>
        )}

        {!loading && messages.length === 0 && (
          <div className="chat-empty">
            <div>🌍</div>
            <h3>Start your conversation!</h3>
            <p>Say hello and connect with the world.</p>
          </div>
        )}

        {messages.map((item) => {
          const isSent = item.sender_id === userId;

          const displayText = isSent
            ? item.content
            : item.translated_content || item.content;

          return (
            <div
              key={item.id}
              className={
                isSent
                  ? "chat-message sent"
                  : "chat-message received"
              }
            >
              <p>{displayText}</p>

              {!isSent && item.translated_content && (
                <small>AI Translated</small>
              )}

              <span>
                {new Date(item.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </main>

      {message && <p className="chat-error">{message}</p>}

      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your message..."
          maxLength={5000}
          disabled={sending || loading}
        />

        <button
          type="submit"
          disabled={!text.trim() || sending || loading}
        >
          {sending ? "Translating..." : "Send ➤"}
        </button>
      </form>
    </div>
  );
}

export default Chat;