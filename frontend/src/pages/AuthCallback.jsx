import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

export default function AuthCallback() {
  const { getAccessTokenSilently, user, isAuthenticated, isLoading } =
    useAuth0();
  const navigate = useNavigate();

  const [error, setError] = useState(null);

  useEffect(() => {
    const handleAuth = async () => {
      try {
        // 🔴 wait until Auth0 finishes loading
        if (isLoading) return;

        // 🔴 must be authenticated
        if (!isAuthenticated || !user) return;

        // 🔴 get Auth0 access token
        const auth0Token = await getAccessTokenSilently({
          authorizationParams: {
            audience: "https://freshmart-api",
            scope: "openid profile email",
          },
        });

        if (!auth0Token) {
          throw new Error("Auth0 token not received");
        }

        // 🔴 send to backend
        const res = await API.post("/auth/auth0-login", {
          token: auth0Token,
        });

        // 🔵 store backend JWT
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("auth0_user", JSON.stringify(user));

        // 🔵 redirect safely
        navigate("/dashboard", { replace: true });
      } catch (err) {
        console.error("Auth Callback Error:", err);
        setError(err?.response?.data?.detail || err.message);
      }
    };

    handleAuth();
  }, [isAuthenticated, user, isLoading]);

  return (
    <div className="flex items-center justify-center min-h-screen text-white bg-black">
      {error ? (
        <div className="text-red-500">
          Login failed: {error}
        </div>
      ) : (
        <div>Logging in, please wait...</div>
      )}
    </div>
  );
}