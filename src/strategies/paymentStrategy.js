/**
 * DESIGN PATTERN 2: STRATEGY PATTERN
 * Encapsulates interchangeable session settlement algorithms (Cash Hourly Rate vs.
 * Hour-for-Hour Skill Swap) behind a unified interface.
 * Supports FR-4, SSCB-17, and SSCB-18.
 */
class CashPaymentStrategy {
  process({ hours, hourlyRate }) {
    if (!hourlyRate || hourlyRate <= 0) {
      throw new Error('Provider must have a valid hourly rate greater than $0 for cash sessions.');
    }
    const totalCost = Number((hours * hourlyRate).toFixed(2));
    return {
      mode: 'cash',
      hours,
      hourlyRate,
      totalCost,
      escrowStatus: 'HELD_UNTIL_COMPLETION',
      summary: `Charged $${totalCost} (${hours} hr @ $${hourlyRate}/hr) held in escrow.`
    };
  }
}

class SkillSwapStrategy {
  process({ hours, offeredSkill }) {
    if (!offeredSkill || typeof offeredSkill !== 'string' || !offeredSkill.trim()) {
      throw new Error('An offeredSkill is required for an hour-for-hour skill swap.');
    }
    return {
      mode: 'skill_swap',
      hours,
      totalCost: 0,
      offeredSkill: offeredSkill.trim(),
      escrowStatus: 'TIME_CREDIT_MATCHED',
      summary: `Hour-for-hour skill swap (${hours} hr) trading "${offeredSkill.trim()}" with $0 cash.`
    };
  }
}

class PaymentContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  execute(details) {
    return this.strategy.process(details);
  }
}

const getPaymentStrategy = (mode) => {
  if (mode === 'cash') return new CashPaymentStrategy();
  if (mode === 'skill_swap') return new SkillSwapStrategy();
  throw new Error('Invalid payment mode. Must be "cash" or "skill_swap".');
};

module.exports = {
  CashPaymentStrategy,
  SkillSwapStrategy,
  PaymentContext,
  getPaymentStrategy
};