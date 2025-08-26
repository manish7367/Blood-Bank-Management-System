import { useEffect, useState } from "react";

export default function InventoryView() {
  const [inventory, setInventory] = useState([]);
  const [filter, setFilter] = useState("");

  const fetchInventory = async () => {
    const res = await fetch("http://localhost:5000/api/hospital/inventory");
    const data = await res.json();
    setInventory(data);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const filtered = filter ? inventory.filter(item => item.bloodGroup === filter) : inventory;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-white p-6">
      <h2 className="text-2xl font-bold mb-4">Blood Inventory</h2>
      <select className="border mb-4 p-2" onChange={(e) => setFilter(e.target.value)}>
        <option value="">All</option>
        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
      </select>
      <div className="grid gap-4">
        {filtered.map(item => (
          <div key={item._id} className="bg-white p-4 rounded shadow">
            <p><strong>Blood Group:</strong> {item.bloodGroup}</p>
            <p><strong>Units Available:</strong> {item.totalUnits}</p>
          </div>
        ))}
      </div>
    </div>
  );
}