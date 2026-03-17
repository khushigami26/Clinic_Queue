import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function ReceptionistPage() {
  var [list, setList] = useState([]);
  var [loading, setLoading] = useState(false);
  var today = new Date().toISOString().split("T")[0];
  var [date, setDate] = useState(today);
  var [patientId, setPatientId] = useState("");
  var [bookingDate, setBookingDate] = useState(today);

  function load() {
    setLoading(true);
    apiClient.get("/queue?date=" + date)
      .then(function (res) {
        var result = res.data.data || res.data;
        setList(Array.isArray(result) ? result : []);
      })
      .catch(function () { setList([]); })
      .finally(function () { setLoading(false); });
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(function () { load(); }, [date]);

  function update(id, status) {
    apiClient.patch("/queue/" + id, { status: status })
      .then(function () {
        alert("Status updated!");
        load();
      })
      .catch(function (e) {
        var msg = e.response && e.response.data ? (e.response.data.error || e.response.data.message) : "Server error";
        alert("Update failed: " + msg);
      });
  }

  function handleBook(e) {
    e.preventDefault();
    var pid = parseInt(patientId);

    apiClient.post("/appointments", { appointmentDate: bookingDate, timeSlot: "09:00-09:15", userId: pid, patientId: pid })
      .then(function () {
        alert("Appointment Booked!");
        setPatientId("");
        load();
      })
      .catch(function () {
        alert("Booking failed");
      });
  }

  return (
    <div>
      <div className="flex-row">
        <div style={{ flex: 1 }}>
          <h3>Patient Manager</h3>
          <input type="date" value={date} onChange={function (e) { setDate(e.target.value); }} className="form-input mb-10" style={{ width: "auto" }} />

          {loading ? <p>Loading...</p> : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient Name</th>
                  <th>Status</th>
                  <th>Quick Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan="4" className="text-center" style={{ padding: "20px" }}>No patients found for this date.</td></tr>
                ) : list.map(function (i) {
                  var patientName = i.patientName || (i.appointment && i.appointment.patient && i.appointment.patient.name) || "Patient";
                  return (
                    <tr key={i.id}>
                      <td>#{i.tokenNumber}</td>
                      <td>{patientName}</td>
                      <td>
                        <span style={{ fontWeight: "bold", color: i.status === "in_progress" ? "blue" : "black" }}>
                          {i.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        {i.status === "waiting" && (
                          <>
                            <button className="btn-green" onClick={function () { update(i.id, "in-progress"); }}>IN-PROCESS</button>
                            <button className="btn-red" onClick={function () { update(i.id, "skipped"); }} style={{ marginLeft: "5px" }}>SKIP</button>
                          </>
                        )}
                        {i.status === "in_progress" && (
                          <button className="btn-blue" style={{ width: "auto" }} onClick={function () { update(i.id, "done"); }}>DONE</button>
                        )}
                        {(i.status === "done" || i.status === "skipped") && (
                          <span className="text-muted">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="booking-panel">
          <h3>Instant Booking</h3>
          <form onSubmit={handleBook}>
            <div className="form-group">
              <label>Patient System ID:</label>
              <input type="number" value={patientId} onChange={function (e) { setPatientId(e.target.value); }} required className="form-input" placeholder="Enter ID" />
            </div>
            <div className="form-group">
              <label>Service Date:</label>
              <input type="date" value={bookingDate} onChange={function (e) { setBookingDate(e.target.value); }} required className="form-input" />
            </div>
            <button type="submit" className="btn-green full-width" style={{ padding: "12px" }}>ADD TO QUEUE</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReceptionistPage;
