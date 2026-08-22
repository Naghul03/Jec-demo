import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests to inject JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sentinel_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Intercept responses to handle 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('sentinel_token');
      localStorage.removeItem('sentinel_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  getMe: () => api.get('/auth/me'),
};

export const dashboardAPI = {
  getOverview: () => api.get('/dashboard/overview'),
};

export const eventsAPI = {
  getEvents: (severity = 'All', source = 'All') => api.get(`/events?severity=${severity}&source=${source}`),
};

export const sessionsAPI = {
  getSessions: () => api.get('/sessions'),
  getSessionDetail: (sessionId) => api.get(`/sessions/${sessionId}`),
  quarantineSession: (sessionId, notes) => api.post(`/sessions/${sessionId}/quarantine`, { notes }),
  terminateSession: (sessionId, notes) => api.post(`/sessions/${sessionId}/terminate`, { notes }),
};

export const riskAPI = {
  getRiskAnalysis: (sessionId) => api.get(`/risk/${sessionId}`),
};

export const deceptionAPI = {
  getScenarios: () => api.get('/deception/scenarios'),
  triggerScenario: (scenarioType, sessionId) => api.post(`/deception/trigger/${scenarioType}?session_id=${sessionId}`),
};

export const incidentsAPI = {
  getIncidents: () => api.get('/incidents'),
  getIncidentDetail: (incidentId) => api.get(`/incidents/${incidentId}`),
};

export const baselinesAPI = {
  getUsers: () => api.get('/users'),
  getUserBaseline: (userToken) => api.get(`/users/${userToken}/baseline`),
};

export const sourcesAPI = {
  getSources: () => api.get('/sources'),
};

export const simulationAPI = {
  start: () => api.post('/simulation/start'),
  pause: () => api.post('/simulation/pause'),
  reset: () => api.post('/simulation/reset'),
  triggerScenario: (scenarioName) => api.post(`/simulation/scenario/${scenarioName}`),
  getStatus: () => api.get('/simulation/status'),
};

export const reportsAPI = {
  generateReport: (sessionId) => api.get(`/reports/generate/${sessionId}`),
};

export default api;
