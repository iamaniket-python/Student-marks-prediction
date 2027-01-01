import { useEffect, useState } from "react";
import api from "../api";

const FIELDS = [
  ["study_hours", "Study hours per day", 24],
  ["attendance", "Attendance %", 100],
  ["previous_marks", "Previous marks", 100],
  ["assignment_completion", "Assignment completion %", 100],
  ["sleep_hours", "Sleep hours", 24],
  ["study_consistency", "Study consistency (0-100)", 100],
];
const input = "border rounded p-2 w-full";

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
      setError(JSON.stringify(err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h1 className="text-2xl font-bold">Predict Marks</h1>
      <select name="student" required className={input}>
        <option value="">Select student</option>
        {students.map((s) => (
          <option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>
        ))}
      </select>
      {FIELDS.map(([name, label, max]) => (
        <label key={name} className="block">
          {label}
          <input name={name} type="number" min="0" max={max} step="0.1" required className={input} />
        </label>
      ))}
      <label className="block">
        Extracurricular activity
        <select name="extracurricular" className={input}>
          <option value="0">No</option>
          <option value="1">Yes</option>
        </select>
      </label>
      <button disabled={loading} className="bg-blue-600 text-white rounded px-4 py-2">
        {loading ? "Predicting..." : "Predict"}
      </button>
      <p className="text-red-600">{error}</p>
      {result && (
        <section className="border rounded p-4 space-y-2">
          <p className="text-3xl font-bold">{result.predicted_marks} / 100</p>
          <p>{result.performance_category}</p>
          <progress value={result.predicted_marks} max="100" className="w-full" />
          <p className="text-sm">
            Ye sirf estimate hai, actual exam result nahi. Model synthetic data par trained hai.
          </p>
        </section>
      )}
    </form>
  );
}