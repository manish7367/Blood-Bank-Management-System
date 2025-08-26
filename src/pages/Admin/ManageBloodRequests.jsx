import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 10;

export default function ManageBloodRequests() {
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [status, setStatus] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: ITEMS_PER_PAGE,
        search,
        bloodGroup,
        status,
      });

      const res = await axios.get(`http://localhost:5000/api/blood-requests?${params.toString()}`);
      setRequests(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch blood requests:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [page, search, bloodGroup, status]);

  const handleAction = async (request, action) => {
    try {
      let type;

      if (request.recipientId) {
      type = "recipient";
      } else if (request.hospitalId) {
      type = "hospital";
      } else {
      console.error("Unknown request type");
      return;
      }

      await axios.patch(`http://localhost:5000/api/blood-requests/${request._id}`, { status: action , type: type});
      setRequests((prev) =>
        prev.map((r) => (r._id === request._id ? { ...r, status: action } : r))
      );
    } catch (err) {
      console.error("Action failed:", err);
    }
  };

  console.log(requests);

  const formatDate = (dateValue)=>{
    const date = new Date(dateValue);
    const formattedDate = `${date.getUTCDate().toString().padStart(2, '0')}/${
    (date.getUTCMonth() + 1).toString().padStart(2, '0')
    }/${date.getUTCFullYear()}`;
    return formattedDate;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6">
      <h1 className="text-3xl font-bold mb-6 text-red-800">Manage Blood Requests</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <Input
          placeholder="Search by recipient or hospital"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select onValueChange={(val) => { setBloodGroup(val); setPage(1); }} value={bloodGroup}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Blood Group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={undefined}>All</SelectItem>
            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
              <SelectItem key={bg} value={bg}>{bg}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select onValueChange={(val) => { setStatus(val); setPage(1); }} value={status}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={undefined}>All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            setSearch("");
            setBloodGroup("");
            setStatus("");
            setPage(1);
          }}
        >
          Clear Filters
        </Button>
      </div>

      {/* Table */}
      <Card className="p-4 overflow-x-auto rounded-2xl shadow-md">
        {loading ? (
          <p className="text-red-600">Loading...</p>
        ) : (
          <table className="w-full table-auto text-left">
            <thead>
              <tr className="bg-red-200 text-red-900">
                <th className="p-3">Name</th>
                <th className="p-3">Blood Group</th>
                <th className="p-3">Required Date</th>
                <th className="p-3">Required Units</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id} className="border-b hover:bg-red-50">
                  <td className="p-3">{req.name}</td>
                  <td className="p-3">{req.bloodGroup}</td>
                  <td className="p-3">{formatDate(req.requiredDate)}</td>
                  <td className="p-3">{req.units}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-sm ${
                        req.status === "approved"
                          ? "bg-green-200 text-green-800"
                          : req.status === "rejected"
                          ? "bg-red-200 text-red-800"
                          : "bg-yellow-200 text-yellow-800"
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="p-3 space-x-2">
                  {req.status==="pending"?(<><Button className="cursor-pointer" size="sm" onClick={() => handleAction(req, "approved")}>
                      Approve
                    </Button>
                    <Button className="cursor-pointer" size="sm" variant="destructive" onClick={() => handleAction(req, "rejected")}>
                      Reject
                    </Button></>):(<></>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <Button onClick={() => setPage(page - 1)} disabled={page === 1} variant="ghost">
          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
        </Button>
        <p className="text-red-800">Page {page} of {totalPages}</p>
        <Button onClick={() => setPage(page + 1)} disabled={page === totalPages} variant="ghost">
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
