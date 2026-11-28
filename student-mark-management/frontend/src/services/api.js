import axios from 'axios';

// Smart API configuration supporting Vite dev proxy, Live Server (127.0.0.1 / localhost), and LAN
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined') {
    // If running on Vite dev server (port 5173), use relative URL for Vite proxy
    if (window.location.port === '5173') {
      return '/api/v1/marks';
    }
    // Match current hostname (e.g. 127.0.0.1, localhost, or LAN IP) so browser never blocks host mismatch
    const host = window.location.hostname || 'localhost';
    return `http://${host}:8080/api/v1/marks`;
  }
  return 'http://localhost:8080/api/v1/marks';
};

const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const markService = {
  // Get all student marks
  getAllMarks: async () => {
    const response = await apiClient.get('');
    return response.data;
  },

  // Get a single student mark by ID
  getMarkById: async (studentId) => {
    const response = await apiClient.get(`/${studentId}`);
    return response.data;
  },

  // Create a new student mark record
  createMark: async (studentData) => {
    const response = await apiClient.post('', studentData);
    return response.data;
  },

  // Update an existing student mark record
  updateMark: async (studentId, studentData) => {
    const response = await apiClient.put(`/${studentId}`, studentData);
    return response.data;
  },

  // Delete a student mark record
  deleteMark: async (studentId) => {
    const response = await apiClient.delete(`/${studentId}`);
    return response.data;
  },

  // Get report: students with marks >= threshold
  getReportsByThreshold: async (minMarks = 75) => {
    const response = await apiClient.get('/reports/threshold', {
      params: { minMarks },
    });
    return response.data;
  },

  // Get report: students filtered by subject
  getReportsBySubject: async (subject) => {
    const response = await apiClient.get('/reports/subject', {
      params: { subject },
    });
    return response.data;
  },

  // Get report: top N scorers
  getTopScorers: async (limit = 5) => {
    const response = await apiClient.get('/reports/top', {
      params: { limit },
    });
    return response.data;
  },
};

export default apiClient;
