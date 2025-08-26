import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function RequestBloodForm() {
  const [formData, setFormData] = useState({
    bloodGroup: "",
    units: "",
    requiredDate: "",
    purpose: "",
  });
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();
  const editingId = searchParams.get("edit");

  useEffect(() => {
      if (editingId) {
        fetch(`http://localhost:5000/api/recipient/requests/${editingId}`)
          .then(res => res.json())
          .then(data => {setFormData({
            bloodGroup: data.bloodGroup,
            units: String(data.units),
            requiredDate: new Date(data.requiredDate).toISOString().split("T")[0],
            purpose: data.purpose,
          })
        });
      }
    }, [editingId]);
  

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const cancelEdit = ()=>{
    navigate("/recipient/request-history");
  }

  const isValidDate = (dateStr) => {
    const selected = new Date(dateStr);
    const today = new Date();
    selected.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { bloodGroup, units, requiredDate} = formData;

    if (!bloodGroup || !units || !requiredDate) {
      toast.error("All fields except purpose are required.");
      return;
    }

    if (Number(units) <= 0) {
      toast.error("Units must be greater than 0.");
      return;
    }

    if (!isValidDate(requiredDate)) {
      toast.error("Date should not be in the past.");
      return;
    }

    const token = localStorage.getItem('token');

    try {
      const res = await fetch(editingId ? `http://localhost:5000/api/recipient/requests/${editingId}`: "http://localhost:5000/api/blood-request-recipient", {
        method: editingId ? "PUT" : "POST",
        headers: { 
          "Content-Type": "application/json",
           Authorization: token,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(editingId ? "Request modified successfully" : "Request created successfully");
        setFormData({ bloodGroup: "", units: "", requiredDate: "", purpose: "" });
        setTimeout(() => {
          navigate("/recipient/dashboard");
        }, 2000);
      } else {
        toast.error(data.message || "Submission failed.");
      }
    } catch (err) {
      toast.error("Server error.");
    }
  };

  return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white         via-rose-100 to-rose-300">
    {/* <div className="w-full max-w-md bg-white shadow-md rounded-lg p-6"></div> */}
    <div className="max-w-md mx-auto bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-rose-600">{editingId ? "Modify Request" : "Create Blood Request"}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label>Blood Group:</label>
          <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full p-2 border rounded">
            <option value="">Select</option>
            {bloodGroups.map((group) => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Units Required:</label>
          <input type="number" name="units" value={formData.units} onChange={handleChange} className="w-full p-2 border rounded" />
        </div>

        <div>
          <label>Required Date:</label>
          <input type="date" name="requiredDate" value={formData.requiredDate} onChange={handleChange} className="w-full p-2 border rounded" />
        </div>

        <div>
          <label>Purpose:</label>
          <textarea name="purpose" value={formData.purpose} onChange={handleChange} className="w-full p-2 border rounded" />
        </div>

        <button type="submit" className="bg-rose-500 text-white cursor-pointer px-4 py-2 rounded hover:bg-rose-600">
          {editingId ? "Modify Request" : "Create Request"}
        </button>
      </form>
      {editingId && (<button onClick={cancelEdit} type="submit" className="bg-red-500 text-white px-4 py-2 rounded w-36 cursor-pointer hover:bg-red-600 transition mt-4">
        Cancel
      </button>)}
      <ToastContainer />
    </div>
   </div> 
  );
}
