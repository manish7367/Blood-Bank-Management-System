import React from "react";
import { Button } from "@/components/ui/button";
import { HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const LandingPage = () => {
  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-red-100 to-white flex flex-col"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-4 shadow-md bg-white">
        <div className="flex items-center gap-2">
          <HeartPulse className="text-red-600 w-6 h-6" />
          <h1 className="text-xl font-bold text-red-700">Blood Bank</h1>
        </div>
        <Link to="/login">
          <Button variant="outline" className="hover:bg-red-500 hover:text-white transition cursor-pointer">
            Login
          </Button>
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex flex-1 items-center justify-center text-center px-6">
        <motion.div
          className="max-w-3xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-red-700 mb-4">
            Give the Gift of Life
          </h2>
          {/* Image */}
          <img
            src="/bloodbank.png"
            alt="Blood Donation"
            className="h-56 md:h-64 object-contain mb-6 rounded-xl shadow-2xl mx-auto"
          />
          <p className="text-gray-700 text-lg md:text-xl mb-6">
            Join our mission to save lives by connecting donors with hospitals and recipients.
          </p>
          <Link to="/login"><Button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 text-lg rounded-xl shadow-lg">
            Become a Donor
          </Button></Link>
        </motion.div>
      </main>

      <footer className="text-center text-gray-600 py-4">
        &copy; {new Date().getFullYear()} Blood Bank Management System. All rights reserved.
      </footer>
    </motion.div>
  );
};

export default LandingPage;
