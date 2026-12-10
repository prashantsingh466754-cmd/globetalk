import { useState } from "react";
import "./Profile.css";
import { supabase } from "./supabaseClient";

function Profile() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("Hindi");
  const [interest, setInterest] = useState("Coder");
  const [bio, setBio] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!name.trim() || !username.trim() || !country.trim()) {
      setMessage("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please log in again.");
      }

      const { error } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            name: name.trim(),
            username: username.trim().toLowerCase(),
            country: country.trim(),
            language,
            interest,
            bio: bio.trim(),
          },
          { onConflict: "id" }
        );

      if (error) throw error;

      setMessage("Your GlobeTalk profile has been saved successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-logo">🌍 GlobeTalk<span>.</span></div>
        <div className="profile-icon">👤</div>

        <h1>Complete Your Profile</h1>
        <p className="profile-subtitle">
          Tell the world a little about yourself.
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
            <label>Your Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="Hindi">Hindi</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="Japanese">Japanese</option>
              <option value="French">French</option>
            </select>
          </div>

          <div className="profile-field">
            <label>Your Interest</label>
            <select
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
            >
              <option value="Gamer">Gamer 🎮</option>
              <option value="Coder">Coder 💻</option>
            </select>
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
            {loading ? "Saving..." : "Complete Profile →"}
          </button>

          {message && (
            <p className="profile-message">{message}</p>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;