import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import "./DailyGlobalQuestion.css";

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function DailyGlobalQuestion({ onBack }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadDailyQuestions();
  }, []);

  async function loadDailyQuestions() {
    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentUser = authData?.user;

      if (!currentUser) {
        setError("Please log in to participate in Daily Global Questions.");
        setLoading(false);
        return;
      }

      setUser(currentUser);

      const { data: profileData, error: profileError } =
        await supabase
          .from("profiles")
          .select("name, username, country, language")
          .eq("id", currentUser.id)
          .maybeSingle();

      if (profileError) throw profileError;
      setProfile(profileData);

      const { data: questionData, error: questionError } =
        await supabase
          .from("daily_questions")
          .select("*")
          .eq("question_date", getTodayDate())
          .order("question_number", { ascending: true });

      if (questionError) throw questionError;

      if (!questionData || questionData.length !== 3) {
        throw new Error(
          "Today's 3 questions are not available yet. Please try again later."
        );
      }

      setQuestions(questionData);

      const questionIds = questionData.map((question) => question.id);

      const { data: answerData, error: answerError } =
        await supabase
          .from("daily_question_answers")
          .select("*")
          .in("question_id", questionIds)
          .order("created_at", { ascending: false });

      if (answerError) throw answerError;
      setAnswers(answerData || []);

      const initialDrafts = {};

      (answerData || []).forEach((answer) => {
        if (answer.user_id === currentUser.id) {
          initialDrafts[answer.question_id] = answer.answer;
        }
      });

      setDrafts(initialDrafts);

      const userIds = [
        ...new Set((answerData || []).map((answer) => answer.user_id)),
      ];

      if (userIds.length > 0) {
        const { data: profileList, error: profilesError } =
          await supabase
            .from("profiles")
            .select("id, name, username, country")
            .in("id", userIds);

        if (profilesError) throw profilesError;

        const profileMap = {};

        (profileList || []).forEach((item) => {
          profileMap[item.id] = item;
        });

        setProfiles(profileMap);
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleDraftChange(questionId, value) {
    setDrafts((previous) => ({
      ...previous,
      [questionId]: value,
    }));
  }

  async function saveAnswer(questionId) {
    if (!user) {
      setError("Please log in first to submit your answer.");
      return;
    }

    const answerText = (drafts[questionId] || "").trim();

    if (!answerText) {
      setMessage("Please write your answer first.");
      return;
    }

    if (answerText.length > 1000) {
      setMessage("Your answer must be 1000 characters or less.");
      return;
    }

    setSaving((previous) => ({
      ...previous,
      [questionId]: true,
    }));

    setMessage("");
    setError("");

    try {
      const existingAnswer = answers.find(
        (answer) =>
          answer.question_id === questionId &&
          answer.user_id === user.id
      );

      let result;

      if (existingAnswer) {
        result = await supabase
          .from("daily_question_answers")
          .update({ answer: answerText })
          .eq("id", existingAnswer.id)
          .eq("user_id", user.id)
          .select()
          .single();
      } else {
        result = await supabase
          .from("daily_question_answers")
          .insert({
            question_id: questionId,
            user_id: user.id,
            answer: answerText,
          })
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setAnswers((previous) => {
        if (existingAnswer) {
          return previous.map((item) =>
            item.id === existingAnswer.id ? result.data : item
          );
        }

        return [result.data, ...previous];
      });

      setProfiles((previous) => ({
        ...previous,
        [user.id]: {
          id: user.id,
          name: profile?.name || "GlobeTalk Member",
          username: profile?.username || "",
          country: profile?.country || "",
        },
      }));

      setMessage(
        existingAnswer
          ? "Your answer has been updated successfully!"
          : "Your answer has been shared with the world!"
      );
    } catch (err) {
      setError(err.message || "Unable to save your answer.");
    } finally {
      setSaving((previous) => ({
        ...previous,
        [questionId]: false,
      }));
    }
  }

  if (loading) {
    return (
      <div className="daily-question-page">
        <div className="daily-question-container">
          <p>Loading today's global questions...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="daily-question-page">
        <div className="daily-question-container">
          <button className="daily-question-back" onClick={onBack}>
            ← Back to GlobeTalk
          </button>
          <h1 className="daily-question-heading">
            Daily Global Questions
          </h1>
          <div className="daily-question-message">
            {error || "Please log in to participate."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="daily-question-page">
      <div className="daily-question-container">
        <div className="daily-question-header">
          <button className="daily-question-back" onClick={onBack}>
            ← Back
          </button>
        </div>

        <h1 className="daily-question-heading">
          Daily Global Questions 🌍
        </h1>

        <p className="daily-question-subtitle">
          Three questions. Different perspectives. One connected world.
          Share your thoughts and discover what people around the world
          think.
        </p>

        {message && (
          <div className="daily-question-message">{message}</div>
        )}

        {error && (
          <div className="daily-question-message daily-question-error">
            {error}
          </div>
        )}

        {questions.map((question, index) => {
          const ownAnswer = answers.find(
            (answer) =>
              answer.question_id === question.id &&
              answer.user_id === user.id
          );

          const questionAnswers = answers.filter(
            (answer) => answer.question_id === question.id
          );

          return (
            <section className="daily-question-card" key={question.id}>
              <span className="daily-question-number">
                QUESTION {index + 1} OF 3
              </span>

              <h2 className="daily-question-text">
                {question.question_text}
              </h2>

              <textarea
                className="daily-question-textarea"
                placeholder="Share your thoughts with the world..."
                value={drafts[question.id] || ""}
                onChange={(event) =>
                  handleDraftChange(question.id, event.target.value)
                }
                maxLength={1000}
              />

              <div className="daily-question-count">
                {(drafts[question.id] || "").length}/1000 characters
              </div>

              <button
                className="daily-question-save"
                onClick={() => saveAnswer(question.id)}
                disabled={Boolean(saving[question.id])}
              >
                {saving[question.id]
                  ? "Saving..."
                  : ownAnswer
                    ? "Update Answer"
                    : "Share Answer"}
              </button>

              <div className="daily-question-answers">
                <h3>
                  🌎 Worldwide Answers ({questionAnswers.length})
                </h3>

                {questionAnswers.length === 0 ? (
                  <div className="daily-question-empty">
                    Be the first person to answer this question!
                  </div>
                ) : (
                  questionAnswers.map((answer) => {
                    const answerProfile = profiles[answer.user_id];

                    return (
                      <div
                        className="daily-question-answer"
                        key={answer.id}
                      >
                        <div className="daily-question-answer-user">
                          <span>
                            {answerProfile?.name ||
                              answerProfile?.username ||
                              "GlobeTalk Member"}
                            {answer.user_id === user.id ? " (You)" : ""}
                          </span>
                          <span>{answerProfile?.country || "🌍"}</span>
                        </div>

                        <p className="daily-question-answer-text">
                          {answer.answer}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default DailyGlobalQuestion;