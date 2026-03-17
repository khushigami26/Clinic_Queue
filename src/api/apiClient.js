import axios from "axios";

var apiClient = axios.create({
  baseURL: "https://cmsback.sampaarsh.cloud"
});

apiClient.interceptors.request.use(function (config) {
  var token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

export default apiClient;
