import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

function AppointmentManagement() {
  var [list, setList] = useState([]);
  var [loading, setLoading] = useState(true);
  var { user } = useAuth();

  var today = new Date().toISOString().split("T")[0];
  var role = (user.role || "").toLowerCase();
  var isReceptionist = role === "receptionist";
  var isAdmin = role === "admin";

  function loadData() {
    setLoading(true);

    var endpoint = "/appointments/my";
    if (isReceptionist) endpoint = "/queue?date=" + today;
    if (isAdmin) endpoint = "/admin/users";

    apiClient.get(endpoint)
      .then(function (res) {
        var data = res.data.data || res.data;
        if (Array.isArray(data)) setList(data);
        else setList([]);
      })
      .catch(function () {
        setList([]);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(function () { loadData(); }, [role]);

  function handleAction(id, status) {
    if (!window.confirm("Set status to " + status.toUpperCase() + "?")) return;

    apiClient.patch("/queue/" + id, { status: status })
      .then(function () {
        alert("Status Updated!");
        loadData();
      })
      .catch(function () {
        alert("Update failed!");
      });
  }

  function getStatusBadge(status) {
    var s = status || "pending";
    var cls = "badge ";
    if (s === "done") cls += "badge-done";
    else if (s === "cancelled") cls += "badge-cancelled";
    else if (s === "in_progress") cls += "badge-progress";
    else cls += "badge-waiting";
    return cls;
  }

  return (
    <div>
      <h1>{isReceptionist ? "Clinic Appointment Desk" : isAdmin ? "Admin User Manager" : "My Appointments"}</h1>
      <p className="text-muted">Showing {list.length} records</p>

      {loading ? <p>Loading...</p> : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Patient / Subject</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr><td colSpan="4" className="text-center" style={{ padding: "30px" }}><b>No records found.</b></td></tr>
            ) : list.map(function (item) {
              return (
                <tr key={item.id}>
                  <td>{item.date || item.appointmentDate || item.queueDate || "-"}</td>
                  <td>
                    {isReceptionist || isAdmin ? (
                      <b>{item.patientName || (item.appointment && item.appointment.patient && item.appointment.patient.name) || item.name || "Patient"}</b>
                    ) : (
                      <span>Token: <b>#{item.tokenNumber || (item.queueEntry && item.queueEntry.tokenNumber) || item.id}</b></span>
                    )}
                  </td>
                  <td>
                    <span className={getStatusBadge(item.status)}>
                      {(item.status || "PENDING").toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {isReceptionist || isAdmin ? (
                      <select value={item.status} onChange={function (e) { handleAction(item.id, e.target.value); }} className="form-input" style={{ width: "auto", padding: "5px" }}>
                        <option value="pending">Pending</option>
                        <option value="in-progress">Check-In</option>
                        <option value="done">Complete</option>
                        <option value="cancelled">Cancel</option>
                        <option value="skipped">Skip</option>
                      </select>
                    ) : (
                      item.status !== "cancelled" && item.status !== "done" && (
                        <button className="btn-red" onClick={function () { handleAction(item.id, "cancelled"); }}>
                          Cancel Booking
                        </button>
                      )
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AppointmentManagement;
