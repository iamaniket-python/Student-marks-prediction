import { Link } from "react-router-dom";

const FEATURES = [
  ["🎯", "Marks prediction", "Study habits se final marks ka estimate"],
  ["👥", "Student records", "Students add, search aur manage karo"],
  ["📊", "Analytics", "Performance charts aur model metrics"],
];

export default function Base() {
  const loggedIn = Boolean(sessionStorage.getItem("token"));

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-teal-700 text-white">
      <nav className="mx-auto flex w-full max-w-5xl items-center gap-3 p-4">
        <span className="mr-auto text-lg font-bold">🎓 MarksPredictor</span>
        {loggedIn ? (
          <Link to="/dashboard" className="rounded-lg bg-white px-4 py-2 font-semibold text-teal-700">Dashboard</Link>
        ) : (
          <>
            <Link to="/login" className="rounded-lg px-4 py-2 hover:bg-white/10">Login</Link>
            <Link to="/register" className="rounded-lg bg-white px-4 py-2 font-semibold text-teal-700">Register</Link>
          </>
        )}
      </nav>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center p-4 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Student Marks Prediction System</h1>
        <p className="mt-4 max-w-2xl text-teal-100">
          Machine learning se student ke marks ka estimate lagao aur jinhe support chahiye unhe pehchano.
        </p>
        <Link to={loggedIn ? "/dashboard" : "/register"} className="mt-8 rounded-lg bg-teal-500 px-8 py-3 font-semibold hover:bg-teal-400">
          Get started →
        </Link>
        <div className="mt-12 grid w-full gap-4 sm:grid-cols-3">
          {FEATURES.map(([icon, title, text]) => (
            <div key={title} className="rounded-xl bg-white/10 p-5">
              <p className="text-3xl">{icon}</p>
              <h2 className="mt-2 font-bold">{title}</h2>
              <p className="text-sm text-teal-100">{text}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="p-4 text-center text-sm text-slate-300">
        Made by Aniket Shrivastava · Predictions sirf estimates hain (synthetic data)
      </footer>
    </div>
  );
}