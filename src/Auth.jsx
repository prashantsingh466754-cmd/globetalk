import { useEffect, useState } from "react";
import "./Auth.css";
import Profile from "./Profile";
import { supabase } from "./supabaseClient";

function Auth({ initialMode = "login", onBack }) {
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const [showProfile, setShowProfile] = useState(false);

  const [isRecovery, setIsRecovery] = useState(() => {
    return (
      window.location.hash.includes("type=recovery") ||
      window.location.search.includes("reset-password=true")
    );
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
        setIsLogin(true);
        setMessage("");
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  if (showProfile) {
    return <Profile />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isRecovery) {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        const { error } = await supabase.auth.updateUser({
          password,
        });

        if (error) throw error;

        setIsRecovery(false);
        setIsLogin(true);
        setPassword("");
        setConfirmPassword("");

        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );

        setMessage("Password updated successfully! Please log in.");
      } else if (!isLogin) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        });

        if (error) throw error;

        if (data.session) {
          setShowProfile(true);
        } else {
          setMessage(
            "Account created! Please verify your email, then log in."
          );
          setIsLogin(true);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (profile) {
          setMessage("Login successful!");
          window.location.reload();
        } else {
          setShowProfile(true);
        }
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setMessage("");
    setLoading(true);

    try {
      if (!email) {
        throw new Error("Please enter your email address first.");
      }

      const { error } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/?reset-password=true`,
        }
      );

      if (error) throw error;

      setMessage("Password reset link sent! Please check your email.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <a href="#" className="auth-logo" onClick={onBack}>
          🌍 GlobeTalk<span>.</span>
        </a>

        <h1>
          {isRecovery
            ? "Create new password"
            : isLogin
              ? "Welcome back!"
              : "Join GlobeTalk"}
        </h1>

        <p className="auth-subtitle">
          {isRecovery
            ? "Choose a new password for your account."
            : isLogin
              ? "Login to connect with the world."
              : "Create your free account and meet the world."}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && !isRecovery && (
            <div className="auth-field">
              <label>Full name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          {!isRecovery && (
            <div className="auth-field">
              <label>Email address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>{isRecovery ? "New password" : "Password"}</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {isRecovery && (
            <div className="auth-field">
              <label>Confirm new password</label>
              <input
                type="password"
                placeholder="Enter password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRecovery
                ? "Update password"
                : isLogin
                  ? "Log in"
                  : "Create account →"}
          </button>
        </form>

        {isLogin && !isRecovery && (
          <p className="auth-switch">
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
            >
              Forgot password?
            </button>
          </p>
        )}

        {message && (
          <p className="profile-message">{message}</p>
        )}

        {!isRecovery && (
          <p className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
            >
              {isLogin ? "Sign up" : "Log in"}
            </button>
          </p>
        )}

        <button className="back-home" onClick={onBack}>
          ← Back to home
        </button>
      </div>
    </div>
  );
}

export default Auth;
