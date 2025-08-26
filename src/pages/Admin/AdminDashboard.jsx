import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Hospital, HandHeart, UserPlus, Droplet, FileText } from "lucide-react";
import Sidebar from "@/components/Sidebar";


const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => setDarkMode(!darkMode);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/admin/analytics", {
          headers: { Authorization: token },
        });
        console.log(res.data);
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

  const inventoryChartData = analytics.bloodInventorySummary.map((item) => ({
    bloodType: item.bloodGroup,
    quantity: item.totalUnits,
  }));

  const stats = [
    { label: "Total Users", value: analytics.totalUsers, icon: <Users className="text-blue-500" /> },
    { label: "Total Donors", value: analytics.totalDonors, icon: <HandHeart className="text-red-500" /> },
    { label: "Total Hospitals", value: analytics.totalHospitals, icon: <Hospital className="text-green-500" /> },
    { label: "Total Recipients", value: analytics.totalRecipients, icon: <UserPlus className="text-purple-500" /> },
    { label: "Total Donations", value: analytics.totalDonations, icon: <Droplet className="text-rose-500" /> },
    { label: "Total Requests", value: analytics.totalRequests, icon: <FileText className="text-yellow-500" /> },
  ];

  return (
    <div className={`flex ${darkMode ? "dark" : ""}`}>
      <Sidebar onToggleTheme={toggleTheme} darkMode={darkMode} />
      <div className="ml-64 w-full p-6 space-y-6 bg-gray-100 dark:bg-gray-800 min-h-screen text-gray-900 dark:text-gray-100 bg-gradient-to-br from-red-100">
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, index) => (
            <Card key={index} className="shadow-xl rounded-2xl hover:shadow-2xl transition duration-300 dark:bg-gray-700">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-gray-100 dark:bg-gray-600 rounded-full p-3">{stat.icon}</div>
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">{stat.label}</p>
                  <p className="text-2xl font-semibold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-xl rounded-2xl dark:bg-gray-700">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4">Blood Inventory Summary</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventoryChartData}>
                <XAxis dataKey="bloodType" stroke="#3C7565" />
                <YAxis stroke="#3C7565" />
                <Tooltip />
                <Bar dataKey="quantity" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
