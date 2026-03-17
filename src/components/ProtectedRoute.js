import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute(props) {
  var { user } = useAuth();

  if (!user) return <Navigate to="/" />;

  var userRole = user.role ? user.role.toLowerCase() : "";
  var allowed = props.allowedRoles.map(function (r) { return r.toLowerCase(); });

  if (!allowed.includes(userRole)) return <Navigate to="/" />;

  return props.children;
}

export default ProtectedRoute;
