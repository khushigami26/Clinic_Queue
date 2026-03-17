import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

function Prescriptions() {
  var [list, setList] = useState([]);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState(null);
  var { user } = useAuth();
  var role = user && user.role ? user.role.toLowerCase() : "";

  function load() {
    setLoading(true);
    setError(null);

    var endpoint = role === "doctor" ? "/prescriptions" : "/prescriptions/my";

    apiClient.get(endpoint)
      .then(function (res) {
        var result = res.data.data || res.data;
        setList(Array.isArray(result) ? result : []);
      })
      .catch(function () {
        setError("you do not have access");
      })
      .finally(function () { setLoading(false); });
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(function () { load(); }, [role]);

  function handleDelete(id) {
    if (!window.confirm("Delete this record?")) return;
    apiClient.delete("/prescriptions/" + id)
      .then(function () { alert("Deleted!"); load(); })
      .catch(function () { alert("Delete failed."); });
  }

  return (
    <div>
      <h1>Prescriptions</h1>
      <hr />

      {loading ? <p>Loading...</p> : error ? (
        <p className="error-msg">{error}</p>
      ) : list.length === 0 ? (
        <p>No prescriptions found.</p>
      ) : (
        <table className="data-table mt-20">
          <thead>
            <tr>
              <th>Date</th>
              <th>Patient</th>
              <th>Medicines</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map(function (p) {
              var pid = p.id || p.appointmentId;
              return (
                <tr key={pid}>
                  <td>{p.appointmentDate || p.date || "-"}</td>
                  <td><b>{p.patientName || "Patient"}</b></td>
                  <td>
                    {Array.isArray(p.medicines) ? (
                      p.medicines.map(function (m, i) {
                        return <div key={i}>{m.name || m} {m.dosage && `- ${m.dosage}`} {m.duration && `(${m.duration})`}</div>;
                      })
                    ) : (
                      p.medicines || "No Prescription listed"
                    )}
                    {p.notes && <div className="text-muted" style={{ fontSize: "12px", marginTop: "5px" }}>Note: {p.notes}</div>}
                  </td>
                  <td>
                    {role === "doctor" && (
                      <button className="btn-small" style={{ background: "#f44336" }} onClick={function () { handleDelete(pid); }}>Delete</button>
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

export default Prescriptions;
