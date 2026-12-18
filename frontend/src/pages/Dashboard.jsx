import CustomerDashboard from "./CustomerDashboard";
import AdminDashboard from "./AdminDashboard";

export default function Dashboard() {

  const role = localStorage.getItem("role");

  if (role === "ADMIN") {
    return <AdminDashboard />;
  }

  return <CustomerDashboard />;
}