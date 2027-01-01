import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";

const LINKS = [
  ["/dashboard", "Dashboard"],
  ["/students", "Students"],
  ["/students/new", "Add Student"],
  ["/predict", "Predict"],
  ["/history", "History"],
  ["/analytics", "Analytics"],
  ["/profile", "Profile"],
];

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-teal-500 text-white" : "text-slate-300 hover:bg-slate-700 hover:text-white"
  }`;

export default function Layout() {
  const navigate = useNavigate();
  if (!sessionStorage.getItem("token")) return <Navigate to="/login" replace />;

  function logout() {
    sessionStorage.removeItem("token");
    navigate("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
      <header className="bg-slate-900 shadow-lg">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-4 text-lg font-bold text-white">🎓 MarksPredictor</Link>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkClass}>{label}</NavLink>
          ))}
          <button onClick={logout} className="ml-auto rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-red-300 hover:bg-red-600 hover:text-white">
            Logout
          </button>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
        <Outlet />
      </main>
      <footer className="bg-teal-700 py-2 text-center text-xs text-white">
        Made by Aniket Shrivastava
      </footer>
    </div>
  );
}