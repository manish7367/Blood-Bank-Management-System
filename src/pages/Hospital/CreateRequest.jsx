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

export default function CreateRequest() {
  const [form, setForm] = useState({ bloodGroup: "", quantity: "", requiredDate: "" });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editingId = searchParams.get("edit");

  useEffect(() => {
    if (editingId) {
      fetch(`http://localhost:5000/api/hospital/requests/${editingId}`)
        .then(res => res.json())
        .then(data => {setForm({
          bloodGroup: data.bloodGroup,
          quantity: String(data.units),
          requiredDate: new Date(data.requiredDate.split("T")[0]),
        })
      });
    }
  }, [editingId]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const cancelEdit = ()=>{
    navigate("/hospital/request-history");
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch(editingId ? `http://localhost:5000/api/hospital/requests/${editingId}` : "http://localhost:5000/api/hospital/requests", {
      method: editingId ? "PUT" : "POST",
      headers: { 
        "Content-Type": "application/json",
         Authorization: token,
      },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      toast.success(editingId ? "Request modified successfully" : "Request created successfully");
      setForm({ bloodGroup: "", quantity: "", requiredDate: ""});
        setTimeout(() => {
          navigate("/hospital/dashboard");
        }, 2000);
    } else {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6 flex items-center justify-center">
  <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
    <h2 className="text-2xl font-bold mb-6 text-center">
      {editingId ? "Modify Request" : "Create Blood Request"}
    </h2>
    <form onSubmit={handleSubmit} className="space-y-4">
      <select
        name="bloodGroup"
        value={form.bloodGroup}
        onChange={handleChange}
        className="w-full p-2 border rounded"
      >
        <option value="">Select Blood Group</option>
        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
          <option key={bg} value={bg}>
            {bg}
          </option>
        ))}
      </select>

      <input
        name="quantity"
        type="number"
        value={form.quantity}
        min="1"
        onChange={handleChange}
        className="w-full p-2 border rounded"
        placeholder="Quantity (units)"
      />

      <DatePicker
      selected={form.requiredDate}
      onChange={(date) =>
        setForm({ ...form, requiredDate: date })}
      customInput={<CustomDateInput />}
      dateFormat="dd/MM/yyyy"
      showMonthDropdown
      showYearDropdown
      dropdownMode="select"
    />

      <button type="submit" className="bg-red-500 text-white px-4 py-2 rounded w-full hover:bg-red-600 transition cursor-pointer">
        {editingId ? "Modify Request" : "Create Request"}
      </button>
    </form>
    {editingId && (<button onClick={cancelEdit}type="submit" className="bg-red-500 text-white px-4 py-2 rounded w-full hover:bg-red-600 transition mt-4">
        Cancel
      </button>)}
  </div>
</div>
);
}