import { describe, it, expect } from 'vitest';
import { npv, irr, xnpv, xirr, formatCurrency, formatPercent } from './finance';

describe('NPV', () => {
  it('calculates NPV correctly for simple cash flows', () => {
    // Year 0: -1000, Year 1: 500, Year 2: 600
    // NPV at 10% = -1000 + 500/1.1 + 600/1.21
    // = -1000 + 454.545 + 495.868 = -49.59
    const cashflows = [-1000, 500, 600];
    const result = npv(0.1, cashflows);
    expect(result).toBeCloseTo(-49.59, 0);
  });

  it('returns the sum when rate is 0', () => {
    const cashflows = [-1000, 500, 600];
    const result = npv(0, cashflows);
    expect(result).toBe(100);
  });

  it('handles empty cash flows', () => {
    expect(npv(0.1, [])).toBe(0);
  });

  it('returns NaN for rate <= -1', () => {
    expect(npv(-1, [100, 200])).toBeNaN();
    expect(npv(-1.5, [100, 200])).toBeNaN();
  });

  it('calculates NPV correctly for positive NPV project', () => {
    // Investment returns more than discount rate
    const cashflows = [-1000, 200, 300, 400, 500];
    const result = npv(0.1, cashflows);
    expect(result).toBeGreaterThan(0);
  });
});

describe('IRR', () => {
  it('calculates IRR for simple investment', () => {
    // Invest 1000, get 1100 next year -> IRR = 10%
    const cashflows = [-1000, 1100];
    const result = irr(cashflows);
    expect(result).not.toBeNull();
    expect(result).toBeCloseTo(0.1, 4);
  });

  it('calculates IRR for multi-period investment', () => {
    // Classic IRR example
    const cashflows = [-1000, 400, 400, 400];
    const result = irr(cashflows);
    expect(result).not.toBeNull();
    // Should be approximately 9.7%
    expect(result).toBeCloseTo(0.097, 2);
  });

  it('returns null when no sign change', () => {
    // All positive - no valid IRR
    expect(irr([100, 200, 300])).toBeNull();
    // All negative - no valid IRR
    expect(irr([-100, -200, -300])).toBeNull();
  });

  it('returns null for single cash flow', () => {
    expect(irr([100])).toBeNull();
  });

  it('handles large returns', () => {
    // 100% return
    const cashflows = [-1000, 2000];
    const result = irr(cashflows);
    expect(result).toBeCloseTo(1.0, 4);
  });

  it('handles negative returns', () => {
    // Lose 50%
    const cashflows = [-1000, 500];
    const result = irr(cashflows);
    expect(result).not.toBeNull();
    expect(result).toBeCloseTo(-0.5, 4);
  });
});

describe('XNPV', () => {
  it('calculates XNPV correctly', () => {
    const cashflows = [-1000, 500, 600];
    const dates = [
      new Date('2020-01-01'),
      new Date('2021-01-01'),
      new Date('2022-01-01'),
    ];
    const result = xnpv(0.1, cashflows, dates);
    // Should be close to regular NPV for annual cash flows
    expect(result).toBeCloseTo(-49.59, 0);
  });

  it('handles mid-year cash flows', () => {
    const cashflows = [-1000, 1100];
    const dates = [
      new Date('2020-01-01'),
      new Date('2020-07-01'), // 6 months later
    ];
    // At 10% annual rate, 6 months discount factor is sqrt(1.1) ≈ 1.0488
    const result = xnpv(0.1, cashflows, dates);
    expect(result).toBeGreaterThan(0); // Should be positive since we get money faster
  });

  it('returns NaN for mismatched arrays', () => {
    expect(xnpv(0.1, [100, 200], [new Date()])).toBeNaN();
  });

  it('returns NaN for rate <= -1', () => {
    expect(xnpv(-1.5, [100], [new Date()])).toBeNaN();
  });
});

describe('XIRR', () => {
  it('calculates XIRR for annual cash flows', () => {
    const cashflows = [-1000, 1100];
    const dates = [
      new Date('2020-01-01'),
      new Date('2021-01-01'),
    ];
    const result = xirr(cashflows, dates);
    expect(result).not.toBeNull();
    expect(result).toBeCloseTo(0.1, 2);
  });

  it('calculates XIRR for irregular cash flows', () => {
    const cashflows = [-1000, 500, 600];
    const dates = [
      new Date('2020-01-01'),
      new Date('2020-06-01'),
      new Date('2021-01-01'),
    ];
    const result = xirr(cashflows, dates);
    expect(result).not.toBeNull();
    expect(result!).toBeGreaterThan(0);
  });

  it('returns null when no sign change', () => {
    expect(xirr([100, 200], [new Date('2020-01-01'), new Date('2021-01-01')])).toBeNull();
  });

  it('returns null for mismatched arrays', () => {
    expect(xirr([100, 200], [new Date()])).toBeNull();
  });

  it('handles high returns', () => {
    const cashflows = [-1000, 3000];
    const dates = [
      new Date('2020-01-01'),
      new Date('2021-01-01'),
    ];
    const result = xirr(cashflows, dates);
    expect(result).not.toBeNull();
    // XIRR should be approximately 200% (2.0), allow 1% tolerance
    expect(result).toBeCloseTo(2.0, 1);
  });
});

describe('formatCurrency', () => {
  it('formats numbers correctly', () => {
    expect(formatCurrency(1000000, 'EGP')).toBe('1,000,000 EGP');
    expect(formatCurrency(1234567.89, 'USD')).toBe('1,234,568 USD');
    expect(formatCurrency(0, 'EUR')).toBe('0 EUR');
  });

  it('handles negative numbers', () => {
    expect(formatCurrency(-1000, 'EGP')).toBe('-1,000 EGP');
  });
});

describe('formatPercent', () => {
  it('formats percentages correctly', () => {
    expect(formatPercent(0.1)).toBe('10.00%');
    expect(formatPercent(0.155)).toBe('15.50%');
    expect(formatPercent(1.0)).toBe('100.00%');
  });

  it('handles null and NaN', () => {
    expect(formatPercent(null)).toBe('No solution');
    expect(formatPercent(NaN)).toBe('No solution');
  });

  it('handles negative percentages', () => {
    expect(formatPercent(-0.1)).toBe('-10.00%');
  });
});
