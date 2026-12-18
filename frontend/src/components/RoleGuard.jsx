export default function RoleGuard({ role, children }) {
  const userRole = localStorage.getItem("role");

  if (userRole !== role) return null;

  return children;
}