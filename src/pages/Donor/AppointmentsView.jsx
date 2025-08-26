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

export default function AppointmentsView() {
    const [page, setPage] = useState(1);
    const [appointmentsView, setAppointmentsView] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fromDate, setFromDate] = useState(null);
    const [status, setStatus] = useState("");

    const navigate = useNavigate();

    const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: ITEMS_PER_PAGE,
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
      const res = await axios.get(`http://localhost:5000/api/donor/view-appointments?${params.toString()}`,{
          headers: { Authorization: token }});
      setAppointmentsView(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch blood requests:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [page, fromDate, status]);

  const handleEdit = async(appointment) =>{
    navigate(`/donor/edit-request/?edit=${appointment._id}`);
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/donor/appointments/${id}`);
      toast.success("Appointment request cancelled successfully");
      fetchData();
    } catch(error) {
      console.log(error);
      toast.error("Error cancelling appointment request");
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
      <h1 className="text-3xl font-bold mb-6 text-red-800">My Appointments</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <DatePicker
              selected={fromDate}
              onChange={(date) => setFromDate(date)}
              placeholderText="Selected required date"
              dateFormat="dd/MM/yyyy"
              showMonthDropdown
              showYearDropdown
              dropdownMode="select"
              className="w-full p-2 border border-gray-300 rounded"
            />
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
                <th className="p-3">Choosen Date</th>
                <th className="p-3">Choosen Time Slot</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointmentsView.map((app,idx) => (
                <tr key={app._id} className="border-b hover:bg-red-50">
                  <td className="p-3">{(page - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                  <td className="p-3">{formatDate(app.date)}</td>
                  <td className="p-3">{app.timeSlot}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-sm ${
                        app.status === "confirmed"
                          ? "bg-green-200 text-green-800"
                          : app.status === "cancelled"
                          ? "bg-red-200 text-red-800"
                          : "bg-yellow-200 text-yellow-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="p-3 space-x-2">
                  {app.status==="pending"?(<><Button className="cursor-pointer" size="sm" onClick={() => handleEdit(app)}>
                      Edit
                    </Button>
                    <Button className="cursor-pointer" size="sm" variant="destructive" onClick={() => handleDelete(app._id)}>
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
// import axios from "axios";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import toast, { Toaster } from 'react-hot-toast';

// const AppointmentsView = () => {
//   const [appointmentsView, setAppointmentsView] = useState([]);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const limit = 10;

//   const fetchAppointments = async () => {
//     try {
//       const { data } = await axios.get(
//         `http://localhost:5000/api/donor/view-appointments?page=${page}&limit=${limit}&search=${search}`
//       );
//       setHospitals(data.hospitals);
//       setTotalPages(data.totalPages);
//     } catch (err) {
//       toast.error("Failed to fetch hospitals");
//     }
//   };

//   useEffect(() => {
//     fetchAppointments();
//   }, [page, search]);

//   const handleDelete = async (id) => {
//     // if (!window.confirm("Are you sure you want to delete this hospital?")) return;
//     try {
//       await axios.delete(`http://localhost:5000/api/donor/appointments/${id}`);
//       toast.success("Appointment Cancelled successfully");
//       fetchHospitals();
//     } catch {
//       toast.error("Error cancelling appointment");
//     }
//   };

//   return (
//     <div className="min-h-screen p-6 bg-gradient-to-br from-red-100 to-white">
//       <h1 className="text-3xl font-bold text-red-700 mb-6">My Appointments</h1>
//       <Toaster position="top-right" />

//       <div className="mb-4">
//         <Input
//           placeholder="Search hospitals by name..."
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           className="max-w-md"
//         />
//       </div>

//       <div className="overflow-x-auto rounded-md shadow-md">
//         <table className="min-w-full bg-white border border-gray-300">
//           <thead className="bg-red-200 text-red-800">
//             <tr>
//               <th className="text-left px-4 py-2">S.No</th>
//               <th className="text-left px-4 py-2">Choosen Date</th>
//               <th className="text-left px-4 py-2">Choosen Time</th>
//               <th className="text-left px-4 py-2">Status</th>
//               <th className="text-left px-4 py-2">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {appointmentsView.length === 0 ? (
//               <tr>
//                 <td colSpan="6" className="text-center py-4 text-gray-500">
//                   No Appointments found
//                 </td>
//               </tr>
//             ) : (
//               appointmentsView.map((appointment, idx) => (
//                 <tr key={hospital._id} className="border-t border-gray-200">
//                   <td className="px-4 py-2">{(page - 1) * limit + idx + 1}</td>
//                   <td className="px-4 py-2">{appointment.date}</td>
//                   <td className="px-4 py-2">{appointment.timeSlot}</td>
//                   <td className="px-4 py-2">{appointment.status}</td>
//                   <td className="px-4 py-2">
//                     <Button
//                       variant="destructive"
//                       size="sm"
//                       onClick={() => handleDelete(appointment._id)}
//                     >
//                       Delete
//                     </Button>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination Controls */}
//       <div className="flex justify-center mt-6 gap-4">
//         <Button onClick={() => setPage(page - 1)} disabled={page === 1}>
//           Previous
//         </Button>
//         <span className="px-4 py-1 text-gray-700 font-semibold">
//           Page {page} of {totalPages}
//         </span>
//         <Button onClick={() => setPage(page + 1)} disabled={page === totalPages}>
//           Next
//         </Button>
//       </div>
//     </div>
//   );
// };

// export default AppointmentsView;
