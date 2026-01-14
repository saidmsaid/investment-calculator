/**
 * Financial calculation functions for investment analysis.
 * All functions are pure and run client-side.
 */

const MAX_ITERATIONS = 100;
const TOLERANCE = 1e-10;
const MIN_RATE = -0.9999;
const MAX_RATE = 10.0;

/**
 * Calculate Net Present Value (NPV)
 * NPV = sum of CF_t / (1 + rate)^t for t = 0 to n
 * Uses Excel-style NPV where t=0 is not discounted (i.e., year 0 CF is as-is)
 * @param rate - Discount rate (e.g., 0.15 for 15%)
 * @param cashflows - Array of cash flows starting from year 0
 * @returns The NPV value
 */
export function npv(rate: number, cashflows: number[]): number {
  if (cashflows.length === 0) return 0;
  if (rate <= -1) return NaN;

  // Excel-style NPV: CF_0 + sum(CF_t / (1+r)^t) for t=1 to n
  let result = cashflows[0]; // Year 0 is not discounted
  for (let t = 1; t < cashflows.length; t++) {
    result += cashflows[t] / Math.pow(1 + rate, t);
  }
  return result;
}

/**
 * Calculate Internal Rate of Return (IRR) using Newton-Raphson method
 * with fallback to bisection method.
 * @param cashflows - Array of cash flows (must have at least one sign change)
 * @param guess - Initial guess for IRR (default 0.1)
 * @returns IRR as decimal, or null if no solution found
 */
export function irr(cashflows: number[], guess: number = 0.1): number | null {
  if (cashflows.length < 2) return null;

  // Check for sign change (necessary for IRR to exist)
  const hasPositive = cashflows.some(cf => cf > 0);
  const hasNegative = cashflows.some(cf => cf < 0);
  if (!hasPositive || !hasNegative) return null;

  // NPV function for IRR calculation (standard NPV from t=0)
  const npvFunc = (rate: number): number => {
    let sum = 0;
    for (let t = 0; t < cashflows.length; t++) {
      sum += cashflows[t] / Math.pow(1 + rate, t);
    }
    return sum;
  };

  // Derivative of NPV with respect to rate
  const npvDerivative = (rate: number): number => {
    let sum = 0;
    for (let t = 1; t < cashflows.length; t++) {
      sum -= t * cashflows[t] / Math.pow(1 + rate, t + 1);
    }
    return sum;
  };

  // Newton-Raphson method
  let rate = guess;
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const fValue = npvFunc(rate);

    if (Math.abs(fValue) < TOLERANCE) {
      return rate;
    }

    const fDerivative = npvDerivative(rate);
    if (Math.abs(fDerivative) < TOLERANCE) {
      break; // Derivative too small, switch to bisection
    }

    const newRate = rate - fValue / fDerivative;

    // Clamp rate to valid range
    rate = Math.max(MIN_RATE, Math.min(MAX_RATE, newRate));

    if (Math.abs(newRate - rate) < TOLERANCE && Math.abs(fValue) < 1e-6) {
      return rate;
    }
  }

  // Fallback to bisection method
  return irrBisection(cashflows);
}

/**
 * IRR calculation using bisection method as fallback
 */
function irrBisection(cashflows: number[]): number | null {
  const npvFunc = (rate: number): number => {
    let sum = 0;
    for (let t = 0; t < cashflows.length; t++) {
      sum += cashflows[t] / Math.pow(1 + rate, t);
    }
    return sum;
  };

  // Search for brackets with sign change
  let lower = -0.9;
  let upper = 5.0;
  let fLower = npvFunc(lower);
  let fUpper = npvFunc(upper);

  // Adjust brackets to find sign change
  if (fLower * fUpper > 0) {
    // Try different bracket ranges
    const testRates = [-0.5, -0.1, 0, 0.1, 0.5, 1.0, 2.0, 3.0, 4.0];
    let foundBracket = false;

    for (let i = 0; i < testRates.length - 1; i++) {
      const f1 = npvFunc(testRates[i]);
      const f2 = npvFunc(testRates[i + 1]);
      if (f1 * f2 < 0) {
        lower = testRates[i];
        upper = testRates[i + 1];
        fLower = f1;
        fUpper = f2;
        foundBracket = true;
        break;
      }
    }

    if (!foundBracket) return null;
  }

  // Bisection iterations
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const mid = (lower + upper) / 2;
    const fMid = npvFunc(mid);

    if (Math.abs(fMid) < TOLERANCE || Math.abs(upper - lower) < TOLERANCE) {
      return mid;
    }

    if (fLower * fMid < 0) {
      upper = mid;
      fUpper = fMid;
    } else {
      lower = mid;
      fLower = fMid;
    }
  }

  return (lower + upper) / 2;
}

/**
 * Calculate XNPV (Net Present Value with specific dates)
 * @param rate - Annual discount rate
 * @param cashflows - Array of cash flow values
 * @param dates - Array of dates corresponding to cash flows
 * @returns XNPV value
 */
export function xnpv(rate: number, cashflows: number[], dates: Date[]): number {
  if (cashflows.length !== dates.length || cashflows.length === 0) {
    return NaN;
  }
  if (rate <= -1) return NaN;

  const startDate = dates[0].getTime();
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;

  let result = 0;
  for (let i = 0; i < cashflows.length; i++) {
    const yearFraction = (dates[i].getTime() - startDate) / msPerYear;
    result += cashflows[i] / Math.pow(1 + rate, yearFraction);
  }

  return result;
}

/**
 * Calculate XIRR (Internal Rate of Return with specific dates)
 * Uses Newton-Raphson with secant method fallback
 * @param cashflows - Array of cash flow values
 * @param dates - Array of dates corresponding to cash flows
 * @param guess - Initial guess for rate (default 0.1)
 * @returns XIRR as decimal, or null if no solution found
 */
export function xirr(
  cashflows: number[],
  dates: Date[],
  guess: number = 0.1
): number | null {
  if (cashflows.length !== dates.length || cashflows.length < 2) {
    return null;
  }

  // Check for sign change
  const hasPositive = cashflows.some(cf => cf > 0);
  const hasNegative = cashflows.some(cf => cf < 0);
  if (!hasPositive || !hasNegative) return null;

  const startDate = dates[0].getTime();
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;

  // XNPV function
  const xnpvFunc = (rate: number): number => {
    let sum = 0;
    for (let i = 0; i < cashflows.length; i++) {
      const yearFraction = (dates[i].getTime() - startDate) / msPerYear;
      sum += cashflows[i] / Math.pow(1 + rate, yearFraction);
    }
    return sum;
  };

  // Derivative of XNPV
  const xnpvDerivative = (rate: number): number => {
    let sum = 0;
    for (let i = 0; i < cashflows.length; i++) {
      const yearFraction = (dates[i].getTime() - startDate) / msPerYear;
      if (yearFraction !== 0) {
        sum -= yearFraction * cashflows[i] / Math.pow(1 + rate, yearFraction + 1);
      }
    }
    return sum;
  };

  // Newton-Raphson method
  let rate = guess;
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const fValue = xnpvFunc(rate);

    if (Math.abs(fValue) < TOLERANCE) {
      return rate;
    }

    const fDerivative = xnpvDerivative(rate);
    if (Math.abs(fDerivative) < TOLERANCE) {
      break; // Switch to secant/bisection
    }

    const newRate = rate - fValue / fDerivative;

    // Clamp rate
    const clampedRate = Math.max(MIN_RATE, Math.min(MAX_RATE, newRate));

    if (Math.abs(clampedRate - rate) < TOLERANCE) {
      if (Math.abs(fValue) < 1e-6) {
        return clampedRate;
      }
      break;
    }

    rate = clampedRate;
  }

  // Fallback to bisection
  return xirrBisection(cashflows, dates);
}

/**
 * XIRR calculation using bisection method as fallback
 */
function xirrBisection(cashflows: number[], dates: Date[]): number | null {
  const startDate = dates[0].getTime();
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;

  const xnpvFunc = (rate: number): number => {
    let sum = 0;
    for (let i = 0; i < cashflows.length; i++) {
      const yearFraction = (dates[i].getTime() - startDate) / msPerYear;
      sum += cashflows[i] / Math.pow(1 + rate, yearFraction);
    }
    return sum;
  };

  // Find brackets with sign change
  const testRates = [-0.9, -0.5, -0.1, 0, 0.1, 0.25, 0.5, 0.75, 1.0, 1.5, 2.0, 3.0, 5.0];
  let lower = -0.9;
  let upper = 5.0;
  let fLower = xnpvFunc(lower);
  let fUpper = xnpvFunc(upper);
  let foundBracket = fLower * fUpper < 0;

  if (!foundBracket) {
    for (let i = 0; i < testRates.length - 1; i++) {
      const f1 = xnpvFunc(testRates[i]);
      const f2 = xnpvFunc(testRates[i + 1]);
      if (f1 * f2 < 0) {
        lower = testRates[i];
        upper = testRates[i + 1];
        fLower = f1;
        fUpper = f2;
        foundBracket = true;
        break;
      }
    }
  }

  if (!foundBracket) return null;

  // Bisection
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const mid = (lower + upper) / 2;
    const fMid = xnpvFunc(mid);

    if (Math.abs(fMid) < TOLERANCE || Math.abs(upper - lower) < TOLERANCE) {
      return mid;
    }

    if (fLower * fMid < 0) {
      upper = mid;
      fUpper = fMid;
    } else {
      lower = mid;
      fLower = fMid;
    }
  }

  return (lower + upper) / 2;
}

/**
 * Format a number as currency
 */
export function formatCurrency(value: number, currency: string = 'EGP'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value) + ' ' + currency;
}

/**
 * Format a number as percentage
 */
export function formatPercent(value: number | null): string {
  if (value === null || isNaN(value)) {
    return 'No solution';
  }
  return (value * 100).toFixed(2) + '%';
}
