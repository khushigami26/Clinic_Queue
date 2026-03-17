import React, { useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  var [email, setEmail] = useState("");
  var [password, setPassword] = useState("");
  var [msg, setMsg] = useState("");
  var [loading, setLoading] = useState(false);

  var { user, login } = useAuth();
  var navigate = useNavigate();

  useEffect(function () {
    if (user) {
      var role = user.role ? user.role.toLowerCase() : "";
      if (role === "admin") navigate("/admin/clinic");
      else if (role === "doctor") navigate("/doctor/queue");
      else if (role === "receptionist") navigate("/receptionist/queue");
      else navigate("/appointments");
    }
  }, [user, navigate]);

  if (user) return null;

  function handleLogin(e) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    apiClient.post("/auth/login", { email: email, password: password })
      .then(function (res) {
        var data = res.data;
        login(data.user || data, data.token);
      })
      .catch(function () {
        setMsg("Wrong email or password!");
      })
      .finally(function () {
        setLoading(false);
      });
  }

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h1>LOGIN</h1>
        <hr />
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email Address:</label>
            <input
              type="email"
              value={email}
              onChange={function (e) { setEmail(e.target.value); }}
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={function (e) { setPassword(e.target.value); }}
              required
              className="form-input"
            />
          </div>
          {msg && <p className="error-msg">{msg}</p>}
          <button type="submit" disabled={loading} className="btn-blue">
            {loading ? "Please wait..." : "LOGIN NOW"}
          </button>
        </form>
        <p style={{ marginTop: "20px", fontSize: "10px", textAlign: "center" }}>
          ClinicFlow Management
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
