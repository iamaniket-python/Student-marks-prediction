import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import AddStudent from "./pages/AddStudent";
import Analytics from "./pages/Analytics";
import Base from "./pages/Base";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Login from "./pages/Login";
import Predict from "./pages/Predict";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import StudentDetails from "./pages/StudentDetails";
import StudentList from "./pages/StudentList";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Base />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/students/new" element={<AddStudent />} />
        <Route path="/students/:id" element={<StudentDetails />} />
        <Route path="/predict" element={<Predict />} />
        <Route path="/history" element={<History />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}