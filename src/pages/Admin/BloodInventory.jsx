import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import Lottie from 'lottie-react';
import bloodAnimation from '../../assets/blood.json';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const BloodExpiry = ({ collectedDate }) => {
  // Convert the ISO date string from backend to Date object
  const collected = new Date(collectedDate);

  // Add 35 days
  const expiry = new Date(collected);
  expiry.setDate(expiry.getDate() + 35);

  // Format to dd/mm/yyyy
  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <>
      <span>{formatDate(expiry)}</span>
    </>
  );
};

const BloodInventory = () => {
  const [donations, setDonations] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  useEffect(() => {
    fetchDonations();
  }, [bloodGroup, status, page]);

  const fetchDonations = async () => {
    const params = {};
    if (bloodGroup) params.bloodGroup = bloodGroup;
    if (status) params.status = status;

    try {
      const res = await axios.get(`http://localhost:5000/api/donations?page=${page}&limit=${limit}`, { params });
      // console.log(res.data.donations);
      setDonations(res.data.donations);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to fetch donations');
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/donations/${id}/status`, { status: newStatus });
      toast.success(`Donation marked as ${newStatus}`);
      fetchDonations();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const deleteDonation = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/donations/${id}`);
      toast.success('Donation deleted');
      fetchDonations();
    } catch (err) {
      toast.error('Failed to delete donation');
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen bg-gradient-to-br from-red-100 to-white">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-red-700">Blood Donations</h2>
        <Toaster position="top-right" />
        <div className="w-20 flex justify-end items-center p-4">
          <Lottie animationData={bloodAnimation} loop={true} />
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="p-2 rounded border">
          <option value="">All Blood Groups</option>
          {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(bg => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)} className="p-2 rounded border">
          <option value="">All Statuses</option>
          {["available", "used", "expired"].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full table-auto text-sm">
          <thead className="bg-red-100 text-red-800">
            <tr>
              <th className="px-4 py-2 text-center">Donor</th>
              <th className="px-4 py-2 text-center">Blood Group</th>
              <th className="px-4 py-2 text-center">Units</th>
              <th className="px-4 py-2 text-center">Collected</th>
              <th className="px-4 py-2 text-center">Expiry</th>
              <th className="px-4 py-2 text-center">Status</th>
              <th className="px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {donations.map((donation) => (
              <tr key={donation._id} className="border-t hover:bg-red-50">
                <td className="px-4 py-2 text-center">{donation.donorName}</td>
                <td className="px-4 py-2 text-center">{donation.bloodGroup}</td>
                <td className="px-4 py-2 text-center">{donation.units}</td>
                <td className="px-4 py-2 text-center">{new Date(donation.dateCollected).toLocaleDateString()}</td>
                <td className="px-4 py-2 text-center">{<BloodExpiry collectedDate={donation.dateCollected} />}</td>
                <td className="px-4 py-2 text-center">{donation.status}</td>
                <td className="px-4 py-2 flex justify-center gap-2">
                  {donation.status==="available"? (<><button
                    onClick={() => updateStatus(donation._id, 'used')}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >Mark Used</button>
                  <button
                    onClick={() => updateStatus(donation._id, 'expired')}
                    className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                  >Expire</button></>):(<></>)}
                  <button
                    onClick={() => deleteDonation(donation._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  >Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <Button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          variant="ghost"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
        </Button>

        <p className="text-red-800">
          Page {page} of {totalPages}
        </p>

        <Button
          onClick={() => setPage(page + 1)}
          disabled={page === totalPages}
          variant="ghost"
        >
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

    </div>
  );
};

export default BloodInventory;