import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const ITEMS_PER_PAGE = 10;

export default function RequestHistory() {
    const [page, setPage] = useState(1);
    const [requests, setRequests] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fromDate, setFromDate] = useState(null);
    const [bloodGroup, setBloodGroup] = useState("");
    const [status, setStatus] = useState("");

    const navigate = useNavigate();

    const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: ITEMS_PER_PAGE,
        bloodGroup,
        status,
      });
      if (fromDate) {
        const utcDate = new Date(fromDate.getTime() + (24 * 60 * 60 * 1000));
        const originalDate = new Date(utcDate.toISOString());

        const utcMidnight = new Date(Date.UTC(
        originalDate.getUTCFullYear(),
        originalDate.getUTCMonth(),
        originalDate.getUTCDate(),
        0, 0, 0
      ));

        console.log(utcMidnight.toISOString());
        params.append('fromDate', utcMidnight.toISOString());
      }
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/recipient/blood-requests?${params.toString()}`,{
          headers: { Authorization: token }});
      setRequests(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch blood requests:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [page, fromDate, bloodGroup, status]);

  const handleEdit = async(request) =>{
    navigate(`/recipient/request-blood/?edit=${request._id}`);
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/recipient/cancel-request/${id}`);
      toast.success("Request cancelled successfully");
      fetchData();
    } catch(error) {
      console.log(error);
      toast.error("Error cancelling request");
    }
  };

  const formatDate = (dateValue)=>{
    const date = new Date(dateValue);
    const formattedDate = `${date.getUTCDate().toString().padStart(2, '0')}/${
    (date.getUTCMonth() + 1).toString().padStart(2, '0')
    }/${date.getUTCFullYear()}`;
    return formattedDate;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6">
      <h1 className="text-3xl font-bold mb-6 text-red-800">Blood Requests</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <DatePicker
              // key={field.name}
              selected={fromDate}
              onChange={(date) => setFromDate(date)}
              placeholderText="Selected required date"
              dateFormat="dd/MM/yyyy"
              showMonthDropdown
              showYearDropdown
              dropdownMode="select"
              className="w-full p-2 border border-gray-300 rounded"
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
            setFromDate(null);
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
                <th className="p-3">S.No</th>
                <th className="p-3">Blood Group</th>
                <th className="p-3">Requested Date</th>
                <th className="p-3">Required Units</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req,idx) => (
                <tr key={req._id} className="border-b hover:bg-red-50">
                  <td className="p-3">{(page - 1) * ITEMS_PER_PAGE + idx + 1}</td>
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
                  {req.status==="pending"?(<><Button className="cursor-pointer" size="sm" onClick={() => handleEdit(req)}>
                      Edit
                    </Button>
                    <Button className="cursor-pointer" size="sm" variant="destructive" onClick={() => handleDelete(req._id)}>
                      Cancel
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










// import React, { useEffect, useState } from "react";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// export default function RequestHistory({ recipientId }) {
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [page, setPage] = useState(1);
//   const [total, setTotal] = useState(1);
//   const [limit] = useState(5);
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [editingRequest, setEditingRequest] = useState(null);
//   const [editForm, setEditForm] = useState({});

//   const fetchRequests = async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams({
//         page,
//         limit,
//         from: fromDate || "",
//         to: toDate || "",
//       });

//       const res = await fetch(`http://localhost:5000/api/requests/recipient/${recipientId}?${params}`);
//       const data = await res.json();
//       setRequests(data.requests);
//       setTotal(data.total);
//       setLoading(false);
//     } catch (err) {
//       toast.error("Failed to fetch history");
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchRequests();
//   }, [page, fromDate, toDate]);

//   const cancelRequest = async (id) => {
//     if (!window.confirm("Are you sure you want to cancel this request?")) return;

//     try {
//       const res = await fetch(`http://localhost:5000/api/requests/${id}`, { method: "DELETE" });
//       const data = await res.json();

//       if (res.ok) {
//         toast.success(data.message);
//         fetchRequests();
//       } else {
//         toast.error(data.message);
//       }
//     } catch (err) {
//       toast.error("Error cancelling request.");
//     }
//   };

//   const openEditModal = (request) => {
//     setEditingRequest(request);
//     setEditForm({
//       bloodGroup: request.bloodGroup,
//       units: request.units,
//       hospitalName: request.hospitalName,
//       requiredDate: request.requiredDate.slice(0, 10),
//       purpose: request.purpose,
//     });
//   };

//   const handleEditChange = (e) => {
//     setEditForm({ ...editForm, [e.target.name]: e.target.value });
//   };

//   const submitEdit = async () => {
//     const { bloodGroup, units, hospitalName, requiredDate } = editForm;
//     if (!bloodGroup || !units || !hospitalName || !requiredDate) {
//       toast.error("Please fill all required fields.");
//       return;
//     }
//     if (Number(units) <= 0) {
//       toast.error("Units must be greater than 0.");
//       return;
//     }
//     const today = new Date();
//     const reqDate = new Date(requiredDate);
//     reqDate.setHours(0, 0, 0, 0);
//     today.setHours(0, 0, 0, 0);
//     if (reqDate < today) {
//       toast.error("Date cannot be in the past.");
//       return;
//     }

//     try {
//       const res = await fetch(`http://localhost:5000/api/requests/${editingRequest._id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editForm),
//       });

//       const data = await res.json();
//       if (res.ok) {
//         toast.success("Request updated successfully.");
//         setEditingRequest(null);
//         fetchRequests();
//       } else {
//         toast.error(data.message);
//       }
//     } catch (err) {
//       toast.error("Update failed.");
//     }
//   };

//   const totalPages = Math.ceil(total / limit);

//   return (
//     <div className="p-6">
//       <h2 className="text-2xl font-bold text-center text-rose-600 mb-4">Blood Request History</h2>

//       {/* Filters */}
//       <div className="flex flex-wrap gap-4 items-center justify-center mb-4">
//         <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="p-2 border rounded" />
//         <span>to</span>
//         <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="p-2 border rounded" />
//         <button
//           onClick={() => {
//             setFromDate("");
//             setToDate("");
//           }}
//           className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
//         >
//           Clear Filters
//         </button>
//       </div>

//       {/* Table */}
//       {loading ? (
//         <p className="text-center">Loading...</p>
//       ) : requests.length === 0 ? (
//         <p className="text-center">No requests found.</p>
//       ) : (
//         <div className="overflow-x-auto">
//           <table className="min-w-full border bg-white shadow rounded-lg">
//             <thead className="bg-rose-100">
//               <tr>
//                 <th className="py-2 px-3 border">Blood Group</th>
//                 <th className="py-2 px-3 border">Units</th>
//                 <th className="py-2 px-3 border">Hospital</th>
//                 <th className="py-2 px-3 border">Date</th>
//                 <th className="py-2 px-3 border">Purpose</th>
//                 <th className="py-2 px-3 border">Status</th>
//                 <th className="py-2 px-3 border">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {requests.map((r) => (
//                 <tr key={r._id} className="text-center">
//                   <td className="py-2 px-3 border">{r.bloodGroup}</td>
//                   <td className="py-2 px-3 border">{r.units}</td>
//                   <td className="py-2 px-3 border">{r.hospitalName}</td>
//                   <td className="py-2 px-3 border">{new Date(r.requiredDate).toLocaleDateString()}</td>
//                   <td className="py-2 px-3 border">{r.purpose || "N/A"}</td>
//                   <td className="py-2 px-3 border">
//                     <span
//                       className={`px-2 py-1 rounded text-white ${
//                         r.status === "approved"
//                           ? "bg-green-500"
//                           : r.status === "rejected"
//                           ? "bg-red-500"
//                           : "bg-yellow-500"
//                       }`}
//                     >
//                       {r.status}
//                     </span>
//                   </td>
//                   <td className="py-2 px-3 border space-x-2">
//                     {r.status === "pending" && (
//                       <>
//                         <button
//                           onClick={() => openEditModal(r)}
//                           className="text-blue-600 hover:underline"
//                         >
//                           Edit
//                         </button>
//                         <button
//                           onClick={() => cancelRequest(r._id)}
//                           className="text-red-600 hover:underline"
//                         >
//                           Cancel
//                         </button>
//                       </>
//                     )}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center mt-4 space-x-2">
//           {[...Array(totalPages)].map((_, i) => (
//             <button
//               key={i}
//               onClick={() => setPage(i + 1)}
//               className={`px-3 py-1 border rounded ${page === i + 1 ? "bg-rose-500 text-white" : "bg-white"}`}
//             >
//               {i + 1}
//             </button>
//           ))}
//         </div>
//       )}

//       {/* Edit Modal */}
//       {editingRequest && (
//         <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
//           <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
//             <h3 className="text-lg font-bold mb-4 text-center text-rose-600">Edit Request</h3>
//             <div className="space-y-3">
//               <input type="text" name="bloodGroup" value={editForm.bloodGroup} onChange={handleEditChange} placeholder="Blood Group" className="w-full p-2 border rounded" />
//               <input type="number" name="units" value={editForm.units} onChange={handleEditChange} placeholder="Units" className="w-full p-2 border rounded" />
//               <input type="text" name="hospitalName" value={editForm.hospitalName} onChange={handleEditChange} placeholder="Hospital Name" className="w-full p-2 border rounded" />
//               <input type="date" name="requiredDate" value={editForm.requiredDate} onChange={handleEditChange} className="w-full p-2 border rounded" />
//               <textarea name="purpose" value={editForm.purpose} onChange={handleEditChange} placeholder="Purpose" className="w-full p-2 border rounded" />
//               <div className="flex justify-end space-x-2 mt-4">
//                 <button onClick={() => setEditingRequest(null)} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Cancel</button>
//                 <button onClick={submitEdit} className="px-4 py-2 bg-rose-500 text-white rounded hover:bg-rose-600">Update</button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       <ToastContainer />
//     </div>
//   );
// }
