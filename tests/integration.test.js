const request = require('supertest');
const app = require('../src/server');
const UserModel = require('../src/models/userModel');
const { clearBookings } = require('../src/controllers/bookingController');

describe('Integration & Error-Handling Tests - Skill Swap API', () => {
  beforeEach(() => {
    UserModel.clear();
    clearBookings();
  });

  test('End-to-End Flow: Register -> Update Profile -> Search Tutor -> Cash & Skill Swap Bookings', async () => {
    // 1. Register a tutor and a seeker with .edu emails (SSCB-4 & SSCB-5)
    const tutorRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Maya', email: 'maya@wartburg.edu' });
    expect(tutorRes.statusCode).toBe(201);
    expect(tutorRes.body.user.verifiedBadge).toBe('Verified College Peer');
    const tutorId = tutorRes.body.user.id;

    const seekerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Liam', email: 'liam@wartburg.edu' });
    expect(seekerRes.statusCode).toBe(201);
    const seekerId = seekerRes.body.user.id;

    // 2. Update tutor profile with bio, skills, and hourly rate (SSCB-9)
    const profileRes = await request(app)
      .put(`/api/auth/users/${tutorId}/profile`)
      .send({
        bio: 'Senior CS major offering React and Calculus tutoring.',
        skills: ['React', 'Calculus'],
        hourlyRate: 30,
        openToSkillSwap: true
      });
    expect(profileRes.statusCode).toBe(200);
    expect(profileRes.body.user.hourlyRate).toBe(30);

    // 3. Search tutors by skill keyword (SSCB-10)
    const searchRes = await request(app)
      .get('/api/auth/users/search')
      .query({ skill: 'React' });
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.count).toBe(1);
    expect(searchRes.body.tutors[0].name).toBe('Maya');

    // 4. Book a session using Cash Payment Strategy (SSCB-17)
    const cashBooking = await request(app)
      .post('/api/bookings')
      .send({
        seekerId,
        providerId: tutorId,
        hours: 2,
        paymentMode: 'cash'
      });
    expect(cashBooking.statusCode).toBe(201);
    expect(cashBooking.body.booking.settlement.totalCost).toBe(60);

    // 5. Book a session using Hour-for-Hour Skill Swap Strategy (SSCB-18)
    const swapBooking = await request(app)
      .post('/api/bookings')
      .send({
        seekerId,
        providerId: tutorId,
        hours: 1,
        paymentMode: 'skill_swap',
        offeredSkill: 'Organic Chemistry Lab Prep'
      });
    expect(swapBooking.statusCode).toBe(201);
    expect(swapBooking.body.booking.settlement.totalCost).toBe(0);
    expect(swapBooking.body.booking.settlement.offeredSkill).toBe('Organic Chemistry Lab Prep');
  });

  describe('Error Handling & Edge Cases', () => {
    test('returns 400 when registering duplicate .edu email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Sam', email: 'sam@wartburg.edu' });

      const duplicate = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Sam', email: 'sam@wartburg.edu' });

      expect(duplicate.statusCode).toBe(400);
      expect(duplicate.body.error).toBe('Email is already registered.');
    });

    test('returns 404 when updating profile of non-existent user', async () => {
      const res = await request(app)
        .put('/api/auth/users/999/profile')
        .send({ bio: 'Ghost tutor' });

      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('User not found.');
    });

    test('returns 400 when booking a skill swap without specifying offeredSkill', async () => {
      const u1 = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Tutor', email: 't@wartburg.edu' });
      const u2 = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Seeker', email: 's@wartburg.edu' });

      const res = await request(app)
        .post('/api/bookings')
        .send({
          seekerId: u2.body.user.id,
          providerId: u1.body.user.id,
          hours: 1,
          paymentMode: 'skill_swap'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('offeredSkill is required');
    });

    test('returns 400 for malformed JSON payloads via global error middleware', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{"brokenJson": ');

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Invalid JSON payload.');
    });
  });
});