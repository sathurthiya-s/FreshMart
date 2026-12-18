import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {

  const token = localStorage.getItem("token");
  const auth0User = localStorage.getItem("auth0_user");

  // allow if either normal login OR Auth0 login exists
  if (!token && !auth0User) {
    return <Navigate to="/" />;
  }

  return children;
}