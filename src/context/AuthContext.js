import React from "react";
import { createContext, useContext, useState, useEffect } from "react";

var AuthContext = createContext(null);

function AuthProvider(props) {
  var [user, setUser] = useState(null);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    var storedUser = localStorage.getItem("user");
    var token = localStorage.getItem("authToken");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  function login(userData, token) {
    localStorage.setItem("authToken", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/";
  }

  return (
    <AuthContext.Provider value={{ user: user, login: login, logout: logout, loading: loading }}>
      {!loading && props.children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

export { AuthProvider, useAuth };
