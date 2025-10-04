import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { updateUserEmail } from "../store/userSlice";
import axios from "axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) return setError("Email is required");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return setError("Please enter a valid email");

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/forget",
        { email }
      );

      if (response.data.status === true || response.data.status === "true") {

        dispatch(updateUserEmail(email));

        navigate("/verify-otp", { state: { email } });
      } else {
        setError(response.data.message || "Something went wrong");
      }
    } catch (err) {
      if (err.response) setError(err.response.data.message || "Server error");
      else setError("Server not responding. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50">
      <div className="bg-white shadow-2xl backdrop-blur-md rounded-2xl p-8 w-full max-w-md border border-white/20">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
          Forgot Password
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className={`cursor-pointer bg-indigo-500 text-white p-3 rounded-lg hover:bg-indigo-600 transition font-semibold ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
