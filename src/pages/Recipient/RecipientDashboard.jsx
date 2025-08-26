import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaTachometerAlt,
  FaTint,
  FaMoon,
  FaSun,
  FaSignOutAlt,
  FaHistory,
} from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export default function RecipientDashboard() {
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const toggleDark = () => setDarkMode(!darkMode);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/blood-request-recipient/analytics", {
          headers: { Authorization: token },
        });
        setAnalytics(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch analytics", error);
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <div className="text-center mt-10 ml-64">Loading analytics...</div>;
  if (!analytics) return <div className="text-center mt-10 ml-64">No analytics available.</div>;

  const summary = [
    { label: "Requests Made", count: analytics.totalRequests, color: "bg-blue-100", border: "border-blue-500" },
    { label: "Pending Requests", count: analytics.totalPendingRequests, color: "bg-green-100", border: "border-green-500" },
    { label: "Approved Requests", count: analytics.totalApprovedRequests, color: "bg-red-100", border: "border-red-500" },
    { label: "Rejected Requests", count: analytics.totalRejectedRequests, color: "bg-purple-100", border: "border-purple-500" },
  ];

  const formatDate = (dateValue)=>{
    const date = new Date(dateValue);
    const formattedDate = `${date.getUTCFullYear()}-${
    (date.getUTCMonth() + 1).toString().padStart(2, '0')
    }-${date.getUTCDate().toString().padStart(2, '0')}`;
    return formattedDate;
  }

  const formattedDateDesired = (dateGiven)=>{
    const date = new Date(dateGiven);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    return formattedDate;
  }

  const trendsData = analytics.requestStats.map((item) => ({
    date: formattedDateDesired(formatDate(item.requestedAt)),
    requests: item.units
  }));
  
   const bloodTypeData = analytics.mostRequestedBloodTypes.map((item)=>({
      type: item._id,
      count: item.units,
   }));
   
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gradient-to-br from-rose-100 to-white"} min-h-screen flex`}>
      
      {/* Sidebar */}
      <div className={`${darkMode ? "bg-gray-800" : "bg-white"} w-64 p-5 shadow-md`}>
        <h2 className="text-2xl font-bold text-rose-500 mb-6">Recipient Panel</h2>
        <ul className="space-y-4 text-sm font-medium">
          <Link to="/recipient/dashboard" className="flex items-center gap-2 text-rose-600"><FaTachometerAlt /> Dashboard</Link>
          <Link to="/recipient/request-blood" className="flex items-center gap-2 hover:text-rose-600 cursor-pointer"><FaTint /> Request Blood</Link>
          <Link to="/recipient/request-history" className="flex items-center gap-2 hover:text-rose-600 cursor-pointer"><FaHistory /> Request History</Link>
          <li className="flex items-center gap-2 hover:text-rose-600 cursor-pointer" onClick={toggleDark}>
            {darkMode ? <FaSun /> : <FaMoon />} {darkMode ? "Light Mode" : "Dark Mode"}
          </li>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 cursor-pointer"><FaSignOutAlt /> Logout</button>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h2 className="text-2xl font-bold mb-4">Welcome, Recipient!</h2>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          {summary.map((s, i) => (
            <div key={i} className={`p-4 rounded-xl shadow ${s.color} border-l-4 ${s.border}`}>
              <h3 className="font-semibold">{s.label}</h3>
              <p className="text-2xl font-bold">{s.count}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Line Chart */}
          <div className={`${darkMode ? "bg-gray-800" : "bg-white"} p-6 rounded-xl shadow`}>
            <h3 className="text-xl font-semibold mb-4">Blood Request Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke={darkMode ? "#fff" : "#000"} />
                <YAxis stroke={darkMode ? "#fff" : "#000"} />
                <Tooltip />
                <Line type="monotone" dataKey="requests" stroke="#e11d48" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className={`${darkMode ? "bg-gray-800" : "bg-white"} p-6 rounded-xl shadow`}>
            <h3 className="text-xl font-semibold mb-4">Most Requested Blood Types</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bloodTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" stroke={darkMode ? "#fff" : "#000"} />
                <YAxis stroke={darkMode ? "#fff" : "#000"} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
