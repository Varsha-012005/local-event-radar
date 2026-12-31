import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
  const remaining = event.capacity - event.attendees.length;
  return (
    <div style={{ border: '1px solid #ccc', padding: 12, margin: 8, borderRadius: 8 }}>
      <h3>{event.title}</h3>
      <p>{new Date(event.date).toLocaleString()}</p>
      <p>Location: {event.location}</p>
      <p>Category: {event.category}</p>
      <p>Attendees: {event.attendees.length}/{event.capacity} ({remaining} spots left)</p>
      <Link to={`/events/${event._id}`}>View details</Link>
    </div>
  );
}
