import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import AuthCard, { Field, buttonClass } from "../AuthCard";

export default function Login() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/auth/login/", data);
      sessionStorage.setItem("token", response.data.access);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Student Marks Predictor" error={error}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username" name="username" autoComplete="username" />
        <Field label="Password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="h-4 w-4 accent-teal-700"
          />
          Show password
        </label>
        <button disabled={loading} className={buttonClass}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        Naye ho? <Link to="/register" className="font-semibold text-teal-700">Register karo</Link>
      </p>
      <p className="mt-2 text-center text-sm"><Link to="/" className="text-slate-500">← Home</Link></p>
    </AuthCard>
  );
}