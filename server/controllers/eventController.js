const Event = require('../models/Event');

exports.getEvents = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { date: { $gt: new Date() } };
    if (category) filter.category = category;
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) { next(err); }
};

exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) { next(err); }
};

exports.createEvent = async (req, res, next) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (err) { next(err); }
};

exports.rsvpEvent = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.date <= new Date())
      return res.status(400).json({ message: 'Event has already passed' });
    if (event.attendees.includes(email))
      return res.status(409).json({ message: 'Already RSVPd' });
    if (event.attendees.length >= event.capacity)
      return res.status(409).json({ message: 'Event is full' });

    event.attendees.push(email);
    await event.save();
    res.json(event);
  } catch (err) { next(err); }
};

exports.cancelRsvp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    event.attendees = event.attendees.filter(a => a !== email);
    await event.save();
    res.json(event);
  } catch (err) { next(err); }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) { next(err); }
};
