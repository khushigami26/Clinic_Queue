import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function DoctorsList() {
  var [list, setList] = useState([]);
  var [name, setName] = useState("");
  var [email, setEmail] = useState("");
  var [password, setPassword] = useState("");
  var [editId, setEditId] = useState(null);

  function load() {
    apiClient.get("/admin/users").then(function (res) {
      var result = res.data.data || res.data;
      var doctors = (Array.isArray(result) ? result : []).filter(function (u) {
        return u.role && u.role.toLowerCase() === "doctor";
      });
      setList(doctors);
    });
  }

  useEffect(function () { load(); }, []);

  function handleSubmit(e) {
    e.preventDefault();
    var payload = { name: name, email: email, password: password, role: "doctor" };

    if (editId) {
      apiClient.patch("/admin/users/" + editId, payload)
        .then(function () { alert("Doctor Updated!"); resetForm(); load(); })
        .catch(function (err) { alert("Failed: " + JSON.stringify(err.response ? err.response.data : err.message)); });
    } else {
      apiClient.post("/admin/users", payload)
        .then(function () { alert("Doctor Added!"); resetForm(); load(); })
        .catch(function (err) { alert("Failed: " + JSON.stringify(err.response ? err.response.data : err.message)); });
    }
  }

  function handleDelete(id) {
    if (!window.confirm("Delete this record?")) return;
    apiClient.delete("/admin/users/" + id)
      .then(function () { alert("Doctor Deleted!"); load(); })
      .catch(function () { alert("Delete failed."); });
  }

  function handleEditClick(u) {
    setEditId(u.id || u.userId);
    setName(u.name);
    setEmail(u.email);
  }

  function resetForm() {
    setEditId(null);
    setName("");
    setEmail("");
    setPassword("");
  }

  return (
    <div>
      <h2>{editId ? "Edit Doctor" : "Register New Doctor"}</h2>
      <form onSubmit={handleSubmit} className={"form-box " + (editId ? "edit-bg" : "")}>
        <div className="form-group">
          <label>Doctor Name:</label>
          <input value={name} onChange={function (e) { setName(e.target.value); }} required className="form-input" />
        </div>
        <div className="form-group">
          <label>Email:</label>
          <input type="email" value={email} onChange={function (e) { setEmail(e.target.value); }} required className="form-input" />
        </div>
        <div className="form-group">
          <label>Password:</label>
          <input type="password" value={password} onChange={function (e) { setPassword(e.target.value); }} required={!editId} placeholder="Enter Password" className="form-input" />
        </div>
        <button type="submit" className="btn-blue" style={{ background: editId ? "orange" : "blue" }}>
          {editId ? "UPDATE DOCTOR" : "SAVE DOCTOR"}
        </button>
        {editId && <button type="button" onClick={resetForm} style={{ width: "100%", marginTop: "10px", padding: "5px" }}>Cancel</button>}
      </form>

      <h3 style={{ marginTop: "30px" }}>Doctors List</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map(function (u) {
            var uid = u.id || u.userId;
            return (
              <tr key={uid}>
                <td>{uid}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <button className="btn-small" style={{ background: "#4CAF50", marginRight: "5px" }} onClick={function () { handleEditClick(u); }}>Edit</button>
                  <button className="btn-small" style={{ background: "#f44336" }} onClick={function () { handleDelete(uid); }}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default DoctorsList;
