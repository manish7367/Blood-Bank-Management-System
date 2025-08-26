import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast'


const ITEMS_PER_PAGE = 10;

export default function ManageRecipients() {
  const [recipients, setRecipients] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [loading, setLoading] = useState(false);
  

  const fetchRecipients = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/admin/recipient", {
        params: {
          page,
          limit: ITEMS_PER_PAGE,
          search,
          bloodGroup,
        },
      });
      setRecipients(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Error fetching recipients", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipients();
  }, [page, search, bloodGroup]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/recipient/${id}`);
      toast.success("Recipient deleted");
      fetchRecipients();
    } catch {
      toast.error("Could not delete the recipient.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6">
      <h1 className="text-3xl font-bold text-red-800 mb-6">Manage Recipients</h1>
      <Toaster position="top-right" />

      {/* Search and Filter */}
      <div className="flex flex-wrap gap-4 mb-4">
        <Input
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />

        <Select
          onValueChange={(val) => {
            setBloodGroup(val);
            setPage(1);
          }}
          value={bloodGroup}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Blood Group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>All</SelectItem>
            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
              <SelectItem key={bg} value={bg}>{bg}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="p-4 shadow-lg rounded-2xl overflow-x-auto">
        {loading ? (
          <p className="text-red-700">Loading...</p>
        ) : (
          <table className="w-full table-auto text-left">
            <thead>
              <tr className="bg-red-200 text-red-900">
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Blood Group</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Address</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recipients.map((r) => (
                <tr key={r._id} className="border-b hover:bg-red-50">
                  <td className="p-3">{r.fullName}</td>
                  <td className="p-3">{r.email}</td>
                  <td className="p-3">{r.bloodGroup}</td>
                  <td className="p-3">{r.phoneNumber}</td>
                  <td className="p-3">{r.address}</td>
                  <td className="p-3">
                    <Button
                      onClick={() => handleDelete(r._id)}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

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
}
