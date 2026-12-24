import { useState } from "react";
import { ArrowRight, Boxes, LockKeyhole, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { login, register } from "../api/authApi.js";
import { ApiError } from "../api/http.js";
import { useToast } from "../context/ToastContext.jsx";

export default function AuthPage({ mode, onSignIn }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { notifyResponse, pushToast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      if (isRegister) {
        await register({ username, password }, notifyResponse);
        setUsername("");
        setPassword("");
        navigate("/login", { replace: true });
      } else {
        const response = await login({ username, password }, notifyResponse);
        const accessToken = response?.data?.accessToken;
        if (!accessToken) {
          pushToast("error", "The login response did not include an access token.");
          return;
        }
        onSignIn(accessToken);
      }
    } catch (error) {
      if (!(error instanceof ApiError)) pushToast("error", error.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-glow auth-glow--one" />
      <div className="auth-glow auth-glow--two" />
      <section className="auth-card">
        <Link className="auth-brand" to="/login" aria-label="Product Desk">
          <span className="brand__mark"><Boxes size={21} /></span>
          <span>Product<span className="brand__accent">Desk</span></span>
        </Link>
        <div className="auth-heading">
          <span className="eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</span>
          <h1>{isRegister ? "Regist Account" : "Login"}</h1>
          <p>{isRegister ? "Create an account to manage your products." : "Please login for continue"}</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <label className="field-label" htmlFor="username">Username</label>
          <div className="input-with-icon">
            <UserRound size={17} />
            <input
              id="username"
              name="username"
              placeholder="Your Username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>
          <label className="field-label" htmlFor="password">Password</label>
          <div className="input-with-icon">
            <LockKeyhole size={17} />
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Type your password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <button className="button button--primary auth-submit" type="submit" disabled={busy}>
            {busy ? "Please wait…" : isRegister ? "Register" : "Login"}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>
        {!isRegister && (
          <p className="auth-switch">
            Have no account? <Link to="/register">Create one here</Link>
          </p>
        )}
        {isRegister && (
          <p className="auth-switch">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        )}
        {isRegister && <p className="auth-hint">Username: 8–50 letters, numbers, or underscores. Password: 8–50 characters with a special character (!@#$).</p>}
      </section>
      <p className="auth-footer">A focused space for your product catalog.</p>
    </main>
  );
}
