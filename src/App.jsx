import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import DonorDashboard from "./pages/Donor/DonorDashboard";
import HospitalDashboard from "./pages/Hospital/HospitalDashboard";
import RecipientDashboard from "./pages/Recipient/RecipientDashboard";
import LandingPage from "./pages/LandingPage";
import BloodInventory from "./pages/Admin/BloodInventory";
import ManageDonors from "./pages/Admin/ManageDonors";
import ManageHospitals from "./pages/Admin/ManageHospitals";
import ManageBloodRequests from "./pages/Admin/ManageBloodRequests";
import { Toaster } from "@/components/ui/sonner"; 
import ManageRecipients from "./pages/Admin/ManageRecipients";
import CreateRequest from "./pages/Hospital/CreateRequest";
import RequestHistory from "./pages/Hospital/RequestHistory";
import RequestHistoryRecipient from "./pages/Recipient/RequestHistoryRecipient";
import InventoryView from "./pages/Hospital/InventoryView";
import RequestBloodForm from "./pages/Recipient/RequestBloodForm";
import AddDonation from "./pages/Admin/AddDonation";
import DonationsView from "./pages/Donor/DonationsView";
import AppointmentsView from "./pages/Donor/AppointmentsView";
import ManageDonationRequests from "./pages/Admin/ManageDonationRequests";
import EditRequest from "./pages/Donor/EditRequest";

const ProtectedRoute = ({ children, role }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");
  if (!token || userRole !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/hospital/dashboard" element={<ProtectedRoute role="hospital"><HospitalDashboard /></ProtectedRoute>} />
      <Route path="/donor/dashboard" element={<ProtectedRoute role="donor"><DonorDashboard /></ProtectedRoute>} />
      <Route path="/recipient/dashboard" element={<ProtectedRoute role="recipient"><RecipientDashboard /></ProtectedRoute>} />
      <Route path="/admin/donations" element={<ProtectedRoute role="admin"><BloodInventory /></ProtectedRoute>} />
      <Route path="/admin/donors" element={<ProtectedRoute role="admin"><ManageDonors /></ProtectedRoute>} />
      <Route path="/admin/hospitals" element={<ProtectedRoute role="admin"><ManageHospitals /></ProtectedRoute>} />
      <Route path="/admin/requests" element={<ProtectedRoute role="admin"><ManageBloodRequests /></ProtectedRoute>} />
      <Route path="/admin/recipients" element={<ProtectedRoute role="admin"><ManageRecipients /></ProtectedRoute>} />
      <Route path="/hospital/create-request" element={<ProtectedRoute role="hospital"><CreateRequest /></ProtectedRoute>} />
      <Route path="/hospital/request-history" element={<ProtectedRoute role="hospital"><RequestHistory /></ProtectedRoute>} />
      <Route path="/hospital/inventory" element={<ProtectedRoute role="hospital"><InventoryView /></ProtectedRoute>} />
      <Route path="/recipient/request-blood" element={<ProtectedRoute role="recipient"><RequestBloodForm /></ProtectedRoute>} />
      <Route path="/recipient/request-history" element={<ProtectedRoute role="recipient"><RequestHistoryRecipient /></ProtectedRoute>} />
      <Route path="/admin/addDonation" element={<ProtectedRoute role="admin"><AddDonation /></ProtectedRoute>} />
      <Route path="/donor/donations" element={<ProtectedRoute role="donor"><DonationsView /></ProtectedRoute>} />
      <Route path="/donor/appointments" element={<ProtectedRoute role="donor"><AppointmentsView /></ProtectedRoute>} />
      <Route path="/admin/donation-requests" element={<ProtectedRoute role="admin"><ManageDonationRequests /></ProtectedRoute>} />
      <Route path="/donor/edit-request" element={<ProtectedRoute role="donor"><EditRequest /></ProtectedRoute>} />
    </Routes>
    <Toaster />
    </BrowserRouter>
  );
}

export default App;
