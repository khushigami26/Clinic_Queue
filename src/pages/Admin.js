import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function AdminClinicInfo() {
  var [data, setData] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    apiClient.get("/admin/clinic")
      .then(function (res) {
        setData(res.data.data || res.data);
      })
      .catch(function (err) {
        console.log("Error:", err);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading info...</p>;
  if (!data) return <p>Unable to load  info.</p>;

  return (
    <div>
      <h1>Clinic Dashboard</h1>
      <p>Active insights for <b>{data.clinicName || data.name || "Your Clinic"}</b></p>

      <div className="card-box" style={{ maxWidth: "450px", marginTop: "40px" }}>
        <h3>Clinic Information</h3>
        <hr />
        <p style={{ marginTop: "15px" }}><b>Operating Name:</b> {data.clinicName || data.name || "N/A"}</p>
        <p><b>Registration Code:</b> {data.clinicCode || data.code || "N/A"}</p>
        <p><b>System Status:</b> <span style={{ color: "green", fontWeight: "bold" }}>ACTIVE</span></p>
      </div>
    </div>
  );
}

export default AdminClinicInfo;
