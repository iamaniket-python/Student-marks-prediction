import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const FIELDS = [
  ["study_hours", "Study hours per day", 24],
  ["attendance", "Attendance %", 100],
  ["previous_marks", "Previous marks", 100],
  ["assignment_completion", "Assignment completion %", 100],
  ["sleep_hours", "Sleep hours", 24],
  ["study_consistency", "Study consistency (0-100)", 100],
];

const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200";

const COLORS = {
  Excellent: "bg-emerald-100 text-emerald-800",
  Good: "bg-teal-100 text-teal-800",
  Average: "bg-amber-100 text-amber-800",
  "Needs Support": "bg-rose-100 text-rose-800",
};

export default function Predict() {
  const [students, setStudents] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/students/")
      .then((response) => setStudents(response.data))
      .catch((err) => setError(err.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await api.post("/predictions/predict/", data);
      setResult(response.data);
    } catch (err) {
      const details = err.response?.data;
      setError(
        details && typeof details === "object"
          ? Object.entries(details).map(([key, value]) => `${key}: ${[value].flat().join(" ")}`).join(" | ")
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <h1 className="text-2xl font-bold">🎯 Predict Marks</h1>
        <p className="text-sm text-teal-100">Student ki details bharo aur estimate dekho</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-6 shadow lg:col-span-2">
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <label className="block text-sm font-medium text-slate-700">
            Student
            <select name="student" required className={input}>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(([name, label, max]) => (
              <label key={name} className="block text-sm font-medium text-slate-700">
                {label}
                <input name={name} type="number" min="0" max={max} step="0.1" placeholder={`0 - ${max}`} required className={input} />
              </label>
            ))}
            <label className="block text-sm font-medium text-slate-700">
              Extracurricular activity
              <select name="extracurricular" className={input}>
                <option value="0">No</option>
                <option value="1">Yes</option>
              </select>
            </label>
          </div>

          <button disabled={loading} className="w-full rounded-lg bg-teal-600 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
            {loading ? "Predicting..." : "Predict marks"}
          </button>
        </form>

        <aside className="self-start rounded-xl bg-white p-6 text-center shadow">
          <h2 className="mb-4 font-bold">Result</h2>
          {result ? (
            <div className="space-y-4">
              <p className="text-5xl font-bold text-teal-700">{result.predicted_marks}</p>
              <p className="text-sm text-slate-400">out of 100</p>
              <span className={`inline-block rounded-full px-4 py-1 text-sm font-semibold ${COLORS[result.performance_category]}`}>
                {result.performance_category}
              </span>
              <progress value={result.predicted_marks} max="100" className="h-3 w-full accent-teal-600" />
              <Link to="/history" className="block text-sm text-teal-700 hover:underline">History dekho</Link>
            </div>
          ) : (
            <p className="py-8 text-slate-400">Form bharne ke baad result yahan aayega.</p>
          )}
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-left text-xs text-amber-800">
            ⚠️ Ye sirf estimate hai, actual exam result nahi. Model synthetic data par trained hai.
          </p>
        </aside>
      </div>
    </main>
  );
}