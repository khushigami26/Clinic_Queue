import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Layout(props) {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return <>{props.children}</>;

  var role = user.role ? user.role.toLowerCase() : "";

  var menu = [];

  if (role === "patient") {
    menu = [
      { name: "Book Appointment", link: "/book" },
      { name: "My Appointments", link: "/appointments" },
      { name: "Prescriptions", link: "/prescriptions" },
    ];
  } else if (role === "doctor") {
    menu = [
      { name: "Doctor Queue", link: "/doctor/queue" },
      { name: "Prescriptions", link: "/prescriptions" },
    ];
  } else if (role === "receptionist") {
    menu = [
      { name: "Patient Queue", link: "/receptionist/queue" },
      { name: "Appointments", link: "/appointments" },
    ];
  } else if (role === "admin") {
    menu = [
      { name: "Clinic Dashboard", link: "/admin/clinic" },
      { name: "Users", link: "/admin/users" },
      { name: "Doctors List", link: "/admin/doctors" },
      { name: "Reports", link: "/admin/reports" },
    ];
  }

  return (
    <div className="main-layout">
      <div className="sidebar">
        <h2>Dashboard</h2>
        <ul>
          {menu.map(function (item) {
            var isActive = location.pathname === item.link;
            return (
              <li key={item.name}>
                <Link to={item.link} className={isActive ? "active" : ""}>
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="sidebar-footer">
          <p>
            <b>{user.name}</b>
            <br />
            {user.role}
          </p>
          <button className="btn-logout" onClick={logout}>
            LOGOUT
          </button>
        </div>
      </div>
      <div className="main-content">{props.children}</div>
    </div>
  );
}

export default Layout;
