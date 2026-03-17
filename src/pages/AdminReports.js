import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function AdminReports() {
  var [list, setList] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    Promise.all([
      apiClient.get("/admin/clinic"),
      apiClient.get("/admin/users")
    ])
      .then(function (results) {
        var clinicData = results[0].data.data || results[0].data;
        var usersData = results[1].data.data || results[1].data;

        var counts = clinicData.counts || {};
        var patients = 0;
        var doctors = 0;

        if (Array.isArray(usersData)) {
          patients = usersData.filter(function (u) { return u.role && u.role.toLowerCase() === "patient"; }).length;
          doctors = usersData.filter(function (u) { return u.role && u.role.toLowerCase() === "doctor"; }).length;
        }

        setList([
          { id: 1, type: "TOTAL PATIENTS", count: counts.patients || patients },
          { id: 2, type: "TOTAL DOCTORS", count: counts.doctors || doctors },
          { id: 3, type: "TODAY'S APPOINTMENTS", count: counts.todayAppointments || 0 }
        ]);
      })
      .catch(function (err) { console.log("Error:", err); })
      .finally(function () { setLoading(false); });
  }, []);

  return (
    <div>
      <h1>Clinic Reports</h1>
      <hr />
      {loading ? <p>Loading...</p> : (
        <div className="stats-row">
          {list.map(function (report) {
            return (
              <div key={report.id} className="stat-card">
                <p>{report.type}</p>
                <h1>{report.count}</h1>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminReports;
