import { Link, Navigate, Outlet, useNavigate } from "react-router-dom";

const LINKS = [
  ["/", "Dashboard"],
  ["/students", "Students"],
  ["/students/new", "Add Student"],
  ["/predict", "Predict"],
  ["/history", "History"],
  ["/analytics", "Analytics"],
  ["/profile", "Profile"],
];

export default function Layout() {
  const navigate = useNavigate();
  if (!sessionStorage.getItem("token")) return <Navigate to="/login" replace />;

  function logout() {
    sessionStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <nav className="flex flex-wrap gap-4 border-b pb-3 mb-4">
        {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        <button onClick={logout} className="ml-auto text-red-600">Logout</button>
      </nav>
      <Outlet />
    </div>
  );
}