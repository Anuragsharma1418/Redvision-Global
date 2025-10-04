import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";

const VerifyOtp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    otp: "",
    email: location.state?.email || "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.otp) return setError("OTP is required");

    setLoading(true);
    try {
      //   console.log("Submitting login with:", formData);
      await axios.post("http://localhost:3000/api/auth/verifyotp", formData);
      //   console.log("OTP Verified:", response.data);
      navigate("/reset-password", { state: { email: formData.email } });
    } catch (err) {
      //   console.error(err);
      setError(err.response?.data?.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="bg-white shadow-2xl backdrop-blur-md rounded-2xl p-8 w-full max-w-md border border-white/20">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
          Verify OTP
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="text-gray-600 text-sm mb-2">
            Enter the OTP sent to <strong>{formData.email}</strong>
          </p>
          <input
            type="text"
            name="otp"
            placeholder="Enter OTP"
            value={formData.otp}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-900"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className={`bg-indigo-500 text-white p-3 rounded-lg hover:bg-indigo-600 transition font-semibold ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
        <p className="mt-6 text-center text-gray-900">
          <Link to="/login" className="text-indigo-500 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default VerifyOtp;
