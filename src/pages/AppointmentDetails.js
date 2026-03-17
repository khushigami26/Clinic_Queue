import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../api/apiClient";

function AppointmentDetails() {
  var { id } = useParams();
  var [item, setItem] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    apiClient.get("/appointments/my")
      .then(function (res) {
        var data = res.data.data || res.data;
        var found = Array.isArray(data) ? data.find(function (a) { return a.id === parseInt(id); }) : null;
        setItem(found);
      })
      .catch(function (err) { console.log(err); })
      .finally(function () { setLoading(false); });
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!item) return <p>Not found.</p>;

  return (
    <div className="card-box">
      <h2>Appointment Details</h2>
      <p><b>Date:</b> {item.appointmentDate || item.date}</p>
      <p><b>Status:</b> {item.status}</p>
    </div>
  );
}

export default AppointmentDetails;
