import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast, { Toaster } from 'react-hot-toast';

const ManageHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchHospitals = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/admin/hospitals?page=${page}&limit=${limit}&search=${search}`
      );
      setHospitals(data.hospitals);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error("Failed to fetch hospitals");
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, [page, search]);

  const handleDelete = async (id) => {
    // if (!window.confirm("Are you sure you want to delete this hospital?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/hospitals/${id}`);
      toast.success("Hospital deleted successfully");
      fetchHospitals();
    } catch {
      toast.error("Error deleting hospital");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-red-100 to-white">
      <h1 className="text-3xl font-bold text-red-700 mb-6">Manage Hospitals</h1>
      <Toaster position="top-right" />

      <div className="mb-4">
        <Input
          placeholder="Search hospitals by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="overflow-x-auto rounded-md shadow-md">
        <table className="min-w-full bg-white border border-gray-300">
          <thead className="bg-red-200 text-red-800">
            <tr>
              <th className="text-left px-4 py-2">S.No</th>
              <th className="text-left px-4 py-2">Name</th>
              <th className="text-left px-4 py-2">Email</th>
              <th className="text-left px-4 py-2">Phone</th>
              <th className="text-left px-4 py-2">Address</th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {hospitals.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-gray-500">
                  No hospitals found
                </td>
              </tr>
            ) : (
              hospitals.map((hospital, idx) => (
                <tr key={hospital._id} className="border-t border-gray-200">
                  <td className="px-4 py-2">{(page - 1) * limit + idx + 1}</td>
                  <td className="px-4 py-2">{hospital.hospitalName}</td>
                  <td className="px-4 py-2">{hospital.email}</td>
                  <td className="px-4 py-2">{hospital.phoneNumber}</td>
                  <td className="px-4 py-2">{hospital.address}</td>
                  <td className="px-4 py-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(hospital._id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-center mt-6 gap-4">
        <Button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Previous
        </Button>
        <span className="px-4 py-1 text-gray-700 font-semibold">
          Page {page} of {totalPages}
        </span>
        <Button onClick={() => setPage(page + 1)} disabled={page === totalPages}>
          Next
        </Button>
      </div>
    </div>
  );
};

export default ManageHospitals;
