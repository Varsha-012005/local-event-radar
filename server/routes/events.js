const router = require('express').Router();
const ctrl = require('../controllers/eventController');

router.get('/', ctrl.getEvents);
router.get('/:id', ctrl.getEvent);
router.post('/', ctrl.createEvent);
router.post('/:id/rsvp', ctrl.rsvpEvent);
router.delete('/:id/rsvp', ctrl.cancelRsvp);
router.delete('/:id', ctrl.deleteEvent);

module.exports = router;
