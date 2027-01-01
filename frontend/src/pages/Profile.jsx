import { useEffect, useState } from "react";
import api from "../api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/auth/profile/")
      .then((response) => setProfile(response.data))
      .catch((err) => setMessage(err.message));
  }, []);

  async function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await api.patch("/auth/profile/", data);
      setProfile(response.data);
      setMessage("Saved");
    } catch (err) {
      setMessage(JSON.stringify(err.response?.data || err.message));
    }
  }

  if (!profile) return <p>{message || "Loading..."}</p>;

  return (
    <form onSubmit={save} className="space-y-3">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p>Username: {profile.username}</p>
      <p>Role: {profile.is_staff ? "Admin" : "Teacher"}</p>
      <input name="email" type="email" defaultValue={profile.email} placeholder="Email" className="border rounded p-2 w-full" />
      <button className="bg-blue-600 text-white rounded px-4 py-2">Save</button>
      <p>{message}</p>
    </form>
  );
}