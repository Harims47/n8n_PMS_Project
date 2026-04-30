import axios from 'axios';

//const API_BASE_URL = 'http://localhost:8000/api';
const API_BASE_URL = 'https://n8n-pms-project.onrender.com//api';

export const api = {
  getProjects: async () => {
    return axios.get(`${API_BASE_URL}/projects`);
  },

  getProject: async (id) => {
    return axios.get(`${API_BASE_URL}/projects/${id}`);
  },

  createProject: async (payload) => {
    return axios.post(`${API_BASE_URL}/projects`, payload);
  },

  getProjectFiles: async (projectId) => {
    return axios.get(`${API_BASE_URL}/projects/${projectId}/files`);
  },

  uploadFile: async (projectId, projectName, subfolderId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectName', projectName);
    formData.append('subfolderId', subfolderId);
    return axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
