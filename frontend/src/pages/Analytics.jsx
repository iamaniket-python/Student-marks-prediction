import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";

const METRICS = {
  mae: ["MAE", "Average galti (marks), kam accha"],
  mse: ["MSE", "Squared galti, kam accha"],
  rmse: ["RMSE", "Badi galtiyon par zyada weight, kam accha"],
  r2: ["R² Score", "1 ke jitna paas utna accha"],
};

export default function Analytics() {
  const [model, setModel] = useState(null);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/analytics/model-metrics/"), api.get("/predictions/history/")])
      .then(([metrics, history]) => {
        setModel(metrics.data);
        // history is newest first, so keep the first entry for each student
        const latest = new Map();
        for (const p of history.data) {
          if (!latest.has(p.student)) {
            latest.set(p.student, { id: p.student, name: p.student_name, marks: p.predicted_marks });
          }
        }
        setStudents([...latest.values()]);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!model) return <p className="animate-pulse text-slate-500">Loading...</p>;

  return (
    <main className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <h1 className="text-2xl font-bold">📊 Analytics</h1>
        <p className="text-sm text-teal-100">Student predictions aur model performance</p>
      </header>

      <section className="rounded-xl bg-white p-5 shadow">
        <h2 className="mb-4 font-bold">Latest predicted marks per student</h2>
        {students.length === 0 ? (
          <p className="py-10 text-center text-slate-500">Abhi koi prediction nahi hai.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={students}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="marks" fill="#0d9488" radius={[8, 8, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="rounded-xl bg-white p-5 shadow">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Model performance</h2>
          <span className="rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-800">
            {model.model.replaceAll("_", " ")} · v{model.version}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(model.test_metrics).map(([key, value]) => (
            <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">{METRICS[key]?.[0] ?? key}</p>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-xs text-slate-500">{METRICS[key]?.[1]}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          ⚠️ Ye metrics synthetic test data par hain, real students ki performance ke nahi.
        </p>
      </section>
    </main>
  );
}