import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const CustomDateInput = ({ value, onClick }) => (
  <input
    type="text"
    onClick={onClick}
    value={value}
    placeholder="Select Required Date"
    readOnly
    className="w-full p-2 border rounded"
  />
);

export default function EditRequest() {
  const [form, setForm] = useState({ date: "", timeSlot: "", lastDonationDate: "" });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editingId = searchParams.get("edit");

  useEffect(() => {
      fetch(`http://localhost:5000/api/donor/get-appointment/${editingId}`)
        .then(res => res.json())
        .then(data => {setForm({
          date: new Date(data.date).toISOString().split("T")[0],
          timeSlot: data.timeSlot,
          lastDonationDate: new Date(data.lastDonationDate).toISOString().split("T")[0],
        })
      });
  },[]);

  const cancelEdit = ()=>{
    navigate("/donor/appointments");
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch(`http://localhost:5000/api/donor/update-appointment/${editingId}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
         Authorization: token,
      },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      toast.success("Request modified successfully");
      setForm({ date: "", timeSlot: "", lastDonationDate: "" });
        setTimeout(() => {
          navigate("/donor/dashboard");
        }, 2000);
    } else {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6 flex items-center justify-center">
  <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
    <h2 className="text-2xl font-bold mb-6 text-center">
      Modify Appointment
    </h2>
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Preffered Date of Donation</label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Preferred Time Slot</label>
        <select
          value={form.timeSlot}
          onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
          required
        >
          <option value="">Select a time slot</option>
          <option value="09:00–11:00 AM">09:00-11:00 AM</option>
          <option value="11:00–01:00 PM">11:00-01:00 PM</option>
          <option value="02:00–04:00 PM">02:00-04:00 PM</option>
          <option value="04:00–06:00 PM">04:00-06:00 PM</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Last Donation Date</label>
        <input
          type="date"
          value={form.lastDonationDate}
          onChange={(e) => setForm({ ...form, lastDonationDate: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md bg-white dark:bg-gray-800"
        />
      </div>

      <button type="submit" className="bg-red-500 text-white px-4 py-2 rounded w-full hover:bg-red-600 transition cursor-pointer">
        Modify
      </button>
    </form>
    <button onClick={cancelEdit} className="bg-red-500 text-white px-4 py-2 rounded w-full hover:bg-red-600 transition cursor-pointer mt-4">
        Cancel
      </button>
  </div>
</div>
);
}