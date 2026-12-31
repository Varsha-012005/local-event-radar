import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getEvents = (category) =>
  api.get('/events', { params: category ? { category } : {} }).then(r => r.data);

export const getEvent = (id) => api.get(`/events/${id}`).then(r => r.data);

export const createEvent = (data) => api.post('/events', data).then(r => r.data);

export const rsvpEvent = (id, email) =>
  api.post(`/events/${id}/rsvp`, { email }).then(r => r.data);

export const cancelRsvp = (id, email) =>
  api.delete(`/events/${id}/rsvp`, { data: { email } }).then(r => r.data);

export const deleteEvent = (id) => api.delete(`/events/${id}`).then(r => r.data);
