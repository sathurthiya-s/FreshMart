import { useState, useEffect } from "react";
import API from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";

export default function Login() {

  const navigate = useNavigate();

  const {
    loginWithRedirect,
    isAuthenticated,
    user,
    isLoading,
    getAccessTokenSilently
  } = useAuth0();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  // ================= AUTH0 LOGIN =================
 useEffect(() => {
  const handleAuth0Login = async () => {
    if (isLoading) return;

    // ❌ only proceed if Auth0 login is completed
    if (!isAuthenticated || !user) return;

    // ❌ if backend token already exists, just go dashboard
    const existingToken = localStorage.getItem("token");
    if (existingToken) {
      navigate("/dashboard");
      return;
    }

    try {
      const auth0Token = await getAccessTokenSilently({
        authorizationParams: {
          audience: "https://freshmart-api",
        },
      });

      const res = await API.post("/auth/auth0-login", {
        token: auth0Token,
      });

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("auth0_user", JSON.stringify(user));

      // ✅ IMPORTANT: replace prevents back-navigation loop
      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Auth0 login failed", err);
    }
  };

  handleAuth0Login();
}, [isAuthenticated, user, isLoading]);

  // ================= NORMAL LOGIN =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", form);

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);

      navigate("/dashboard");

    } catch (error) {
      alert(error.response?.data?.detail || "Login Failed");
    }
  };

  return (
  <div className="relative min-h-screen flex items-center justify-center bg-[#050816] overflow-hidden px-4">

    {/* Glow Background */}
    <div className="absolute inset-0">
      <div className="absolute top-[-120px] left-[-120px] w-[400px] h-[400px] bg-cyan-500 opacity-20 blur-[140px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-120px] right-[-120px] w-[400px] h-[400px] bg-pink-500 opacity-20 blur-[140px] rounded-full animate-pulse"></div>
      <div className="absolute top-[40%] left-[40%] w-[300px] h-[300px] bg-violet-500 opacity-10 blur-[120px] rounded-full"></div>
    </div>

    {/* Card */}
    <div className="relative z-10 w-full max-w-md backdrop-blur-2xl bg-white/10 border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] rounded-[32px] p-10">

      {/* Logo */}
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center shadow-xl">
          <h1 className="text-3xl font-black text-white">F</h1>
        </div>
      </div>

      <h1 className="text-4xl font-black text-center text-white tracking-wide">
        FreshMart
      </h1>

      <p className="text-center text-gray-300 mt-3 mb-10 text-sm">
        Smart Grocery Store Management Platform
      </p>

      {/* Email */}
      <div className="mb-5">
        <input
          type="email"
          placeholder="Email Address"
          className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 p-4 rounded-2xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/40 transition"
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />
      </div>

      {/* Password */}
      <div className="mb-6">
        <input
          type="password"
          placeholder="Password"
          className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 p-4 rounded-2xl outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/40 transition"
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />
      </div>

      {/* Normal Login */}
      <button
        onClick={handleSubmit}
        className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-pink-500 text-white font-bold p-4 rounded-2xl shadow-2xl hover:scale-[1.03] transition duration-300"
      >
        Sign In
      </button>

      {/* Divider */}
      <div className="flex items-center my-6">
        <div className="flex-1 h-px bg-white/20"></div>
        <span className="px-3 text-gray-400 text-sm">OR</span>
        <div className="flex-1 h-px bg-white/20"></div>
      </div>

      {/* Auth0 Login */}
      <button
        type="button"
        onClick={() => loginWithRedirect()}
        className="w-full bg-white text-black font-bold p-4 rounded-2xl shadow-xl hover:bg-gray-100 transition"
      >
        Continue with Auth0
      </button>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-gray-300 text-sm">
          Don't have an account?
          <Link
            to="/register"
            className="text-cyan-400 font-semibold ml-2 hover:text-cyan-300 transition"
          >
            Create Account
          </Link>
        </p>
      </div>

    </div>
  </div>
);}