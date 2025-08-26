import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Player } from "@lottiefiles/react-lottie-player";
import toast, { Toaster } from "react-hot-toast";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "donor",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.email && formData.password) {
      toast.success(`${isLogin ? "Login" : "Registration"} successful!`);
    } else {
      toast.error("Please fill all required fields.");
    }
    const url = isLogin ? "http://localhost:5000/api/auth/login" : "http://localhost:5000/api/auth/register";
    try {
      const res = await axios.post(url, formData);
      console.log(res.data);

      axios.defaults.headers.common['Authorization'] = res.data.token;

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      // Navigate based on role
      switch (res.data.user.role) {
        case "admin": navigate("/admin/dashboard"); break;
        case "hospital": navigate("/hospital/dashboard"); break;
        case "donor": navigate("/donor/dashboard"); break;
        case "recipient": navigate("/recipient/dashboard"); break;
        default: break;
      }
    } catch (err) {
      console.error("Auth failed:", err.response?.data || err.message);
      alert("Authentication failed");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-red-100 to-white">
    <Toaster position="top-right" />
    
    {/* Lottie Background */}
    <div className="fixed top-0 left-0 w-full h-full z-0 opacity-20 pointer-events-none">
      <Player
        autoplay
        loop
        src="/background.json" // adjust based on your file path
        style={{ height: "100%", width: "100%" }}
      />
    </div>

    {/* Form Container */}
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="z-10 bg-white p-8 pt-16 rounded-lg shadow-2xl w-full max-w-md relative"
    >
      {/* Sliding in image */}
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="absolute -top-20 left-1/2 transform -translate-x-1/2"
      >
        <img
          src="/login.png"
          alt="Login visual"
          className="h-28 md:h-32 object-contain drop-shadow-lg"
        />
      </motion.div>

      <h2 className="text-2xl font-bold mb-4 text-center mt-10">
        {isLogin ? "Login" : "Register"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        {!isLogin && (
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        )}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 rounded"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 rounded"
          required
        />
        {!isLogin && (
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          >
            <option value="admin">Admin</option>
            <option value="hospital">Hospital</option>
            <option value="donor">Donor</option>
            <option value="recipient">Recipient</option>
          </select>
        )}
        <button
          type="submit"
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
        >
          {isLogin ? "Login" : "Register"}
        </button>
      </form>

      <p className="text-sm text-center mt-4">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-blue-600 hover:underline"
        >
          {isLogin ? "Register" : "Login"}
        </button>
      </p>
    </motion.div>
  </div>
  );
};

export default AuthPage;
