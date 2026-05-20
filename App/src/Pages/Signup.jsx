// src/pages/Signup.jsx

import React, { useState } from "react";
import { SignupUser } from "../api/User";
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  // Initial form state
  const initialState = {
    name: "",
    email: "",
    password: "",
    role: "user",
  };

  const [formData, setFormData] = useState(initialState);
  const [message, setMessage] = useState("");

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      // API call
      await SignupUser(formData);

      // Success message
      alert("Signup Successful");

      // Navigate to login page
      navigate("/login");

    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || "Something went wrong";

      setMessage(errorMsg);
      console.error("Signup Error:", error);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-gray-100">

      {/* LEFT CONTENT SECTION */}
      <div className="hidden lg:flex flex-col justify-center bg-gradient-to-br from-blue-600 to-purple-700 text-white p-16">

        <h1 className="text-5xl font-bold leading-tight mb-6">
          Welcome To ShopEase
        </h1>

        <p className="text-lg text-gray-200 mb-8">
          Discover amazing products, unbeatable deals, and a seamless
          shopping experience. Join thousands of happy customers today.
        </p>

        <div className="space-y-5">

          <div className="flex items-center gap-4">
            <div className="bg-white text-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-2xl">
              🛍️
            </div>

            <div>
              <h3 className="font-semibold text-xl">
                Premium Products
              </h3>

              <p className="text-gray-200">
                Explore top-quality products from trusted brands.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white text-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-2xl">
              🚚
            </div>

            <div>
              <h3 className="font-semibold text-xl">
                Fast Delivery
              </h3>

              <p className="text-gray-200">
                Get your products delivered quickly to your doorstep.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-white text-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-2xl">
              💳
            </div>

            <div>
              <h3 className="font-semibold text-xl">
                Secure Payments
              </h3>

              <p className="text-gray-200">
                Safe and secure payment methods for worry-free shopping.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* RIGHT SIGNUP SECTION */}
      <div className="flex items-center justify-center p-6">

        <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md">

          <h2 className="text-3xl font-bold text-center mb-2 text-blue-600">
            Create Account
          </h2>

          <p className="text-center text-gray-500 mb-6">
            Join our ecommerce platform today
          </p>

          {/* Error / Success Message */}
          {message && (
            <p className="text-center mb-4 text-sm text-red-600">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            {/* Email */}
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            {/* Password */}
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Create Account
            </button>

          </form>

          <p className="text-center text-gray-500 mt-6">
            Already have an account?
            <span
              className="text-blue-600 font-semibold cursor-pointer ml-1"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Signup;