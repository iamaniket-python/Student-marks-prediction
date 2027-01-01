import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/")
      .then((response) => setStudents(response.data))
      .catch((err) => setError(err.message));
  }, []);

  async function remove(student) {
    if (!window.confirm(`Delete ${student.name}? Uski predictions bhi delete hongi.`)) return;
    try {
      await api.delete(`/students/${student.id}/`);
      setStudents((list) => list.filter((s) => s.id !== student.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-bold">Students</h1>
      <p className="text-red-600">{error}</p>
      {students.length === 0 && <p>Koi student nahi hai.</p>}
      {students.map((s) => (
        <div key={s.id} className="flex justify-between border rounded p-3">
          <Link to={`/students/${s.id}`} className="text-blue-600">
            {s.name} | {s.roll_number} | {s.class_name}
          </Link>
          <button onClick={() => remove(s)} className="text-red-600">Delete</button>
        </div>
      ))}
    </main>
  );
}