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
  const [streak, setStreak] = useState(null);

  const [myLanguage, setMyLanguage] = useState("");
  const [friendLanguage, setFriendLanguage] = useState("");

  const [icebreakerQuestions, setIcebreakerQuestions] = useState([]);
  const [icebreakerLoading, setIcebreakerLoading] = useState(false);
  const [icebreakerError, setIcebreakerError] = useState("");
  const [icebreakerLanguage, setIcebreakerLanguage] = useState("");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  async function loadStreak(currentUserId) {
    if (!currentUserId || !friend?.id) return;

    const userOne =
      currentUserId < friend.id ? currentUserId : friend.id;
    const userTwo =
      currentUserId < friend.id ? friend.id : currentUserId;

    const { data, error } = await supabase
      .from("friend_streaks")
      .select("*")
      .eq("user_one", userOne)
      .eq("user_two", userTwo)
      .maybeSingle();

    if (error) {
      console.error("Friend streak loading error:", error);
      return;
    }

    setStreak(data);
  }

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

        // Load both preferred chat languages.
        const { data: languageProfiles, error: languageError } =
          await supabase
            .from("profiles")
            .select("id, language")
            .in("id", [user.id, friend.id]);

        if (languageError) throw languageError;

        const myProfile = languageProfiles?.find(
          (profile) => profile.id === user.id
        );

        const friendProfile = languageProfiles?.find(
          (profile) => profile.id === friend.id
        );

        if (!myProfile?.language || !friendProfile?.language) {
          throw new Error("Could not load chat language preferences.");
        }

        if (!active) return;

        setMyLanguage(myProfile.language);
        setFriendLanguage(friendProfile.language);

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

        await loadStreak(user.id);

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
              if (!belongsToChat(payload.new)) return;

              updateMessage(payload.new);
              void loadStreak(user.id);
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

  async function generateIcebreakerQuestions() {
    if (!friend?.id || icebreakerLoading) return;

    setIcebreakerLoading(true);
    setIcebreakerError("");
    setIcebreakerQuestions([]);

    try {
      const {
        data,
        error,
      } = await supabase.functions.invoke("atlas-icebreaker", {
        body: {
          friendId: friend.id,
        },
      });

      if (error) throw error;

      if (!data?.success || !Array.isArray(data.questions)) {
        throw new Error(
          data?.error || "Atlas AI could not generate questions."
        );
      }

      if (data.questions.length !== 3) {
        throw new Error("Atlas AI did not return three questions.");
      }

      setIcebreakerQuestions(data.questions);
      setIcebreakerLanguage(data.targetLanguage || "Friend's language");
    } catch (error) {
      console.error("Atlas Ice Breaker error:", error);
      setIcebreakerError(
        error.message || "Could not generate questions. Please try again."
      );
    } finally {
      setIcebreakerLoading(false);
    }
  }

  async function sendMessageContent(cleanText) {
    if (!cleanText || !userId || sending || loading) return;

    setSending(true);
    setMessage("");

    try {
      const sameLanguage =
        myLanguage &&
        friendLanguage &&
        myLanguage === friendLanguage;

      const { data, error } = await supabase
        .from("messages")
        .insert({
          sender_id: userId,
          receiver_id: friend.id,
          content: cleanText,
          translated_content: sameLanguage ? cleanText : null,
          source_language: myLanguage || "auto",
          target_language: friendLanguage || null,
          translation_status: sameLanguage ? "translated" : "pending",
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

      if (cleanText === text.trim()) {
        setText("");

        if (inputRef.current) {
          inputRef.current.style.height = "auto";
        }
      }

      setIcebreakerQuestions((previous) =>
        previous.filter((question) => question !== cleanText)
      );

      void loadStreak(userId);

      // Only different-language messages need the translation function.
      if (!sameLanguage) {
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

            if (translationError) throw translationError;

            if (!result?.success) {
              throw new Error(
                result?.error || "Translation failed."
              );
            }

            console.log("Translation completed:", data.id);
          } catch (error) {
            console.error("Background translation error:", error);
          }
        })();
      }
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

  async function sendMessage(e) {
    e.preventDefault();
    await sendMessageContent(text.trim());
  }

  const todayUTC = new Date().toISOString().slice(0, 10);
  const yesterdayUTC = new Date(Date.now() - 86400000)
    .toISOString()
    .slice(0, 10);

  const lastCompletedDate = streak?.last_completed_date;

  const activeStreak =
    lastCompletedDate === todayUTC ||
    lastCompletedDate === yesterdayUTC;

  const currentStreak =
    activeStreak ? streak?.current_streak || 0 : 0;

  const myActivityDone =
    userId &&
    (streak?.user_one === userId
      ? streak?.user_one_activity_date === todayUTC
      : streak?.user_two_activity_date === todayUTC);

  const friendActivityDone =
    userId &&
    (streak?.user_one === userId
      ? streak?.user_two_activity_date === todayUTC
      : streak?.user_one_activity_date === todayUTC);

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

      <section className="friend-streak-card">
        <div className="friend-streak-top">
          <div className="friend-streak-icon">🔥</div>

          <div className="friend-streak-current">
            <span>Current Streak</span>
            <strong>{currentStreak} days</strong>
          </div>

          <div className="friend-streak-best">
            <span>🏆 Best Streak</span>
            <strong>{streak?.best_streak || 0} days</strong>
          </div>
        </div>

        <div className="friend-streak-progress">
          <span className={myActivityDone ? "done" : ""}>
            {myActivityDone ? "✓" : "○"} You
          </span>

          <span className={friendActivityDone ? "done" : ""}>
            {friendActivityDone ? "✓" : "○"}{" "}
            {friend.username || friend.name || "Friend"}
          </span>
        </div>

        <p>
          {myActivityDone && friendActivityDone
            ? "🔥 Both of you completed today's streak!"
            : "Both friends need to send at least one message today to continue the streak."}
        </p>
      </section>

      <section className="icebreaker-panel">
        <div className="icebreaker-heading">
          <div>
            <h3>✨ Atlas AI Ice Breaker</h3>
            <p>Need an idea to start your conversation?</p>
          </div>

          <button
            type="button"
            className="icebreaker-generate"
            onClick={generateIcebreakerQuestions}
            disabled={icebreakerLoading || loading}
          >
            {icebreakerLoading ? "Thinking..." : "✨ Ask Atlas AI"}
          </button>
        </div>

        {icebreakerLanguage && icebreakerQuestions.length > 0 && (
          <p className="icebreaker-language">
            Questions in {icebreakerLanguage}
          </p>
        )}

        {icebreakerError && (
          <p className="icebreaker-error">{icebreakerError}</p>
        )}

        {icebreakerQuestions.length > 0 && (
          <div className="icebreaker-questions">
            {icebreakerQuestions.map((question, index) => (
              <div
                className="icebreaker-question"
                key={`${index}-${question}`}
              >
                <p>
                  <strong>{index + 1}.</strong> {question}
                </p>

                <button
                  type="button"
                  onClick={() => sendMessageContent(question)}
                  disabled={sending || loading}
                >
                  {sending ? "Sending..." : "Send Question ➤"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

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

            const isSameLanguage =
              Boolean(item.source_language) &&
              item.source_language !== "auto" &&
              Boolean(item.target_language) &&
              item.source_language === item.target_language;

            const isTranslated =
              item.translation_status === "translated" &&
              Boolean(item.translated_content);

            if (!isSent && !isTranslated && !isSameLanguage) {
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
              : isSameLanguage
                ? item.translated_content || item.content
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

                {!isSent && !isSameLanguage && (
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