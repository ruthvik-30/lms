import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh token on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/auth/token/refresh/`, { refresh });
          localStorage.setItem('access_token', data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  me: () => api.get('/auth/me/'),
};

// ── Courses ───────────────────────────────────────────
export const coursesAPI = {
  list: () => api.get('/courses/'),
  mine: () => api.get('/courses/mine/'),
  get: (id) => api.get(`/courses/${id}/`),
  create: (data) => api.post('/courses/create/', data),
  update: (id, data) => api.patch(`/courses/${id}/`, data),
  delete: (id) => api.delete(`/courses/${id}/`),
  enroll: (id) => api.post(`/courses/${id}/enroll/`),
  unenroll: (id) => api.delete(`/courses/${id}/enroll/`),
};

// ── Chapters ──────────────────────────────────────────
export const chaptersAPI = {
  list: (courseId) => api.get(`/courses/${courseId}/chapters/`),
  get: (courseId, chapterId) => api.get(`/courses/${courseId}/chapters/${chapterId}/`),
  create: (courseId, data) => api.post(`/courses/${courseId}/chapters/`, data),
  update: (courseId, chapterId, data) => api.patch(`/courses/${courseId}/chapters/${chapterId}/`, data),
  delete: (courseId, chapterId) => api.delete(`/courses/${courseId}/chapters/${chapterId}/`),
};

export default api;
