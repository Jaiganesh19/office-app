import { useState } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { login, resetPassword, errorMessage } from "../services/authService";

export default function Login() {
  const { user, role, loading, notice, setNotice } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={`/${role}`} replace />;

  async function run(action, success = "") {
    setBusy(true);
    setNotice("");
    try {
      await action();
      if (success) setNotice(success);
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    run(() => login(email, password));
  }

  return (
    <main className="card">
      <h1>Login</h1>
      <form onSubmit={submit}>
        <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={busy || loading}>{busy || loading ? "Please wait..." : "Login"}</button>
      </form>
      <button className="link" disabled={busy} onClick={() =>
        email ? run(() => resetPassword(email), "If that email is registered, a reset link has been sent.")
              : setNotice("Type your email first.")}>
        Forgot password?
      </button>
      {notice && <p role="alert">{notice}</p>}
      <Link to="/register">Register as employee</Link>
    </main>
  );
}