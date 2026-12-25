import API from "./index";

export const getComponents = () => API.get("/registry");

export const createComponent = (data) => API.post("/components", data);

export const getComponent = (id) => API.get(`/components/${id}`);
