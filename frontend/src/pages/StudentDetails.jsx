import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

export default function StudentDetails() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/students/${id}/`), api.get("/predictions/history/")])
      .then(([details, history]) => {
        setStudent(details.data);
        setPredictions(history.data.filter((p) => p.student === Number(id)));
      })
      .catch((err) => setMessage(err.message));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await api.put(`/students/${id}/`, data);
      setStudent(response.data);
      setMessage("Saved");
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || err.message));
    }
  }

  if (!student) return <p>{message || "Loading..."}</p>;

  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-bold">{student.name}</h1>
      <form onSubmit={save} className="space-y-2">
        {["name", "roll_number", "class_name"].map((field) => (
          <input key={field} name={field} defaultValue={student[field]} required className="border rounded p-2 w-full" />
        ))}
        <button className="bg-blue-600 text-white rounded px-4 py-2">Update</button>
        <p>{message}</p>
      </form>
      <h2 className="font-bold">Predictions</h2>
      {predictions.length === 0 && <p>Abhi koi prediction nahi hai.</p>}
      {predictions.map((p) => (
        <p key={p.id}>{new Date(p.created_at).toLocaleDateString()}: {p.predicted_marks} / 100</p>
      ))}
    </main>
  );
}