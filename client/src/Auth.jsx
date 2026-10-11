
import { useState } from "react";
import { supabase } from "./supabase";
import { FileText, Mail, Lock, ArrowRight } from "lucide-react";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          onLogin(data.session);
        } else {
          setMessage(
            "Registration successful! Check your email to confirm your account, then sign in."
          );
          setMode("login");
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        onLogin(data.session);
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-icon">
            <FileText size={25} />
          </span>
          <span>
            doc<span className="brand-accent">mate</span>
          </span>
        </div>

        <p className="auth-eyebrow">YOUR AI DOCUMENT COMPANION</p>

        <h1>
          {mode === "login" ? "Welcome back." : "Create your account."}
        </h1>

        <p className="auth-description">
          {mode === "login"
            ? "Sign in to continue learning with your documents."
            : "Join DocMate and make every page count."}
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={18} />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <label htmlFor="auth-password">Password</label>
          <div className="auth-input-wrap">
            <Lock size={18} />
            <input
              id="auth-password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-message" role="status">{message}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setMessage("");
            }}
          >
            {mode === "login" ? "Register" : "Sign in"}
          </button>
        </p>

        <p className="auth-footer">
          Your workspace for smarter reading.
        </p>
      </section>
    </main>
  );
}
