import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('journal_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  register: async (data) => {
    const response = await axios.post(`${API_BASE}/auth/register`, data);
    return response.data;
  },
  
  login: async (data) => {
    const response = await axios.post(`${API_BASE}/auth/login`, data);
    return response.data;
  },
  
  getMe: async () => {
    const response = await axios.get(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  // Journals
  createJournal: async (data) => {
    const response = await axios.post(`${API_BASE}/journals`, data, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  getMyJournals: async () => {
    const response = await axios.get(`${API_BASE}/journals`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  getJournal: async (id) => {
    const response = await axios.get(`${API_BASE}/journals/${id}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  updateJournal: async (id, data) => {
    const response = await axios.put(`${API_BASE}/journals/${id}`, data, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  deleteJournal: async (id) => {
    const response = await axios.delete(`${API_BASE}/journals/${id}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  // Gallery
  getGallery: async () => {
    const response = await axios.get(`${API_BASE}/gallery`);
    return response.data;
  },
  
  getSharedJournal: async (shareLink) => {
    const response = await axios.get(`${API_BASE}/shared/${shareLink}`);
    return response.data;
  },
  
  // AI
  getAIAssist: async (data) => {
    const response = await axios.post(`${API_BASE}/ai/assist`, data, {
      headers: getAuthHeaders()
    });
    return response.data;
  },
  
  // Upload
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE}/upload/image`, formData, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
