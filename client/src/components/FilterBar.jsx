export default function FilterBar({ category, setCategory }) {
  return (
    <div style={{ margin: 8 }}>
      <label>Filter by category: </label>
      <select value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All</option>
        <option value="workshop">Workshop</option>
        <option value="meetup">Meetup</option>
        <option value="class">Class</option>
        <option value="other">Other</option>
      </select>
    </div>
  );
}
