const UserModel = require('../models/userModel');
const { PaymentContext, getPaymentStrategy } = require('../strategies/paymentStrategy');

const bookings = [];

const createBooking = (req, res) => {
  const { seekerId, providerId, hours, paymentMode, offeredSkill } = req.body;

  if (!seekerId || !providerId || !hours || !paymentMode) {
    return res.status(400).json({
      error: 'seekerId, providerId, hours, and paymentMode are required.'
    });
  }

  if (Number(hours) <= 0) {
    return res.status(400).json({ error: 'Session hours must be greater than 0.' });
  }

  const seeker = UserModel.findById(seekerId);
  const provider = UserModel.findById(providerId);
  if (!seeker || !provider) {
    return res.status(404).json({ error: 'Seeker or provider not found.' });
  }

  try {
    const strategy = getPaymentStrategy(paymentMode);
    const paymentContext = new PaymentContext(strategy);
    const settlement = paymentContext.execute({
      hours: Number(hours),
      hourlyRate: provider.hourlyRate,
      offeredSkill
    });

    const booking = {
      id: bookings.length + 1,
      seekerId: seeker.id,
      providerId: provider.id,
      status: 'CONFIRMED',
      settlement,
      createdAt: new Date()
    };

    bookings.push(booking);
    return res.status(201).json({ message: 'Session booked successfully!', booking });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getBookings = (req, res) => {
  return res.status(200).json({ count: bookings.length, bookings });
};

const clearBookings = () => {
  bookings.length = 0;
};

module.exports = { createBooking, getBookings, clearBookings };