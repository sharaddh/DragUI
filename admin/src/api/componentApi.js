import api from "./axios";

// The admin UI searches and manages the full registry on one screen, so
// fetch every page (the API caps each page at 100) instead of only the
// first 20 records.
export const getComponents = async () => {
  const limit = 100;
  const first = await api.get("/components", { params: { page: 1, limit } });
  const firstData = first.data || {};
  const components = Array.isArray(firstData.components) ? [...firstData.components] : [];
  const totalPages = Number(firstData.pagination?.pages) || 1;

  if (totalPages > 1) {
    const requests = [];
    for (let page = 2; page <= totalPages; page += 1) {
      requests.push(api.get("/components", { params: { page, limit } }));
    }
    const responses = await Promise.all(requests);
    for (const response of responses) {
      const pageComponents = response.data?.components;
      if (Array.isArray(pageComponents)) components.push(...pageComponents);
    }
  }

  return { ...firstData, components };
};

export const getComponent = async (id) => {
  const res = await api.get(`/components/${id}`);
  return res.data;
};

export const createComponent = async (data) => {
  const res = await api.post("/components", data);
  return res.data;
};

export const updateComponent = async (id, data) => {
  const res = await api.put(`/components/${id}`, data);
  return res.data;
};

export const publishComponent = async (id) => {
  const res = await api.patch(`/components/${id}/publish`);
  return res.data;
};

export const archiveComponent = async (id) => {
  const res = await api.patch(`/components/${id}/archive`);
  return res.data;
};

export const deleteComponent = async (id) => {
  const res = await api.delete(`/components/${id}`);
  return res.data;
};

export const lockComponent = async (id) => {
  const res = await api.post(`/components/${id}/lock`);
  return res.data;
};

export const unlockComponent = async (id) => {
  const res = await api.post(`/components/${id}/unlock`);
  return res.data;
};
