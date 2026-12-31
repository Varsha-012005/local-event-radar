import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, rsvpEvent, cancelRsvp, deleteEvent } from '../api';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getEvent(id)
      .then(setEvent)
      .catch(err => setError(err.response?.data?.message || 'Failed to load event'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleRsvp = async e => {
    e.preventDefault();
    setError('');
    try {
      const updated = await rsvpEvent(id, email);
      setEvent(updated);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'RSVP failed');
    }
  };

  const handleCancel = async (targetEmail) => {
    setError('');
    try {
      const updated = await cancelRsvp(id, targetEmail);
      setEvent(updated);
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this event?')) return;
    try {
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!event) return <p>{error || 'Not found'}</p>;

  const remaining = event.capacity - event.attendees.length;

  return (
    <div style={{ padding: 16 }}>
      <Link to="/">Back to list</Link>
      <h1>{event.title}</h1>
      <p><strong>Date:</strong> {new Date(event.date).toLocaleString()}</p>
      <p><strong>Location:</strong> {event.location}</p>
      <p><strong>Category:</strong> {event.category}</p>
      <p><strong>Capacity:</strong> {event.attendees.length}/{event.capacity} ({remaining} spots left)</p>
      {event.description && <p>{event.description}</p>}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>RSVP</h3>
      <form onSubmit={handleRsvp}>
        <input type="email" placeholder="Your email" value={email}
               onChange={e => setEmail(e.target.value)} required />
        <button type="submit" disabled={remaining === 0}>RSVP</button>
      </form>

      <h3>Attendees ({event.attendees.length})</h3>
      {event.attendees.length === 0 ? <p>No attendees yet.</p> :
        <ul>
          {event.attendees.map(a => (
            <li key={a}>{a} <button onClick={() => handleCancel(a)}>Cancel</button></li>
          ))}
        </ul>}

      <hr />
      <button onClick={handleDelete} style={{ color: 'red' }}>Delete Event</button>
    </div>
  );
}
