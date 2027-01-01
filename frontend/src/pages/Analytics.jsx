import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";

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
            latest.set(p.student, { name: p.student_name, marks: p.predicted_marks });
          }
        }
        setStudents([...latest.values()]);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!model) return <p>Loading...</p>;

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <h2 className="font-bold">Latest predicted marks per student</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={students}>
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="marks" fill="#16a34a" />
        </BarChart>
      </ResponsiveContainer>
      <section className="border rounded p-4">
        <h2 className="font-bold">Model: {model.model} (v{model.version})</h2>
        {Object.entries(model.test_metrics).map(([key, value]) => (
          <p key={key}>{key.toUpperCase()}: {value}</p>
        ))}
        <p className="text-sm">Ye metrics synthetic test data par hain.</p>
      </section>
    </main>
  );
}