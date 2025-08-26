import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Player } from "@lottiefiles/react-lottie-player";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';


const ROLES = {
  admin: {
    label: "Admin",
    fields: [
      { name: "fullName", placeholder: "Full Name", type: "text" }
    ],
  },
  hospital: {
    label: "Hospital",
    fields: [
      { name: "hospitalName", placeholder: "Hospital Name", type: "text" },
      { name: "registrationNumber", placeholder: "Registration Number", type: "text" },
      { name: "hospitalType", placeholder: "Type", type: "select", options: ["Government", "Private", "NGO"] },
      { name: "address", placeholder: "Address", type: "text" },
      { name: "phoneNumber", placeholder: "Phone Number", type: "text" },
    ],
  },
  donor: {
    label: "Donor",
    fields: [
      { name: "fullName", placeholder: "Full Name", type: "text" },
      { name: "dob", type: "date" },
      { name: "gender", placeholder: "Gender", type: "select", options: ["Male", "Female", "Other"] },
      { name: "bloodGroup", placeholder: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      { name: "phoneNumber", placeholder: "Mobile Number", type: "text" },
      { name: "address", placeholder: "Address", type: "text" },
      { name: "hasDonatedBefore", placeholder: "Have you donated before?", type: "select", options: ["Yes", "No"] },
      { name: "medicalCondition", placeholder: "Any medical condition?", type: "select", options: ["Yes", "No"] },
      { name: "conditionDetails", placeholder: "If yes, please mention", type: "text", dependsOn: "medicalCondition", showIf: "Yes" },
    ],
  },
  recipient: {
    label: "Recipient",
    fields: [
      { name: "fullName", placeholder: "Full Name", type: "text" },
      { name: "dob" , type: "date"},
      { name: "gender", placeholder: "Gender", type: "select", options: ["Male", "Female", "Other"] },
      { name: "bloodGroup", placeholder: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      { name: "phoneNumber", placeholder: "Mobile Number", type: "text" },
      { name: "address", placeholder: "Address", type: "text" },
    ],
  },
};

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "donor",
  });
  const [startDate, setStartDate] = useState(null);  

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = isLogin
      ? "http://localhost:5000/api/auth/login"
      : "http://localhost:5000/api/auth/register";

    try {

      const payload = { ...formData };

      if (!isLogin) {
        ROLES[formData.role].fields.forEach((field) => {
          if (!field.dependsOn || formData[field.dependsOn] === field.showIf) {
            payload[field.name] = formData[field.name];
          }
        });
      }


      const res = await axios.post(url, payload);

      axios.defaults.headers.common["Authorization"] = res.data.token;
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);

      toast.success(`${isLogin ? "Login" : "Registration"} successful!`);

      switch (res.data.user.role) {
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "hospital":
          navigate("/hospital/dashboard");
          break;
        case "donor":
          navigate("/donor/dashboard");
          break;
        case "recipient":
          navigate("/recipient/dashboard");
          break;
        default:
          break;
      }
    } catch (err) {
      console.error("Auth failed:", err.response?.data || err.message);
      toast.error("Authentication failed");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-red-100 to-white">
      <Toaster position="top-right" />

      <div className="fixed top-0 left-0 w-full h-full z-0 opacity-20 pointer-events-none">
        <Player
          autoplay
          loop
          src="/background.json"
          style={{ height: "100%", width: "100%" }}
        />
      </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="z-10 bg-white p-8 pt-16 rounded-lg shadow-2xl w-full max-w-md relative"
        >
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
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username || ""}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password || ""}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />

          {!isLogin && (
            <>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded"
                required
              >
                {Object.keys(ROLES).map((role) => (
                  <option key={role} value={role}>
                    {ROLES[role].label}
                  </option>
                ))}
              </select>

              {ROLES[formData.role]?.fields.map((field) => {
  if (
    field.dependsOn &&
    formData[field.dependsOn] !== field.showIf
  )
    return null;

  if (field.type === "select") {
    return (
      <select
        key={field.name}
        name={field.name}
        value={formData[field.name] || ""}
        onChange={handleChange}
        className="w-full p-2 border border-gray-300 rounded"
        required
      >
        <option value="" disabled>{field.placeholder}</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if(field.type==="date"){
    return( 
    <DatePicker
      key={field.name}
      selected={startDate}
      onChange={(date) => setStartDate(date)}
      placeholderText="Date of Birth"
      dateFormat="dd/MM/YYYY"
      showMonthDropdown
      showYearDropdown
      dropdownMode="select"
      className="w-full p-2 border border-gray-300 rounded"
    />)
  }

  return (
    <input
      key={field.name}
      type={field.type}
      name={field.name}
      placeholder={field.placeholder}
      value={formData[field.name] || ""}
      onChange={handleChange}
      className="w-full p-2 border border-gray-300 rounded"
      required
    />
  );
})}

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email || ""}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded"
                required
              />
            </>
          )}

          <button
            type="submit"
            className="w-full p-2 mt-4 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
          >
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            className="text-blue-500 cursor-pointer"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
