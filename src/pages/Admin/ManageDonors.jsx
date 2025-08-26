import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { Trash2 , ChevronLeft, ChevronRight} from 'lucide-react';
import { Button } from "@/components/ui/button";

const ManageDonors = () => {
  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(1);
  const limit = 10;

  const fetchDonors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/donors', {
        params: {
          search,
          bloodGroup,
          page,
          limit,
        },
      });
      setDonors(res.data.donors);
      setTotal(res.data.totalPages);
    } catch (err) {
      toast.error("Failed to load donors");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/donors/${id}`);
      // console.log("Success");
      toast.success("Donor deleted");
      fetchDonors();
    } catch (err) {
      toast.error("Failed to delete donor");
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [search, bloodGroup, page]);

  // const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 w-screen h-screen bg-gradient-to-br from-red-100 to-white">
      <Toaster position="top-right" />
      <h2 className="text-2xl font-bold mb-4">Manage Donors</h2>

      <div className="flex flex-wrap gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or email"
          className="border px-3 py-2 rounded w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border px-3 py-2 rounded"
          value={bloodGroup}
          onChange={(e) => {
            setBloodGroup(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Blood Groups</option>
          {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>

      <table className="min-w-full table-auto border border-gray-300 shadow-sm bg-gradient-to-br from-red-100 to-white">
        <thead className="bg-red-600 text-white">
          <tr>
            <th className="px-6 py-3 text-left">S.No</th>
            <th className="px-6 py-3 text-left">Name</th>
            <th className="px-6 py-3 text-left">Email</th>
            <th className="px-6 py-3 text-left">Blood Group</th>
            <th className="px-6 py-3 text-left">Address</th>
            <th className="px-6 py-3 text-left">Phone</th>
            <th className="px-6 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white">
          {donors.map((donor,idx) => (
            <tr key={donor._id} className="border-t">
              <td className="px-6 py-4">{(page - 1) * limit + idx + 1}</td>
              <td className="px-6 py-4">{donor.fullName}</td>
              <td className="px-6 py-4">{donor.email}</td>
              <td className="px-6 py-4">{donor.bloodGroup}</td>
              <td className="px-6 py-4">{donor.address}</td>
              <td className="px-6 py-4">{donor.phoneNumber}</td>
              <td className="px-6 py-4">
                <button
                  onClick={() => handleDelete(donor._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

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
          Page {page} of {total}
        </p>

        <Button
          onClick={() => setPage(page + 1)}
          disabled={page === total}
          variant="ghost"
        >
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default ManageDonors;
