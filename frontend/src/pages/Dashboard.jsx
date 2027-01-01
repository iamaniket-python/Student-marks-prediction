import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/analytics/dashboard/")
      .then((response) => setStats(response.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const cards = [
    ["Total students", stats.total_students],
    ["Average predicted", stats.average_predicted ?? "—"],
    ["Need support", stats.needs_support],
  ];

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cards.map(([label, value]) => (
          <div key={label} className="border rounded p-4">
            <p className="text-sm">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="font-bold">Performance distribution</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={stats.distribution}>
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </main>
  );
}