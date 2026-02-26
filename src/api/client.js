/**
 * API client – replaces Base44 SDK. Uses configurable REST backend.
 * Set VITE_API_URL in .env (e.g. /api or https://your-api.com).
 */
import { appParams } from '@/lib/app-params';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${BASE_URL.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(appParams.token ? { Authorization: `Bearer ${appParams.token}` } : {}),
    ...(appParams.appId ? { 'X-App-Id': appParams.appId } : {}),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = new Error(res.statusText || 'Request failed');
    err.status = res.status;
    try {
      err.data = await res.json();
    } catch {
      err.data = { message: await res.text() };
    }
    throw err;
  }
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

function asArray(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && Array.isArray(data.data)) return data.data;
  return [];
}

function buildQuery(params, sort, limit) {
  const search = new URLSearchParams();
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      if (v != null && v !== '') search.set(k, String(v));
    });
  }
  if (sort) search.set('sort', sort);
  if (limit != null) search.set('limit', String(limit));
  const q = search.toString();
  return q ? `?${q}` : '';
}

function createEntity(name) {
  return {
    async list(sort, limit) {
      const q = buildQuery({}, sort, limit);
      const data = await request(`/entities/${name}${q}`);
      return asArray(data);
    },
    async filter(filters = {}, sort, limit) {
      const q = buildQuery(filters, sort, limit);
      const data = await request(`/entities/${name}${q}`);
      return asArray(data);
    },
    async create(data) {
      return request(`/entities/${name}`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async update(id, data) {
      return request(`/entities/${name}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    async delete(id) {
      return request(`/entities/${name}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    },
  };
}

export const api = {
  auth: {
    async me() {
      return request('/auth/me');
    },
    logout(redirectUrl) {
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('app_access_token');
          localStorage.removeItem('access_token');
          localStorage.removeItem('token');
        } catch (_) {}
        if (redirectUrl) {
          const loginUrl = import.meta.env.VITE_LOGIN_URL || '/login';
          window.location.href = `${loginUrl}?redirect=${encodeURIComponent(redirectUrl)}`;
        }
      }
    },
    redirectToLogin(currentUrl) {
      if (typeof window !== 'undefined') {
        const loginUrl = import.meta.env.VITE_LOGIN_URL || '/login';
        window.location.href = `${loginUrl}?redirect=${encodeURIComponent(currentUrl || window.location.href)}`;
      }
    },
  },
  entities: {
    Booking: createEntity('Booking'),
    Box: createEntity('Box'),
    User: createEntity('User'),
    Personal: createEntity('Personal'),
    PlantaoShift: createEntity('PlantaoShift'),
    PersonalReview: createEntity('PersonalReview'),
    SupportTicket: createEntity('SupportTicket'),
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        const formData = new FormData();
        formData.append('file', file);
        const url = `${BASE_URL.replace(/\/$/, '')}/upload`;
        const headers = {};
        if (appParams.token) headers.Authorization = `Bearer ${appParams.token}`;
        if (appParams.appId) headers['X-App-Id'] = appParams.appId;
        const res = await fetch(url, { method: 'POST', body: formData, headers });
        if (!res.ok) throw new Error('Upload failed');
        const data = await res.json();
        return { file_url: data.file_url || data.url || URL.createObjectURL(file) };
      },
    },
  },
  appLogs: {
    logUserInApp(_pageName) {
      return Promise.resolve();
    },
  },
  async getPublicSettings(appId) {
    const url = `${BASE_URL.replace(/\/$/, '')}/apps/public/public-settings/by-id/${encodeURIComponent(appId)}`;
    const headers = { ...(appParams.token ? { Authorization: `Bearer ${appParams.token}` } : {}), ...(appParams.appId ? { 'X-App-Id': appParams.appId } : {}) };
    const res = await fetch(url, { headers });
    if (!res.ok) {
      const err = new Error(res.statusText || 'Request failed');
      err.status = res.status;
      try {
        err.data = await res.json();
      } catch {
        err.data = { message: await res.text() };
      }
      throw err;
    }
    return res.json();
  },
};

export default api;
