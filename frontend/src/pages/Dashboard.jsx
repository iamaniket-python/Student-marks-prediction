import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/analytics/dashboard/")
      .then((response) => setStats(response.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!stats) return <p className="animate-pulse text-slate-500">Loading...</p>;

  const cards = [
    ["👥", "Total students", stats.total_students, "border-teal-500"],
    ["📈", "Average predicted", stats.average_predicted ?? "—", "border-indigo-500"],
    ["⚠️", "Need support", stats.needs_support, "border-rose-500"],
  ];

  return (
    <main className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-teal-100">Students ki performance ek nazar mein</p>
        </div>
        <Link to="/predict" className="rounded-lg bg-white px-4 py-2 font-semibold text-teal-700 hover:bg-teal-50">
          + New prediction
        </Link>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map(([icon, label, value, color]) => (
          <div key={label} className={`rounded-xl border-l-4 bg-white p-5 shadow ${color}`}>
            <p className="text-2xl">{icon}</p>
            <p className="mt-2 text-sm text-slate-500">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* <section className="rounded-xl bg-white p-5 shadow">
        <h2 className="mb-4 font-bold">Performance distribution</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={stats.distribution}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section> */}
    </main>
  );
}