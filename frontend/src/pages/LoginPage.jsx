import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("userEmail", data.user.email);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm">
      <h1 className="page-title">Log In</h1>
      <p className="page-sub mb-6">Access your saved alerts and sightings.</p>

      <form onSubmit={handleSubmit} className="panel p-6">
        {error && <p className="mb-4 text-sm text-alert">{error}</p>}

        <label className="field-label">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field mb-4"
          placeholder="you@example.com"
        />

        <label className="field-label">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field mb-6"
          placeholder="••••••••"
        />

        <button type="submit" className="btn-primary w-full">
          Log In
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-400">
        Don't have an account?{" "}
        <Link to="/signup" className="font-medium text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}