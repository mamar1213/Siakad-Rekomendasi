import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const schedulingAPI = {
  getPendingMataKuliah: () => 
    api.get('/scheduling/mata-kuliah/pending'),
  
  getRecommendations: (mataKuliahId) => 
    api.get(`/scheduling/recommendations/${mataKuliahId}`),
  
  acceptRecommendation: (recommendation) => 
    api.post('/scheduling/recommendations/accept', { recommendation }),
  
  rejectRecommendation: (recommendation) => 
    api.post('/scheduling/recommendations/reject', { recommendation }),
};

export default api;