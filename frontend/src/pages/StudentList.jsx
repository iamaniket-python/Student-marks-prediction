import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function StudentList() {
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/")
      .then((response) => setStudents(response.data))
      .catch((err) => setError(err.message));
  }, []);

  async function remove(student) {
    if (!window.confirm(`Delete ${student.name}? Uski predictions bhi delete hongi.`)) return;
    setError("");
    try {
      await api.delete(`/students/${student.id}/`);
      setStudents((list) => list.filter((s) => s.id !== student.id));
    } catch (err) {
      setError(err.message);
    }
  }

  const query = search.trim().toLowerCase();
  const visible = (students || []).filter((s) =>
    `${s.name} ${s.roll_number} ${s.class_name}`.toLowerCase().includes(query)
  );

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-slate-800 to-teal-700 p-6 text-white shadow">
        <div>
          <h1 className="text-2xl font-bold">👥 Students</h1>
          <p className="text-sm text-teal-100">
            {students ? `Total: ${students.length}` : "Student records"}
          </p>
        </div>
        <Link to="/students/new" className="rounded-lg bg-white px-4 py-2 font-semibold text-teal-700 hover:bg-teal-50">
          + Add Student
        </Link>
      </header>

      {error && <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
      {!students && !error && <p className="animate-pulse text-slate-500">Loading...</p>}

      {students && (
        <>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Naam, roll number ya class se search karo"
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
          />

          {visible.length === 0 && (
            <p className="rounded-xl bg-white p-10 text-center text-slate-500 shadow">
              {students.length === 0 ? "Koi student nahi hai." : "Search se koi student nahi mila."}
            </p>
          )}

          <div className="space-y-3">
            {visible.map((s) => (
              <div key={s.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow transition hover:shadow-md">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold uppercase text-teal-800">
                  {s.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{s.name}</p>
                  <p className="text-sm text-slate-500">Roll {s.roll_number} · Class {s.class_name}</p>
                </div>
                <Link to={`/students/${s.id}`} className="rounded-lg bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-700 hover:bg-teal-100">
                  View
                </Link>
                <button onClick={() => remove(s)} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">
                  Delete
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}