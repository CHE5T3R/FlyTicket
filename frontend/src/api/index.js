import api from './client';

export const getCities = () => api.get('/api/cities').then((r) => r.data);

export const searchFlights = (params) =>
  api.get('/api/flights', { params }).then((r) => r.data);

export const getFlight = (id) => api.get(`/api/flights/${id}`).then((r) => r.data);

export const createFlight = (data, token) =>
  api
    .post('/api/flights', data, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => r.data);

export const updateFlight = (id, data, token) =>
  api
    .put(`/api/flights/${id}`, data, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => r.data);

export const deleteFlight = (id, token) =>
  api
    .delete(`/api/flights/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => r.data);

export const purchaseTicket = (data) =>
  api
    .post('/api/tickets', data, {
      headers: { 'Content-Type': 'application/json' },
    })
    .then((r) => r.data);

export const adminLogin = (credentials) =>
  api.post('/api/admin/login', credentials).then((r) => r.data);
