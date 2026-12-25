import axios from "axios";
import { API_BASE } from "../utils/config.js";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

export async function getManifest(component) {
  const res = await api.get(`/registry/manifest/${encodeURIComponent(component)}`);
  return res.data;
}

export async function searchComponents(query) {
  const res = await api.get("/search", {
    params: { q: query },
  });
  return res.data;
}

export async function getLatestVersion(component) {
  const res = await api.get(`/registry/version/${encodeURIComponent(component)}`);
  return res.data;
}

export async function getRegistry() {
  const res = await api.get("/registry");
  return res.data;
}

export default api;
