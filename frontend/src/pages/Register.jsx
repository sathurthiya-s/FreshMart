import { useState } from "react";
import API from "../api/api";

import {
  useNavigate,
  Link
} from "react-router-dom";

export default function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "CUSTOMER"
  });

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      await API.post(
        "/auth/register",
        form
      );

      alert("Registration Successful");

      navigate("/");

    } catch (error) {

      alert(
        error.response?.data?.detail ||
        "Registration Failed"
      );
    }
  };

  return (

    <div className="relative min-h-screen overflow-hidden bg-[#050816] flex items-center justify-center px-4">

      {/* Background */}

      <div className="absolute inset-0">

        <div className="absolute top-[-100px] right-[-100px] w-[380px] h-[380px] bg-pink-500 opacity-20 blur-[140px] rounded-full animate-pulse"></div>

        <div className="absolute bottom-[-100px] left-[-100px] w-[380px] h-[380px] bg-cyan-500 opacity-20 blur-[140px] rounded-full animate-pulse"></div>

      </div>


      {/* Glass Card */}

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg backdrop-blur-2xl bg-white/10 border border-white/20 rounded-[32px] p-10 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]"
      >

        {/* Logo */}

        <div className="flex justify-center mb-6">

          <div className="w-20 h-20 rounded-3xl bg-gradient-to-r from-pink-500 to-cyan-500 flex items-center justify-center shadow-xl">

            <h1 className="text-3xl font-black text-white">
              F
            </h1>

          </div>
        </div>


        {/* Heading */}

        <h1 className="text-4xl font-black text-center text-white">
          Create Account
        </h1>

        <p className="text-center text-gray-300 mt-3 mb-10 text-sm">
          Start managing your grocery platform smarter
        </p>


        {/* Username */}

        <div className="mb-5">

          <label className="text-gray-200 text-sm font-medium">
            Username
          </label>

          <input
            type="text"
            placeholder="Enter username"
            className="mt-2 w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 p-4 rounded-2xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/40 transition"
            onChange={(e) =>
              setForm({
                ...form,
                username: e.target.value
              })
            }
          />
        </div>


        {/* Email */}

        <div className="mb-5">

          <label className="text-gray-200 text-sm font-medium">
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter email"
            className="mt-2 w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 p-4 rounded-2xl outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/40 transition"
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
          />
        </div>


        {/* Password */}

        <div className="mb-5">

          <label className="text-gray-200 text-sm font-medium">
            Password
          </label>

          <input
            type="password"
            placeholder="Enter password"
            className="mt-2 w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 p-4 rounded-2xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/40 transition"
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value
              })
            }
          />
        </div>


        {/* Role */}

        <div className="mb-8">

          <label className="text-gray-200 text-sm font-medium">
            Select Role
          </label>

          <select
            className="mt-2 w-full bg-white/10 border border-white/20 text-white p-4 rounded-2xl outline-none"
            onChange={(e) =>
              setForm({
                ...form,
                role: e.target.value
              })
            }
          >
            <option className="text-black" value="CUSTOMER">
              CUSTOMER
            </option>

            <option className="text-black" value="ADMIN">
              ADMIN
            </option>

          </select>
        </div>


        {/* Button */}

        <button className="w-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-500 text-white font-bold p-4 rounded-2xl shadow-2xl hover:scale-[1.03] transition duration-300">
          Create Account
        </button>


        {/* Bottom */}

        <div className="mt-8 text-center">

          <p className="text-gray-300 text-sm">
            Already have an account?

            <Link
              to="/"
              className="text-pink-400 font-semibold ml-2 hover:text-pink-300 transition"
            >
              Login
            </Link>
          </p>
        </div>

      </form>
    </div>
  );
}