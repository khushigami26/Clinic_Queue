import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointment from "./pages/BookAppointment";
import Appointments from "./pages/Appointment";
import AppointmentDetails from "./pages/AppointmentDetails";
import PatientPrescription from "./pages/PatientPrescription";
import PatientReport from "./pages/PatientReport";
import Doctor from "./pages/Doctor";
import Receptionist from "./pages/Receptionist";
import Admin from "./pages/Admin";
import UserPage from "./pages/UsersPage";
import AdminReports from "./pages/AdminReports";
import DoctorsList from "./pages/DoctorsList";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LoginPage />} />

            <Route path="/book" element={<ProtectedRoute allowedRoles={["Patient"]}><BookAppointment /></ProtectedRoute>} />
            <Route path="/appointments" element={<ProtectedRoute allowedRoles={["Patient", "Receptionist"]}><Appointments /></ProtectedRoute>} />
            <Route path="/appointments/:id" element={<ProtectedRoute allowedRoles={["Patient"]}><AppointmentDetails /></ProtectedRoute>} />
            <Route path="/prescriptions" element={<ProtectedRoute allowedRoles={["Patient", "Doctor"]}><PatientPrescription /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute allowedRoles={["Patient"]}><PatientReport /></ProtectedRoute>} />

            <Route path="/doctor/queue" element={<ProtectedRoute allowedRoles={["Doctor"]}><Doctor /></ProtectedRoute>} />
            <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRoles={["Doctor"]}><Doctor /></ProtectedRoute>} />

            <Route path="/receptionist/queue" element={<ProtectedRoute allowedRoles={["Receptionist"]}><Receptionist /></ProtectedRoute>} />
            <Route path="/receptionist/dashboard" element={<ProtectedRoute allowedRoles={["Receptionist"]}><Receptionist /></ProtectedRoute>} />

            <Route path="/admin/clinic" element={<ProtectedRoute allowedRoles={["Admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["Admin"]}><Admin /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["Admin"]}><UserPage /></ProtectedRoute>} />
            <Route path="/admin/doctors" element={<ProtectedRoute allowedRoles={["Admin"]}><DoctorsList /></ProtectedRoute>} />
            <Route path="/admin/create-user" element={<ProtectedRoute allowedRoles={["Admin"]}><UserPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminReports /></ProtectedRoute>} />

            <Route path="*" element={<LoginPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
