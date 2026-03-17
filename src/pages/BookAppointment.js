import React, { useState } from "react";
import apiClient from "../api/apiClient";
import { useNavigate } from "react-router-dom";

function BookAppointment() {
  var now = new Date();
  var currentDay = now.toISOString().split("T")[0];
  var hours = String(now.getHours()).padStart(2, "0");
  var minutes = String(now.getMinutes()).padStart(2, "0");

  var [date, setDate] = useState(currentDay);
  var [time, setTime] = useState(hours + ":" + minutes);
  var [loading, setLoading] = useState(false);
  var navigate = useNavigate();

  function makeTimeSlot(t) {
    var parts = t.split(":");
    var h = parseInt(parts[0]);
    var m = parseInt(parts[1]);
    var endM = m + 15;
    var endH = h;
    if (endM >= 60) {
      endH = h + 1;
      endM = endM - 60;
    }
    var start = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
    var end = String(endH).padStart(2, "0") + ":" + String(endM).padStart(2, "0");
    return start + "-" + end;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    var payload = {
      appointmentDate: date,
      timeSlot: makeTimeSlot(time)
    };

    apiClient.post("/appointments", payload)
      .then(function () {
        alert("Appointment Booked Successfully!");
        navigate("/appointments");
      })
      .catch(function (error) {
        var errData = error.response ? error.response.data : {};
        var msg = errData.error || errData.message || "Booking failed";
        alert("Booking Failed: " + msg);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  return (
    <div>
      <form className="book-form" onSubmit={handleSubmit}>
        <h2>Book Appointment</h2>
        <div className="form-group">
          <label>Preferred Date:</label>
          <input type="date" value={date} onChange={function (e) { setDate(e.target.value); }} required min={currentDay} className="form-input" />
        </div>
        <div className="form-group">
          <label>Preferred Time:</label>
          <input type="time" value={time} onChange={function (e) { setTime(e.target.value); }} required className="form-input" />
        </div>
        <button type="submit" disabled={loading} className="btn-blue">
          {loading ? "BOOKING..." : "BOOK APPOINTMENT"}
        </button>
      </form>
    </div>
  );
}

export default BookAppointment;
