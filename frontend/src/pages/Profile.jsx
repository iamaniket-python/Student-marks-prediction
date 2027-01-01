import { useEffect, useState } from "react";
import api from "../api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/auth/profile/")
      .then((response) => setProfile(response.data))
      .catch((err) => setStatus({ type: "error", text: err.message }));
  }, []);

  async function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ type: "", text: "" });
    setSaving(true);
    try {
      const response = await api.patch("/auth/profile/", data);
      setProfile(response.data);
      setStatus({ type: "success", text: "Profile save ho gaya" });
    } catch (err) {
      const details = err.response?.data;
      setStatus({ type: "error", text: details?.email?.join(" ") || err.message });
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return status.text
      ? <p className="rounded-xl bg-red-50 p-4 text-red-700">{status.text}</p>
      : <p className="animate-pulse text-slate-500">Loading...</p>;
  }

  return (
    <main className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-lg">
      <header className="flex items-center gap-4 bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold uppercase text-teal-700">
          {profile.username[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{profile.username}</h1>
          <span className="rounded-full bg-white/20 px-3 py-0.5 text-sm">
            {profile.is_staff ? "Admin" : "Teacher"}
          </span>
        </div>
      </header>

      <form onSubmit={save} className="space-y-4 p-6">
        {status.text && (
          <p className={`rounded-lg p-3 text-sm ${status.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            {status.text}
          </p>
        )}
        <label className="block text-sm font-medium text-slate-700">
          Username
          <input value={profile.username} disabled className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-slate-500" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input name="email" type="email" defaultValue={profile.email} placeholder="you@example.com" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200" />
        </label>
        <button disabled={saving} className="w-full rounded-lg bg-teal-600 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}