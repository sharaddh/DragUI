import api from "./axios";

export const getPopularComponents = async () => {
  const res = await api.get("/marketplace/popular");
  return res.data;
};

export const getMarketplaceProjects = async () => {
  const res = await api.get("/projects/marketplace");
  return res.data;
};
