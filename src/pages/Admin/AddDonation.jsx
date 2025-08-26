import React, { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-date-picker';
import 'react-date-picker/dist/DatePicker.css';
import 'react-calendar/dist/Calendar.css';

const AddDonation = () => {
  const [bloodGroup, setBloodGroup] = useState('');
  const [units, setUnits] = useState('');
  const [donorName, setDonorName] = useState('');
  const [dateCollected, setDateCollected] = useState(null);
  const [mode, setMode] = useState("");
  const [email, setEmail] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bloodGroup || !units || !donorName || !dateCollected || !mode || !email) {
      toast.error('Please fill all fields');
      return;
    }

    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:5000/api/admin/addStock', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({ 
          bloodGroup, 
          units: parseInt(units),
          donorName,
          dateCollected,
          mode,
          email,
        }),
      });

      if (res.ok) {
        toast.success('Blood Donation data added successfully!');
        setBloodGroup('');
        setUnits('');
        setDonorName('');
        setDateCollected(null);
        setMode("");
        setEmail("");
        setTimeout(() => {
          navigate('/admin/dashboard');
        }, 2000);
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to add stock');
      }
    } catch (err) {
      console.error('Error adding stock:', err);
      toast.error('Server error. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-100 via-white to-red-200">
      <Toaster position="top-right" />
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-center text-red-600 mb-6">Add Blood Donation</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Donor Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Donor Name</label>
            <input
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-md p-2"
              placeholder="Enter donor's full name"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Donor Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-md p-2"
              placeholder="Enter donor's email"
              required
            />
          </div>


          {/* Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Mode Of Donation</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-md p-2 "
              required
            >
              <option value="">Select</option>
              <option value="walk-in">Physical Donation</option>
              <option value="app">Online Booked Donation</option>
            </select>
          </div>


          {/* Date Collected */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Date Collected</label>
            <DatePicker
              onChange={setDateCollected}
              value={dateCollected}
              format="yyyy-MM-dd"
              className="mt-1 w-full border border-gray-300 rounded-md p-2"
              calendarClassName="rounded-md"
              dayPlaceholder="DD"
              monthPlaceholder="MM"
              yearPlaceholder="YYYY"
              clearIcon={null}
              required
            />
          </div>

          {/* Blood Group */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-md p-2 "
              required
            >
              <option value="">Select</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          {/* Units */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Units</label>
            <input
              type="number"
              min="1"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-md p-2"
              placeholder="Enter number of units"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition cursor-pointer"
          >
            Add Donation Data
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddDonation;
