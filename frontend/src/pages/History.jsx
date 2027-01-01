import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

// same limits as the backend
function getCategory(marks) {
  if (marks >= 85) return ["Excellent", "bg-emerald-100 text-emerald-800", "bg-emerald-500"];
  if (marks >= 70) return ["Good", "bg-teal-100 text-teal-800", "bg-teal-500"];
  if (marks >= 50) return ["Average", "bg-amber-100 text-amber-800", "bg-amber-500"];
  return ["Needs Support", "bg-rose-100 text-rose-800", "bg-rose-500"];
}

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/predictions/history/")
      .then((response) => setItems(response.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <h1 className="text-2xl font-bold">🕘 Prediction History</h1>
        <p className="text-sm text-teal-100">
          {items ? `Total predictions: ${items.length}` : "Purani predictions"}
        </p>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
      {!items && !error && <p className="animate-pulse text-slate-500">Loading...</p>}

      {items?.length === 0 && (
        <div className="rounded-xl bg-white p-10 text-center shadow">
          <p className="mb-4 text-slate-500">Abhi koi prediction nahi hai.</p>
          <Link to="/predict" className="rounded-lg bg-teal-600 px-4 py-2 font-semibold text-white hover:bg-teal-700">
            Pehli prediction karo
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {items?.map((p) => {
          const [category, badge, bar] = getCategory(p.predicted_marks);
          return (
            <article key={p.id} className="rounded-xl bg-white p-5 shadow transition hover:shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link to={`/students/${p.student}`} className="font-bold text-slate-900 hover:text-teal-700">
                    {p.student_name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {new Date(p.created_at).toLocaleString()} · model v{p.model_version}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge}`}>{category}</span>
                  <p className="text-2xl font-bold">
                    {p.predicted_marks}
                    <span className="text-sm font-normal text-slate-400"> / 100</span>
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${bar}`} style={{ width: `${p.predicted_marks}%` }} />
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-center text-sm text-slate-500">
        Ye sab estimates hain, actual exam results nahi.
      </p>
    </main>
  );
}