import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api';

export default function CreateEvent() {
  const [form, setForm] = useState({
    title: '', date: '', location: '', category: 'other', capacity: 1, description: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      await createEvent({ ...form, capacity: Number(form.capacity) });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: 16, maxWidth: 500 }}>
      <h1>Create Event</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div><label>Title</label><br />
        <input name="title" value={form.title} onChange={handleChange} required minLength={3} /></div>
      <div><label>Date (future)</label><br />
        <input type="datetime-local" name="date" value={form.date} onChange={handleChange} required /></div>
      <div><label>Location</label><br />
        <input name="location" value={form.location} onChange={handleChange} required /></div>
      <div><label>Category</label><br />
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="workshop">Workshop</option>
          <option value="meetup">Meetup</option>
          <option value="class">Class</option>
          <option value="other">Other</option>
        </select></div>
      <div><label>Capacity</label><br />
        <input type="number" name="capacity" value={form.capacity} onChange={handleChange} min={1} required /></div>
      <div><label>Description</label><br />
        <textarea name="description" value={form.description} onChange={handleChange} /></div>
      <button type="submit">Create</button>
    </form>
  );
}
