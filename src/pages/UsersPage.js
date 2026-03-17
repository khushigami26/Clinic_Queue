import React, { useEffect, useState } from "react";
import apiClient from "../api/apiClient";

function Users() {
  var [list, setList] = useState([]);
  var [name, setName] = useState("");
  var [email, setEmail] = useState("");
  var [password, setPassword] = useState("");
  var [role, setRole] = useState("doctor");
  var [editId, setEditId] = useState(null);

  function load() {
    apiClient.get("/admin/users").then(function (res) {
      var result = res.data.data || res.data;
      setList(Array.isArray(result) ? result : []);
    });
  }

  useEffect(function () { load(); }, []);

  function handleSubmit(e) {
    e.preventDefault();
    var payload = { name: name, email: email, password: password, role: role.toLowerCase() };

    if (editId) {
      apiClient.patch("/admin/users/" + editId, payload)
        .then(function () { alert("User Updated!"); resetForm(); load(); })
        .catch(function (err) { alert("Failed: " + JSON.stringify(err.response ? err.response.data : err.message)); });
    } else {
      apiClient.post("/admin/users", payload)
        .then(function () { alert("User Added!"); resetForm(); load(); })
        .catch(function (err) { alert("Failed: " + JSON.stringify(err.response ? err.response.data : err.message)); });
    }
  }

  function handleDelete(id) {
    if (!window.confirm("Delete this user?")) return;
    apiClient.delete("/admin/users/" + id)
      .then(function () { alert("User Deleted!"); load(); })
      .catch(function () { alert("Delete failed"); });
  }

  function handleEditClick(u) {
    setEditId(u.id || u.userId);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
  }

  function resetForm() {
    setEditId(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("doctor");
  }

  return (
    <div>
      <h2>{editId ? "Edit User" : "Add New User"}</h2>
      <form onSubmit={handleSubmit} className={"form-box " + (editId ? "edit-bg" : "")}>
        <div className="form-group">
          <label>Name:</label>
          <input value={name} onChange={function (e) { setName(e.target.value); }} required className="form-input" />
        </div>
        <div className="form-group">
          <label>Email:</label>
          <input type="email" value={email} onChange={function (e) { setEmail(e.target.value); }} required className="form-input" />
        </div>
        <div className="form-group">
          <label>Password:</label>
          <input type="password" value={password} onChange={function (e) { setPassword(e.target.value); }} required={!editId} placeholder="Password" className="form-input" />
        </div>
        <div className="form-group">
          <label>Role:</label>
          <select value={role} onChange={function (e) { setRole(e.target.value); }} className="form-input">
            <option value="doctor">Doctor</option>
            <option value="receptionist">Receptionist</option>
            <option value="patient">Patient</option>
          </select>
        </div>
        <button type="submit" className="btn-blue" style={{ background: editId ? "orange" : "blue" }}>
          {editId ? "SAVE CHANGES" : "REGISTER USER"}
        </button>
        {editId && <button type="button" onClick={resetForm} style={{ width: "100%", marginTop: "10px", padding: "5px" }}>Cancel</button>}
      </form>

      <h3 style={{ marginTop: "40px" }}>All Users</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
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
                <td>{u.role}</td>
                <td>
                  <button className="btn-small" style={{ background: "#4CAF50", marginRight: "5px" }} onClick={function () { handleEditClick(u); }}>Edit</button>
                  <button className="btn-small" style={{ background: "#f44336" }} onClick={function () { handleDelete(uid); }}>Delete</button>
                </td>
              </tr>
            );
          })}
          {list.length === 0 && <tr><td colSpan="5" className="text-center" style={{ padding: "20px" }}>No users found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default Users;
