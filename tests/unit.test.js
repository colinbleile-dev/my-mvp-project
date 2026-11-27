const userRepository = require('../src/repositories/userRepository');
const {
  CashPaymentStrategy,
  SkillSwapStrategy,
  PaymentContext,
  getPaymentStrategy
} = require('../src/strategies/paymentStrategy');

describe('Unit Tests - Repository & Strategy Design Patterns', () => {
  beforeEach(() => {
    userRepository.clear();
  });

  describe('UserRepository (Repository Pattern)', () => {
    test('creates a verified college user with Verified College Peer badge', () => {
      const user = userRepository.create({
        name: 'Colin',
        email: 'colin@wartburg.edu',
        skills: ['JavaScript', 'Node.js'],
        hourlyRate: 25
      });

      expect(user.id).toBe(1);
      expect(user.verified).toBe(true);
      expect(user.verifiedBadge).toBe('Verified College Peer');
    });

    test('searches tutors case-insensitively by skill keyword (SSCB-10)', () => {
      userRepository.create({
        name: 'Alice',
        email: 'alice@uni.edu',
        skills: ['Python', 'Calculus']
      });
      userRepository.create({
        name: 'Bob',
        email: 'bob@uni.edu',
        skills: ['Guitar']
      });

      const results = userRepository.searchBySkill('python');
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Alice');
    });
  });

  describe('Payment Strategies (Strategy Pattern)', () => {
    test('CashPaymentStrategy calculates total cost and holds funds in escrow (SSCB-17)', () => {
      const strategy = new CashPaymentStrategy();
      const context = new PaymentContext(strategy);
      const result = context.execute({ hours: 2, hourlyRate: 20 });

      expect(result.mode).toBe('cash');
      expect(result.totalCost).toBe(40);
      expect(result.escrowStatus).toBe('HELD_UNTIL_COMPLETION');
    });

    test('SkillSwapStrategy settles session at $0 cash with matched time credit (SSCB-18)', () => {
      const strategy = new SkillSwapStrategy();
      const context = new PaymentContext(strategy);
      const result = context.execute({ hours: 1.5, offeredSkill: 'Spanish Tutoring' });

      expect(result.mode).toBe('skill_swap');
      expect(result.totalCost).toBe(0);
      expect(result.offeredSkill).toBe('Spanish Tutoring');
      expect(result.escrowStatus).toBe('TIME_CREDIT_MATCHED');
    });

    test('getPaymentStrategy throws an error for unsupported payment modes', () => {
      expect(() => getPaymentStrategy('crypto')).toThrow(
        'Invalid payment mode. Must be "cash" or "skill_swap".'
      );
    });
  });
});