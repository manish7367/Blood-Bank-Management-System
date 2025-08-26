import React from "react";
import { Users, HandHeart, Hospital, UserPlus, Droplet, FileText, LogOut, Moon, Sun, Plus} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

const Sidebar = ({ onToggleTheme, darkMode }) => {
  const navigate = useNavigate();

  const navItems = [
    { label: "Dashboard", icon: <Users />, path: "/admin/dashboard" },
    { label: "Manage Donors", icon: <HandHeart />, path: "/admin/donors" },
    { label: "Manage Hospitals", icon: <Hospital />, path: "/admin/hospitals" },
    { label: "Manage Recipients", icon: <UserPlus />, path: "/admin/recipients" },
    { label: "Blood Donations", icon: <Droplet />, path: "/admin/donations" },
    { label: "Blood Requests", icon: <FileText />, path: "/admin/requests" },
    { label: "Add Donation", icon: <Plus />, path: "/admin/addDonation" },
    { label: "Donation Requests", icon: <FileText />, path: "/admin/donation-requests" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-900 shadow-lg p-6 space-y-6 fixed left-0 top-0 text-gray-700 dark:text-gray-200">
      <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-6">Admin Panel</h2>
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

export default Sidebar;