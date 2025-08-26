import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const ITEMS_PER_PAGE = 10;

export default function DonationsView() {
    const [page, setPage] = useState(1);
    const [donations, setDonations] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [fromDate, setFromDate] = useState(null);


    const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: ITEMS_PER_PAGE,
      });
      if (fromDate) {
        const utcDate = new Date(fromDate.getTime() + (24 * 60 * 60 * 1000));
        params.append('fromDate', utcDate.toISOString());
      }
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/donor/history?${params.toString()}`,{
          headers: { Authorization: token }});
      setDonations(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("Failed to fetch donations:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [page, fromDate]);


  const formatDate = (dateValue)=>{
    const date = new Date(dateValue);
    const formattedDate = `${date.getUTCDate().toString().padStart(2, '0')}/${
    (date.getUTCMonth() + 1).toString().padStart(2, '0')
    }/${date.getUTCFullYear()}`;
    return formattedDate;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6">
      <h1 className="text-3xl font-bold mb-6 text-red-800">My Donations</h1>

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
        <Button
          variant="outline"
          onClick={() => {
            setFromDate(null);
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
                <th className="p-3">Donation Date</th>
                <th className="p-3">Units Donated</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation,idx) => (
                <tr key={donation._id} className="border-b hover:bg-red-50">
                  <td className="p-3">{(page - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                  <td className="p-3">{formatDate(donation.dateCollected)}</td>
                  <td className="p-3">{donation.units}</td>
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
// // import DatePicker from 'react-date-picker';
// // import 'react-date-picker/dist/DatePicker.css';
// // import 'react-calendar/dist/Calendar.css';

// const DonationsView = () => {
//   const [donations, setDonations] = useState([]);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const limit = 10;

//   const fetchDonations = async () => {
//     try {
//       const { data } = await axios.get(
//         `http://localhost:5000/api/donor/history?page=${page}&limit=${limit}&search=${search}`
//       );
//       setDonations(data.donations);
//       setTotalPages(data.totalPages);
//     } catch (err) {
//       toast.error("Failed to fetch donations data");
//     }
//   };

//   useEffect(() => {
//     fetchDonations();
//   }, [page, search]);


//   return (
//     <div className="min-h-screen p-6 bg-gradient-to-br from-red-100 to-white">
//       <h1 className="text-3xl font-bold text-red-700 mb-6">My Donations</h1>
//       <Toaster position="top-right" />

//       <div className="mb-4">
//         <Input
//           type="date"
//           placeholder="Search donations by date..."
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
//               <th className="text-left px-4 py-2">Donation Date</th>
//               <th className="text-left px-4 py-2">Units Donated</th>
//             </tr>
//           </thead>
//           <tbody>
//             {donations.length === 0 ? (
//               <tr>
//                 <td colSpan="6" className="text-center py-4 text-gray-500">
//                   No Donations log found
//                 </td>
//               </tr>
//             ) : (
//               donations.map((donation, idx) => (
//                 <tr key={hospital._id} className="border-t border-gray-200">
//                   <td className="px-4 py-2">{(page - 1) * limit + idx + 1}</td>
//                   <td className="px-4 py-2">{donation.dateCollected}</td>
//                   <td className="px-4 py-2">{donation.units}</td>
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

// export default DonationsView;
