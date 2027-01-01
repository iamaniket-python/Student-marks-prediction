import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

const FIELDS = [
  ["name", "Student name", "Jaise: Asha Kumari", 100],
  ["roll_number", "Roll number", "Jaise: 23", 30],
  ["class_name", "Class", "Jaise: 10A", 30],
];

export default function AddStudent() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setLoading(true);
    try {
      await api.post("/students/", data);
      navigate("/students");
    } catch (err) {
      const details = err.response?.data;
      setError(details ? Object.values(details).flat().join(" ") : err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-lg">
      <header className="bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white">
        <h1 className="text-2xl font-bold">➕ Add Student</h1>
        <p className="text-sm text-teal-100">Naye student ki details bharo</p>
      </header>

      <form onSubmit={submit} className="space-y-4 p-6">
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {FIELDS.map(([name, label, placeholder, maxLength]) => (
          <label key={name} className="block text-sm font-medium text-slate-700">
            {label}
            <input
              name={name}
              placeholder={placeholder}
              maxLength={maxLength}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
            />
          </label>
        ))}

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/students" className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600 hover:bg-slate-100">
            Cancel
          </Link>
          <button disabled={loading} className="rounded-lg bg-teal-600 px-6 py-2 font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
            {loading ? "Saving..." : "Save student"}
          </button>
        </div>
      </form>
    </main>
  );
}