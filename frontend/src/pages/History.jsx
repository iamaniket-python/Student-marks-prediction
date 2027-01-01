import { useEffect, useState } from "react";
import api from "../api";

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/predictions/history/")
      .then((response) => setItems(response.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-bold">Prediction History</h1>
      <p className="text-red-600">{error}</p>
      {items?.length === 0 && <p>Abhi koi prediction nahi hai.</p>}
      {items?.map((p) => (
        <div key={p.id} className="border rounded p-3">
          <p className="font-bold">{p.student_name}: {p.predicted_marks} / 100</p>
          <p className="text-sm">
            {new Date(p.created_at).toLocaleString()} | model v{p.model_version}
          </p>
        </div>
      ))}
    </main>
  );
}