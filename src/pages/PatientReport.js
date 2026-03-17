import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function Reports() {
  var [list, setList] = useState([]);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState(null);

  useEffect(function () {
    apiClient.get("/reports/my")
      .then(function (res) {
        var data = res.data.data || res.data;
        setList(Array.isArray(data) ? data : []);
      })
      .catch(function () {
        setError("Could'nt load reports");
      })
      .finally(function () { setLoading(false); });
  }, []);

  return (
    <div>
      <h1>My Medical Reports</h1>
      <hr />
      {loading ? <p>Loading...</p> : error ? <p className="error-msg">{error}</p> : list.length === 0 ? <p>No reports found.</p> : (
        list.map(function (r) {
          return (
            <div key={r.id} className="card-box">
              <p><b>Date:</b> {r.appointmentDate || r.date}</p>
              <p><b>Diagnosis:</b> {r.diagnosis}</p>
              <p><b>Remarks:</b> {r.remarks}</p>
            </div>
          );
        })
      )}
    </div>
  );
}

export default Reports;
