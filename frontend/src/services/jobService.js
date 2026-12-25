import api from './api.js';

export const getJobs = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );
  const { data } = await api.get('/jobs', { params: cleanParams });
  return data.data;
};

export const getJobById = async (id) => {
  const { data } = await api.get(`/jobs/${id}`);
  return data.data.job;
};

export const createJob = async (payload) => {
  const { data } = await api.post('/jobs', payload);
  return data.data.job;
};

export const updateJob = async (id, payload) => {
  const { data } = await api.patch(`/jobs/${id}`, payload);
  return data.data.job;
};

export const deleteJob = async (id) => {
  const { data } = await api.delete(`/jobs/${id}`);
  return data.data;
};
