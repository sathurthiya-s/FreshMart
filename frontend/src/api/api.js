import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// ================= TOKEN ATTACHMENT =================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ================= GLOBAL ERROR HANDLING =================
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Unauthorized - Please login again");

      // Optional auto logout
      // localStorage.clear();
      // window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default API;