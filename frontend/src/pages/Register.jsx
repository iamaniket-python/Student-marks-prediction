import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import AuthCard, { Field, buttonClass } from "../AuthCard";

export default function Register() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const passwordType = showPassword ? "text" : "password";

  async function submit(event) {
    event.preventDefault();
    const { username, password, confirm } = Object.fromEntries(new FormData(event.currentTarget));
    if (password !== confirm) {
      setError("Passwords match nahi kar rahe");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register/", { username, password });
      const response = await api.post("/auth/login/", { username, password });
      sessionStorage.setItem("token", response.data.access);
      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Create account" subtitle="Kuch second mein shuru karo" error={error}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username" name="username" autoComplete="username" />
        <Field label="Password (min 8)" name="password" type={passwordType} minLength={8} autoComplete="new-password" />
        <Field label="Confirm password" name="confirm" type={passwordType} minLength={8} autoComplete="new-password" />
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
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        Account hai? <Link to="/login" className="font-semibold text-teal-700">Login</Link>
      </p>
      <p className="mt-2 text-center text-sm"><Link to="/" className="text-slate-500">← Home</Link></p>
    </AuthCard>
  );
}