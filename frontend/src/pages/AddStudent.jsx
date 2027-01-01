import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const FIELDS = [["name", "Name"], ["roll_number", "Roll number"], ["class_name", "Class"]];

export default function AddStudent() {
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/students/", Object.fromEntries(new FormData(event.currentTarget)));
      navigate("/students");
    } catch (err) {
      setError(JSON.stringify(err.response?.data || err.message));
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h1 className="text-2xl font-bold">Add Student</h1>
      {FIELDS.map(([name, label]) => (
        <input key={name} name={name} placeholder={label} required className="border rounded p-2 w-full" />
      ))}
      <button className="bg-blue-600 text-white rounded px-4 py-2">Save</button>
      <p className="text-red-600">{error}</p>
    </form>
  );
}