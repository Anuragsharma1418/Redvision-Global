import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginUser } from "../store/userSlice";
import axios from "axios";

const decodeToken = (token) => {
  try {
    const payload = token.split(".")[1];
    const decodedPayload = JSON.parse(atob(payload));
    return decodedPayload;
  } catch (err) {
    console.error("Failed to decode token:", err);
    return null;
  }
};

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Submitting login with:", formData);

    axios
      .post("http://localhost:3000/api/auth/login", {
        email: formData.email,
        password: formData.password,
      })
      .then((response) => {
        console.log("Login successful:", response.data);

        if (response.data.token) {
          const token = response.data.token;

          const decoded = decodeToken(token);

          const role = decoded?.role || response.data.user?.role || "user";

          if (formData.remember) {
            localStorage.setItem("token", token);
            localStorage.setItem("role", role);
          } else {
            sessionStorage.setItem("token", token);
            sessionStorage.setItem("role", role);
          }

          dispatch(loginUser({ email: formData.email, role }));

          if (role === "admin") navigate("/admin");
          else if (role === "user") navigate("/user");
          else navigate("/");
        } else {
          alert("Login failed: No token received");
        }
      })
      .catch((error) => {
        console.error("Login error:", error);
        if (error.response) {
          alert(
            error.response.status === 401
              ? "Invalid email or password"
              : "Server error"
          );
        } else if (error.request) {
          alert("Server not responding. Try later.");
        } else {
          alert("Something went wrong");
        }
      });
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="bg-white shadow-2xl backdrop-blur-md rounded-2xl p-8 w-full max-w-md border border-white/20">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
          Login
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900"
            required
          />
          <div className="flex justify-between items-center text-sm text-gray-900">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
                className="accent-indigo-500"
              />{" "}
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="hover:underline text-indigo-500"
            >
              Forgot Password?
            </Link>
          </div>
          <button
            type="submit"
            className="cursor-pointer bg-indigo-500 text-white p-3 rounded-lg hover:bg-indigo-600 transition font-semibold"
          >
            Login
          </button>
        </form>
        <p className="mt-6 text-center text-gray-900">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-indigo-500 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
