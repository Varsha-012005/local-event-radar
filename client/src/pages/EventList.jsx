import { useEffect, useState } from 'react';
import { getEvents } from '../api';
import EventCard from '../components/EventCard';
import FilterBar from '../components/FilterBar';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getEvents(category)
      .then(setEvents)
      .catch(err => setError(err.response?.data?.message || 'Failed to load events'))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div>
      <h1>Upcoming Events</h1>
      <FilterBar category={category} setCategory={setCategory} />
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && events.length === 0 && <p>No upcoming events found.</p>}
      {events.map(ev => <EventCard key={ev._id} event={ev} />)}
    </div>
  );
}
