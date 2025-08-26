import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FaTint, FaHospital, FaHistory, FaChartLine, FaMoon, FaSun, FaSignOutAlt, FaPlusCircle, FaTachometerAlt } from "react-icons/fa";

export default function HospitalDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  const toggleDark = () => setDarkMode(!darkMode);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/hospital/dashboard", {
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

  const statusStats = [
    { label: "Pending Requests", count: analytics.pendingRequests || 0, color: "bg-yellow-100", border: "border-yellow-500" },
    { label: "Approved Requests", count: analytics.approvedRequests || 0, color: "bg-green-100", border: "border-green-500" },
    { label: "Rejected Requests", count: analytics.rejectedRequests || 0, color: "bg-red-100", border: "border-red-500" },
  ];

  const bloodTypeStats = [
    { type: analytics.mostRequestedBloodTypes[0]?._id || " ", count: analytics.mostRequestedBloodTypes[0]?.units || 0 },
    { type: analytics.mostRequestedBloodTypes[1]?._id || " ", count: analytics.mostRequestedBloodTypes[1]?.units || 0 },
    { type: analytics.mostRequestedBloodTypes[2]?._id || " ", count: analytics.mostRequestedBloodTypes[2]?.units || 0 },
    { type: analytics.mostRequestedBloodTypes[3]?._id || " ", count: analytics.mostRequestedBloodTypes[3]?.units || 0 },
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

  const fulfillmentData = analytics.approvedRequestStats.map((item) => ({
    quantity: item.units,
    label: `${formattedDateDesired(formatDate(item.requiredDate))} : ${item.bloodGroup}`
  }));

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gradient-to-br from-rose-100 to-white"} min-h-screen flex`}>
      
      {/* Sidebar */}
      <div className={`w-64 p-5 shadow-md ${darkMode ? "bg-gray-800" : "bg-white"}`}>
        <h2 className="text-2xl font-bold text-rose-500 mb-6">Hospital Panel</h2>
        <ul className="space-y-4 text-sm font-medium">
          <Link to="/hospital/dashboard" className="flex items-center gap-2 text-rose-600"><FaTachometerAlt /> Dashboard</Link>
          <Link to="/hospital/create-request" className="flex items-center gap-2 hover:text-rose-600"><FaPlusCircle /> Create Request</Link>
          <Link to="/hospital/request-history" className="flex items-center gap-2 hover:text-rose-600"><FaHistory /> Request History</Link>
          <Link to="/hospital/inventory" className="flex items-center gap-2 hover:text-rose-600"><FaTint /> Inventory View</Link>
          <li className="flex items-center gap-2 hover:text-rose-600 cursor-pointer" onClick={toggleDark}>{darkMode ? <FaSun /> : <FaMoon />}{darkMode ? "Light Mode" : "Dark Mode"}</li>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 cursor-pointer"><FaSignOutAlt /> Logout</button>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h2 className="text-2xl font-bold mb-4">Hospital Dashboard</h2>

        {/* Request Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statusStats.map((stat, index) => (
            <div key={index} className={`p-4 rounded-xl shadow ${stat.color} border-l-4 ${stat.border}`}>
              <h3 className="font-semibold">{stat.label}</h3>
              <p className="text-2xl font-bold">{stat.count}</p>
            </div>
          ))}
        </div>

        {/* Blood Type Cards */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Most Requested Blood Types</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {bloodTypeStats.map((b, index) => (
              <div key={index} className="bg-white shadow rounded-xl p-4 text-center border">
                <h4 className="text-lg font-bold text-rose-600">{b.type}</h4>
                <p className="text-sm text-gray-600">{b.count} units</p>
              </div>
            ))}
          </div>
        </div>

        {/* Fulfillment Chart */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Fulfillment Time Trends</h3>
          <div className="bg-white rounded-xl shadow p-4">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={fulfillmentData}>
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="quantity" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
