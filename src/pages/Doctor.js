import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function DoctorPage() {
  var [queue, setQueue] = useState([]);
  var [loading, setLoading] = useState(true);
  var [selected, setSelected] = useState(null);
  var [mode, setMode] = useState("add");
  var [medicine, setMedicine] = useState("");
  var [diagnosis, setDiagnosis] = useState("");

  function loadQueue() {
    apiClient.get("/doctor/queue")
      .then(function (res) {
        var result = res.data.data || res.data;
        setQueue(Array.isArray(result) ? result : []);
      })
      .catch(function (err) { console.log(err); })
      .finally(function () { setLoading(false); });
  }

  useEffect(function () { loadQueue(); }, []);

  function buildMedicines(text) {
    var lines = text.split("\n").filter(function (line) { return line.trim() !== ""; });
    if (lines.length === 0) {
      return [{ name: text, dosage: "As prescribed", duration: "As needed" }];
    }
    return lines.map(function (line) {
      return { name: line.trim(), dosage: "As prescribed", duration: "As needed" };
    });
  }

  function handleAdd(e) {
    e.preventDefault();
    var aptId = selected.appointmentId;

    apiClient.post("/prescriptions/" + aptId, { medicines: buildMedicines(medicine), notes: "" })
      .then(function () {
        return apiClient.post("/reports/" + aptId, { diagnosis: diagnosis, testRecommended: "", remarks: "" });
      })
      .then(function () {
        alert("Treatment Saved!");
        setMedicine("");
        setDiagnosis("");
        setSelected(null);
        loadQueue();
      })
      .catch(function (err) {
        var msg = err.response && err.response.data ? (err.response.data.error || err.response.data.message) : "Failed to save";
        alert("Error: " + msg);
      });
  }

  function handleEdit(e) {
    e.preventDefault();

    apiClient.post("/prescriptions/" + selected.appointmentId, { medicines: buildMedicines(medicine), notes: "Updated" })
      .then(function () {
        alert("Treatment Updated!");
        setMedicine("");
        setDiagnosis("");
        setSelected(null);
        loadQueue();
      })
      .catch(function (err) {
        var msg = err.response && err.response.data ? err.response.data.error : "Update failed";
        alert("Error: " + msg);
      });
  }

  function handleDelete(patient) {
    if (!window.confirm("Delete records for " + patient.patientName + "?")) return;

    apiClient.delete("/prescriptions/" + patient.appointmentId)
      .catch(function () { })
      .then(function () {
        return apiClient.delete("/reports/" + patient.appointmentId).catch(function () { });
      })
      .then(function () {
        alert("Records Deleted!");
        setSelected(null);
        loadQueue();
      });
  }

  function selectForAdd(patient) {
    if (patient.status === "waiting") {
      alert("This patient is in waiting");
      return;
    }
    setSelected(patient);
    setMode("add");
    setMedicine("");
    setDiagnosis("");
  }

  function selectForEdit(patient) {
    setSelected(patient);
    setMode("edit");
    setMedicine("Loading...");
    setDiagnosis("Loading...");

    apiClient.get("/prescriptions/" + patient.appointmentId)
      .then(function (res) {
        var data = res.data.data || res.data;
        if (data && data.medicines) {
          if (Array.isArray(data.medicines)) {
            setMedicine(data.medicines.map(function (m) { return m.name || m; }).join("\n"));
          } else {
            setMedicine(data.medicines);
          }
        } else {
          setMedicine("");
        }
      })
      .catch(function () { setMedicine(""); });

    apiClient.get("/reports/" + patient.appointmentId)
      .then(function (res) {
        var data = res.data.data || res.data;
        setDiagnosis(data && data.diagnosis ? data.diagnosis : "");
      })
      .catch(function () { setDiagnosis(""); });
  }

  function getStatusClass(status) {
    if (status === "in_progress") return "badge badge-progress";
    if (status === "done") return "badge badge-done";
    return "badge badge-waiting";
  }

  return (
    <div>
      <h3>Today's Patient Queue</h3>

      {loading ? <p>Loading...</p> : queue.length === 0 ? <p>No patients in queue.</p> : (
        <table className="data-table" style={{ marginBottom: "30px" }}>
          <thead>
            <tr>
              <th>Token</th>
              <th>Patient Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.map(function (q) {
              var isWaiting = q.status === "waiting";
              var isSelected = selected && selected.appointmentId === q.appointmentId;
              return (
                <tr key={q.appointmentId} style={{ background: isSelected ? "#e2e8f0" : "white" }}>
                  <td>#{q.tokenNumber}</td>
                  <td><b>{q.patientName}</b></td>
                  <td><span className={getStatusClass(q.status)}>{(q.status || "waiting").toUpperCase()}</span></td>
                  <td>
                    <div className="action-buttons">
                      <button className={"btn-small " + (isWaiting ? "btn-disabled" : "")} style={{ background: isWaiting ? "" : "#38a169" }} disabled={isWaiting} onClick={function () { selectForAdd(q); }}>Add</button>
                      <button className={"btn-small " + (isWaiting ? "btn-disabled" : "")} style={{ background: isWaiting ? "" : "#3182ce" }} disabled={isWaiting} onClick={function () { selectForEdit(q); }}>Edit</button>
                      <button className="btn-small" style={{ background: "#e53e3e" }} onClick={function () { handleDelete(q); }}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {selected && (
        <div className="card-box">
          <h2>Patient: {selected.patientName}</h2>
          <p>Token: #{selected.tokenNumber} | Mode: <b style={{ color: mode === "add" ? "green" : "blue" }}>{mode === "add" ? "NEW ENTRY" : "EDITING"}</b></p>
          <hr />
          <form onSubmit={mode === "add" ? handleAdd : handleEdit}>
            <div className="mb-15">
              <label><b>Diagnosis:</b></label><br />
              <input value={diagnosis} onChange={function (e) { setDiagnosis(e.target.value); }} required placeholder="Enter diagnosis..." className="form-input" />
            </div>
            <div className="mb-15">
              <label><b>Medicines:</b> <span className="text-muted">(one per line)</span></label><br />
              <textarea value={medicine} onChange={function (e) { setMedicine(e.target.value); }} required placeholder="Enter medicine name" className="form-input" style={{ height: "100px" }} />
            </div>
            <button type="submit" className="btn-blue" style={{ background: mode === "add" ? "green" : "blue" }}>
              {mode === "add" ? "SUBMIT TREATMENT" : "UPDATE TREATMENT"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default DoctorPage;
