import { useEffect, useState } from "react";
import "./Profile.css";
import { supabase } from "./supabaseClient";

function getLocalTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function Profile({ mode = "create", onBack }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("Hinglish");
  const [learningLanguage, setLearningLanguage] = useState("English");
  const [interest, setInterest] = useState("Coder");
  const [bio, setBio] = useState("");
  const [timezone, setTimezone] = useState(getLocalTimezone());

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(mode === "edit");

  useEffect(() => {
    if (mode === "edit") {
      loadMyProfile();
    }
  }, [mode]);

  async function loadMyProfile() {
    setPageLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please log in again.");
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "name, username, country, language, learning_language, interest, bio, timezone"
        )
        .eq("id", user.id)
        .single();

      if (error) throw error;

      setName(data.name || "");
      setUsername(data.username || "");
      setCountry(data.country || "");
      setLanguage(data.language || "Hinglish");
      setLearningLanguage(data.learning_language || "English");
      setInterest(data.interest || "Coder");
      setBio(data.bio || "");
      setTimezone(data.timezone || getLocalTimezone());
    } catch (error) {
      setMessage(error.message || "Could not load your profile.");
    } finally {
      setPageLoading(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!name.trim() || !username.trim() || !country.trim()) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (!timezone.trim()) {
      setMessage("Please enter a valid timezone.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please log in again.");
      }

      const profileData = {
        name: name.trim(),
        username: username.trim().toLowerCase(),
        country: country.trim(),
        language,
        learning_language: learningLanguage,
        interest,
        bio: bio.trim(),
        timezone: timezone.trim(),
      };

      let error;

      if (mode === "edit") {
        const result = await supabase
          .from("profiles")
          .update(profileData)
          .eq("id", user.id);

        error = result.error;
      } else {
        const result = await supabase
          .from("profiles")
          .upsert(
            {
              id: user.id,
              ...profileData,
            },
            { onConflict: "id" }
          );

        error = result.error;
      }

      if (error) throw error;

      setMessage(
        mode === "edit"
          ? "Your profile has been updated successfully!"
          : "Your GlobeTalk profile has been saved successfully!"
      );
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <p className="profile-status">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-logo">
          🌍 GlobeTalk<span>.</span>
        </div>

        <div className="profile-icon">👤</div>

        <h1>
          {mode === "edit" ? "Edit Your Profile" : "Complete Your Profile"}
        </h1>

        <p className="profile-subtitle">
          {mode === "edit"
            ? "Update your details and language preferences."
            : "Tell the world a little about yourself."}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="profile-field">
            <label>Full Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="profile-field">
            <label>Username *</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a unique username"
              required
            />
          </div>

          <div className="profile-field">
            <label>Country *</label>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Enter your country"
              required
            />
          </div>

          <div className="profile-field">
            <label>Preferred Chat Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="Hindi">🇮🇳 Hindi</option>
              <option value="Hinglish">🇮🇳 Hinglish</option>
              <option value="English">🌍 English</option>
            </select>
          </div>

          <div className="profile-field">
            <label>Language I Want to Learn</label>
            <select
              value={learningLanguage}
              onChange={(e) => setLearningLanguage(e.target.value)}
            >
              <option value="English">🌍 English</option>
              <option value="Hindi">🇮🇳 Hindi</option>
              <option value="Hinglish">🇮🇳 Hinglish</option>
              <option value="French">🇫🇷 French</option>
              <option value="Spanish">🇪🇸 Spanish</option>
              <option value="German">🇩🇪 German</option>
              <option value="Japanese">🇯🇵 Japanese</option>
              <option value="Korean">🇰🇷 Korean</option>
              <option value="Chinese">🇨🇳 Chinese</option>
              <option value="Arabic">🌍 Arabic</option>
              <option value="Portuguese">🇧🇷 Portuguese</option>
              <option value="Russian">🇷🇺 Russian</option>
              <option value="Italian">🇮🇹 Italian</option>
            </select>
          </div>

          <div className="profile-field">
            <label>Your Interest</label>
            <select
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
            >
              <option value="Student">Student 🎓</option>
              <option value="Gamer">Gamer 🎮</option>
              <option value="Coder">Coder 💻</option>
            </select>
          </div>

          <div className="profile-field">
            <label>Your Timezone</label>
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="Example: Asia/Kolkata"
              required
            />
            <small>
              Automatically detected. You can change it if needed.
            </small>
          </div>

          <div className="profile-field">
            <label>Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell people about yourself..."
              rows="4"
            />
          </div>

          <button
            className="profile-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes →"
                : "Complete Profile →"}
          </button>

          {message && (
            <p className="profile-message">{message}</p>
          )}

          {mode === "edit" && (
            <button
              type="button"
              onClick={onBack}
              style={{
                width: "100%",
                marginTop: "12px",
                padding: "12px",
                border: "1px solid #34415b",
                borderRadius: "9px",
                background: "#202d4b",
                color: "white",
                cursor: "pointer",
              }}
            >
              Back
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;