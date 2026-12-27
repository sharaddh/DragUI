import API, { API_URL } from "./index";

// EMAIL LOGIN / REGISTER
export const loginAPI = (data) => API.post("/auth/login", data, { timeout: 90000 });
export const registerAPI = (data) => API.post("/auth/register", data, { timeout: 90000 });

// GOOGLE LOGIN
export const googleLogin = () => {
  window.location.href = `${API_URL}/auth/google`;
};

// GITHUB LOGIN
export const githubLogin = () => {
  window.location.href = `${API_URL}/auth/github`;
};
