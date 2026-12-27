import axios from "axios";

const api = axios.create({
  timeout: 90000,
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
});

api.interceptors.request.use(
  (config) => {

    const token =
      localStorage.getItem(
        "adminToken"
      );

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }

    return config;

  }
);

export default api;
