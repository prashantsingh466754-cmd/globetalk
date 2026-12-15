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
  const inputRef = useRef(null);

  function handleTextChange(e) {
    setText(e.target.value);

    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height =
      `${Math.min(textarea.scrollHeight, window.innerHeight * 0.4)}px`;
  }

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

        function belongsToChat(item) {
          return (
            (item.sender_id === user.id &&
              item.receiver_id === friend.id) ||
            (item.sender_id === friend.id &&
              item.receiver_id === user.id)
          );
        }

        function updateMessage(newMessage) {
          if (!belongsToChat(newMessage)) return;

          setMessages((previous) => {
            const exists = previous.some(
              (item) => item.id === newMessage.id
            );

            if (exists) {
              return previous.map((item) =>
                item.id === newMessage.id
                  ? { ...item, ...newMessage }
                  : item
              );
            }

            return [...previous, newMessage].sort(
              (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime()
            );
          });
        }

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
              updateMessage(payload.new);
            }
          )
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "messages",
            },
            (payload) => {
              updateMessage(payload.new);
            }
          )
          .subscribe((status) => {
            console.log("Chat realtime status:", status);
          });
      } catch (error) {
        console.error("Chat setup error:", error);

        if (active) {
          setMessage(error.message || "Could not open chat.");
          setLoading(false);
        }
      }
    }

    setupChat();

    return () => {
      active = false;

      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [friend.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();

    const cleanText = text.trim();

    if (!cleanText || !userId || sending || loading) return;

    setSending(true);
    setMessage("");

    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          sender_id: userId,
          receiver_id: friend.id,
          content: cleanText,
          translated_content: null,
          source_language: "auto",
          target_language: null,
          translation_status: "pending",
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

      if (inputRef.current) {
        inputRef.current.style.height = "auto";
      }

      setSending(false);

      void (async () => {
        try {
          const {
            data: result,
            error: translationError,
          } = await supabase.functions.invoke(
            "translate-message",
            {
              body: {
                messageId: data.id,
              },
            }
          );

          if (translationError) {
            throw translationError;
          }

          if (!result?.success) {
            throw new Error(
              result?.error || "Translation failed."
            );
          }

          console.log("Translation completed:", data.id);
        } catch (error) {
          console.error(
            "Background translation error:",
            error
          );
        }
      })();
    } catch (error) {
      console.error("Message sending error:", error);

      setMessage(
        error.message ||
          "Message could not be sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-page">
      <header className="chat-header">
        <button
          onClick={onBack}
          className="chat-back"
          type="button"
        >
          ←
        </button>

        <div>
          <h3>
            {friend.username || friend.name || "Chat"}
          </h3>
        </div>
      </header>

      <main className="chat-messages">
        {loading ? (
          <p>Loading conversation...</p>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <h3>Start your conversation!</h3>
            <p>Say hello and connect with the world.</p>
          </div>
        ) : (
          messages.map((item) => {
            const isSent = item.sender_id === userId;

            const isTranslated =
              item.translation_status === "translated" &&
              Boolean(item.translated_content);

            if (!isSent && !isTranslated) {
              return (
                <div
                  key={item.id}
                  className="chat-message received"
                >
                  <p className="chat-translation-status">
                    {item.translation_status === "failed"
                      ? "Translation unavailable"
                      : "Translating..."}
                  </p>
                </div>
              );
            }

            const displayText = isSent
              ? item.content
              : item.translated_content;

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

                {!isSent && (
                  <small>AI Translated</small>
                )}

                {isSent &&
                  item.translation_status === "pending" && (
                    <small>Translating...</small>
                  )}

                {isSent &&
                  item.translation_status === "failed" && (
                    <small>Translation unavailable</small>
                  )}

                <span>
                  {new Date(item.created_at).toLocaleTimeString(
                    [],
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
                </span>
              </div>
            );
          })
        )}

        <div ref={bottomRef} />
      </main>

      {message && (
        <p className="chat-error">{message}</p>
      )}

      <form
        className="chat-input-area"
        onSubmit={sendMessage}
      >
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleTextChange}
          placeholder="Type your message..."
          maxLength={5000}
          rows={1}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="sentences"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={!text.trim() || sending || loading}
        >
          {sending ? "Sending..." : "Send ➤"}
        </button>
      </form>
    </div>
  );
}

export default Chat;