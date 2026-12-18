import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import "./WorldPassport.css";

function WorldPassport({ onBack }) {
  const [stamps, setStamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPassport();
  }, []);

  async function loadPassport() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please login first.");
      }

      const { data, error: passportError } = await supabase
        .from("world_passport_stamps")
        .select("id, country, friend_id, unlocked_at")
        .eq("user_id", user.id)
        .order("unlocked_at", { ascending: true });

      if (passportError) throw passportError;

      setStamps(data || []);
    } catch (err) {
      console.error("World Passport error:", err);
      setError(err.message || "Unable to load your passport.");
    } finally {
      setLoading(false);
    }
  }

  const countries = [
    ...new Map(
      stamps.map((stamp) => [
        stamp.country.trim().toLowerCase(),
        stamp,
      ])
    ).values(),
  ];

  return (
    <div className="passport-page">
      <header className="passport-header">
        <button className="passport-back" onClick={onBack}>
          ← Back to Discover
        </button>

        <div className="passport-brand">🌍 GlobeTalk</div>
      </header>

      <main className="passport-main">
        <section className="passport-hero">
          <div className="passport-icon">🛂</div>

          <p className="passport-eyebrow">
            YOUR GLOBAL JOURNEY
          </p>

          <h1>World Passport</h1>

          <p>
            Every international friendship opens a new
            country in your world.
          </p>

          <div className="passport-stats">
            <div className="passport-stat">
              <strong>{countries.length}</strong>
              <span>Countries unlocked</span>
            </div>

            <div className="passport-stat">
              <strong>{stamps.length}</strong>
              <span>Total stamps</span>
            </div>
          </div>
        </section>

        <section className="passport-collection">
          <div className="passport-section-heading">
            <div>
              <p>YOUR COLLECTION</p>
              <h2>Country Stamps</h2>
            </div>

            <span>🌎</span>
          </div>

          {loading ? (
            <div className="passport-message">
              Loading your passport...
            </div>
          ) : error ? (
            <div className="passport-error">
              {error}
              <button onClick={loadPassport}>
                Try Again
              </button>
            </div>
          ) : countries.length === 0 ? (
            <div className="passport-empty">
              <div>🌍</div>
              <h3>Your journey starts here!</h3>
              <p>
                Accept a friend request from someone in
                another country to unlock your first stamp.
              </p>
            </div>
          ) : (
            <div className="passport-stamp-grid">
              {countries.map((stamp) => (
                <div
                  className="passport-stamp"
                  key={stamp.id}
                >
                  <div className="passport-stamp-icon">
                    🌐
                  </div>

                  <h3>{stamp.country}</h3>

                  <span>COUNTRY UNLOCKED</span>

                  <small>
                    {new Date(
                      stamp.unlocked_at
                    ).toLocaleDateString()}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="passport-footer">
          One World. Every Language. ❤️
        </p>
      </main>
    </div>
  );
}

export default WorldPassport;