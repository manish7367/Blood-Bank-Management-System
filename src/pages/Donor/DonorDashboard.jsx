// DonorDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { HandHeart, CalendarCheck, Clock, HeartPulse, Home, LogOut, Moon, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Sidebar = ({ onToggleTheme, darkMode }) => {
  const navigate = useNavigate();

  const navItems = [
    { label: "Dashboard", icon: <Home />, path: "/donor/dashboard" },
    { label: "My Appointments", icon: <CalendarCheck />, path: "/donor/appointments" },
    { label: "My Donations", icon: <HandHeart />, path: "/donor/donations" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-900 shadow-lg p-6 space-y-6 fixed left-0 top-0 text-gray-700 dark:text-gray-200">
      <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-6">Donor Panel</h2>
      {navItems.map((item, index) => (
        <Link to={item.path} key={index} className="flex items-center gap-3 hover:text-red-600 dark:hover:text-red-400">
          {item.icon}
          <span>{item.label}</span>
        </Link>
      ))}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
      >
        <LogOut size={18} /> Logout
      </button>
      <button
        onClick={onToggleTheme}
        className="flex items-center gap-2 text-sm hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />} {darkMode ? "Light Mode" : "Dark Mode"}
      </button>
    </div>
  );
};

const DonorDashboard = () => {
  const [donorStats, setDonorStats] = useState(null);
  const [appointment, setAppointment] = useState({ date: "", timeSlot: "", lastDonationDate: "" });
  const [darkMode, setDarkMode] = useState(false);
  const [message, setMessage] = useState("");
  const toggleTheme = () => setDarkMode(!darkMode);

  useEffect(() => {
    const fetchDonorStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/donor/dashboard", {
          headers: { Authorization: token },
        });
        setDonorStats(res.data);
      } catch (error) {
        console.error("Failed to fetch donor dashboard data", error);
      }
    };

    fetchDonorStats();
  }, [appointment]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage('');
      }, 1600); // 2000ms = 2 seconds
  
      return () => clearTimeout(timer); // Cleanup on unmount or message change
    }
  }, [message]);

  const handleAppointmentBooking = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/donor/book-appointment",
         appointment,
         { headers: { Authorization: token } 
      });
      setMessage("Appointment booked successfully!");
      setAppointment({ date: "", timeSlot: "", lastDonationDate: "" });
    } catch (error) {
      console.error("Failed to book appointment", error);
      setMessage("Failed to book appointment. Try again.");
      const msg =error.response?.data?.message || "Failed to book appointment. Try again.";
      setMessage(msg);
    }
  };

  if (!donorStats) return <div className="text-center mt-10 ml-64">Loading donor dashboard...</div>;

  // const date = new Date(donorStats.lastDonation);
  const databaseDate = new Date(donorStats.lastDonation)
  const date = new Date(databaseDate.getTime() + (24 * 60 * 60 * 1000));
  let formattedDate = `${date.getUTCDate().toString().padStart(2, '0')}/${
  (date.getUTCMonth() + 1).toString().padStart(2, '0')
  }/${date.getUTCFullYear()}`;
  if(formattedDate==="NaN/NaN/NaN"){
    formattedDate="";
  }

  // console.log(formattedDate);

  const statCards = [
    { label: "Total Donations", value: donorStats.totalDonations, icon: <HandHeart className="text-rose-500" /> },
    { label: "Upcoming Appointments", value: donorStats.upcomingAppointments, icon: <CalendarCheck className="text-blue-500" /> },
    { label: "Pending Approvals", value: donorStats.pendingApprovals, icon: <Clock className="text-yellow-500" /> },
    { label: "Last Donation Date", value: formattedDate || "N/A", icon: <HeartPulse className="text-purple-500" /> },
  ];

  return (
    <div className={`flex ${darkMode ? "dark" : ""}`}>
      <Sidebar onToggleTheme={toggleTheme} darkMode={darkMode} />
      <div className="ml-64 w-full p-6 space-y-6 bg-gray-100 dark:bg-gray-800 min-h-screen text-gray-900 dark:text-gray-100 bg-gradient-to-br from-red-100">
        <h1 className="text-2xl font-bold mb-4">Welcome to Your Donor Dashboard</h1>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((item, index) => (
            <Card key={index} className="shadow-xl rounded-2xl hover:shadow-2xl transition duration-300 dark:bg-gray-700">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-gray-100 dark:bg-gray-600 rounded-full p-3">{item.icon}</div>
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">{item.label}</p>
                  <p className="text-2xl font-semibold">{item.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="max-w-xl mx-auto mt-8 shadow-lg dark:bg-gray-700">
  <CardContent className="space-y-4">
    <h2 className="text-xl font-semibold mb-2">Book a Donation Appointment</h2>
    <form onSubmit={handleAppointmentBooking} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Preffered Date of Donation</label>
        <input
          type="date"
          value={appointment.date}
          onChange={(e) => setAppointment({ ...appointment, date: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Preferred Time Slot</label>
        <select
          value={appointment.timeSlot}
          onChange={(e) => setAppointment({ ...appointment, timeSlot: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
          required
        >
          <option value="">Select a time slot</option>
          <option value="09:00–11:00 AM">09:00-11:00 AM</option>
          <option value="11:00–01:00 PM">11:00-01:00 PM</option>
          <option value="02:00–04:00 PM">02:00-04:00 PM</option>
          <option value="04:00–06:00 PM">04:00-06:00 PM</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Last Donation Date</label>
        <input
          type="date"
          value={appointment.lastDonationDate}
          onChange={(e) => setAppointment({ ...appointment, lastDonationDate: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-red-600 text-white p-2 rounded-md hover:bg-red-700 transition"
      >
        Book Appointment
      </button>
      {message && <p className="text-sm text-center mt-2">{message}</p>}
    </form>
  </CardContent>
</Card>

      </div>
    </div>
  );
};

export default DonorDashboard;
