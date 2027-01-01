import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";

const FIELDS = [
  ["name", "Student name", 100],
  ["roll_number", "Roll number", 30],
  ["class_name", "Class", 30],
];

export default function StudentDetails() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/students/${id}/`), api.get("/predictions/history/")])
      .then(([details, history]) => {
        setStudent(details.data);
        setPredictions(history.data.filter((p) => p.student === Number(id)));
      })
      .catch((err) => setStatus({ type: "error", text: err.message }));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ type: "", text: "" });
    setSaving(true);
    try {
      const response = await api.put(`/students/${id}/`, data);
      setStudent(response.data);
      setStatus({ type: "success", text: "Student update ho gaya" });
    } catch (err) {
      const details = err.response?.data;
      setStatus({ type: "error", text: details ? Object.values(details).flat().join(" ") : err.message });
    } finally {
      setSaving(false);
    }
  }

  if (!student) {
    return status.text
      ? <p className="rounded-xl bg-red-50 p-4 text-red-700">{status.text}</p>
      : <p className="animate-pulse text-slate-500">Loading...</p>;
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <div>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <p className="text-sm text-teal-100">Roll {student.roll_number} · Class {student.class_name}</p>
        </div>
        <Link to="/students" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal-700">
          ← Students
        </Link>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={save} className="space-y-4 self-start rounded-xl bg-white p-6 shadow">
          <h2 className="font-bold">Edit details</h2>
          {status.text && (
            <p className={`rounded-lg p-3 text-sm ${status.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
              {status.text}
            </p>
          )}
          {FIELDS.map(([field, label, maxLength]) => (
            <label key={field} className="block text-sm font-medium text-slate-700">
              {label}
              <input name={field} defaultValue={student[field]} maxLength={maxLength} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200" />
            </label>
          ))}
          <button disabled={saving} className="w-full rounded-lg bg-teal-600 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
            {saving ? "Saving..." : "Update"}
          </button>
        </form>

        <section className="self-start rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 font-bold">Predictions ({predictions.length})</h2>
          {predictions.length === 0 && <p className="text-slate-500">Abhi koi prediction nahi hai.</p>}
          <div className="space-y-4">
            {predictions.map((p) => (
              <div key={p.id}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">{new Date(p.created_at).toLocaleString()}</span>
                  <span className="font-bold">{p.predicted_marks} / 100</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-teal-500" style={{ width: `${p.predicted_marks}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}