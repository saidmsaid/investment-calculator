/**
 * Investment model computation for apartment rental investment analysis.
 */

import { npv, irr, xirr } from './finance';

/**
 * Input parameters for the investment model
 */
export interface ModelInputs {
  currencyLabel: string;
  purchasePrice: number;
  downPaymentPercent: number;
  paymentTermYears: number;
  paymentsPerYear: number;
  holdingPeriodYears: number;
  startDate: Date;
  grossMonthlyRentY1: number;
  annualRentGrowth: number;
  vacancyAllowance: number;
  operatingExpensesPercent: number;
  propertyTaxPercent: number;
  incomeTaxPercent: number;
  purchaseClosingCostsPercent: number;
  saleTransactionCostsPercent: number;
  annualPriceAppreciation: number;
  discountRate: number;
}

/**
 * Default input values
 */
export const defaultInputs: ModelInputs = {
  currencyLabel: 'EGP',
  purchasePrice: 2000000,
  downPaymentPercent: 0.10,
  paymentTermYears: 8,
  paymentsPerYear: 4,
  holdingPeriodYears: 10,
  startDate: new Date('2026-01-01'),
  grossMonthlyRentY1: 12000,
  annualRentGrowth: 0.05,
  vacancyAllowance: 0.05,
  operatingExpensesPercent: 0.15,
  propertyTaxPercent: 0.07,
  incomeTaxPercent: 0.00,
  purchaseClosingCostsPercent: 0.03,
  saleTransactionCostsPercent: 0.05,
  annualPriceAppreciation: 0.07,
  discountRate: 0.15,
};

/**
 * Single year cash flow entry
 */
export interface CashFlowEntry {
  year: number;
  date: Date;
  netRent: number;
  installments: number;
  otherCosts: number;
  saleProceeds: number;
  netCashFlow: number;
}

/**
 * Validation error
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Model output results
 */
export interface ModelResults {
  // Derived values
  downPayment: number;
  buyClosingCosts: number;
  totalUpfront: number;
  amountOnInstallments: number;
  numberOfPayments: number;
  quarterlyInstallment: number;
  annualInstallments: number;

  // Rent and NOI
  grossAnnualRentY1: number;
  collectedRentY1: number;
  noiY1: number;
  netRentAfterIncomeTaxY1: number;

  // Sale
  projectedSalePrice: number;
  netSaleProceeds: number;

  // Cash flows
  cashFlows: CashFlowEntry[];
  cashFlowTotals: {
    netRent: number;
    installments: number;
    otherCosts: number;
    saleProceeds: number;
    netCashFlow: number;
  };

  // Financial metrics
  totalPaid: number;
  totalNet: number;
  totalROI: number;
  irrValue: number | null;
  xirrValue: number | null;
  npvValue: number;

  // Warnings
  warnings: string[];

  // Validation errors
  errors: ValidationError[];
}

/**
 * Validate inputs and return array of errors
 */
export function validateInputs(inputs: ModelInputs): ValidationError[] {
  const errors: ValidationError[] = [];

  if (inputs.purchasePrice <= 0) {
    errors.push({ field: 'purchasePrice', message: 'Purchase price must be greater than 0' });
  }

  if (inputs.downPaymentPercent < 0 || inputs.downPaymentPercent > 1) {
    errors.push({ field: 'downPaymentPercent', message: 'Down payment percent must be between 0 and 1' });
  }

  if (inputs.paymentTermYears < 0) {
    errors.push({ field: 'paymentTermYears', message: 'Payment term years must be 0 or greater' });
  }

  if (inputs.paymentsPerYear < 1) {
    errors.push({ field: 'paymentsPerYear', message: 'Payments per year must be at least 1' });
  }

  if (inputs.holdingPeriodYears < 1) {
    errors.push({ field: 'holdingPeriodYears', message: 'Holding period must be at least 1 year' });
  }

  const percentFields: Array<{ field: keyof ModelInputs; name: string }> = [
    { field: 'vacancyAllowance', name: 'Vacancy allowance' },
    { field: 'operatingExpensesPercent', name: 'Operating expenses' },
    { field: 'propertyTaxPercent', name: 'Property tax' },
    { field: 'incomeTaxPercent', name: 'Income tax' },
    { field: 'purchaseClosingCostsPercent', name: 'Purchase closing costs' },
    { field: 'saleTransactionCostsPercent', name: 'Sale transaction costs' },
    { field: 'annualPriceAppreciation', name: 'Annual appreciation' },
    { field: 'discountRate', name: 'Discount rate' },
  ];

  for (const { field, name } of percentFields) {
    const value = inputs[field] as number;
    if (value < 0 || value > 1) {
      errors.push({ field, message: `${name} must be between 0 and 1` });
    }
  }

  if (inputs.operatingExpensesPercent + inputs.propertyTaxPercent >= 1) {
    errors.push({
      field: 'operatingExpensesPercent',
      message: 'Operating expenses + Property tax must be less than 100% (costs exceed rent)'
    });
  }

  return errors;
}

/**
 * Compute the full investment model from inputs
 */
export function computeModel(inputs: ModelInputs): ModelResults {
  const errors = validateInputs(inputs);
  const warnings: string[] = [];

  // Check for early sale warning
  if (inputs.holdingPeriodYears < inputs.paymentTermYears) {
    warnings.push('Holding period is shorter than payment term. Sale will occur while installments remain.');
  }

  // Derived values
  const downPayment = inputs.purchasePrice * inputs.downPaymentPercent;
  const buyClosingCosts = inputs.purchasePrice * inputs.purchaseClosingCostsPercent;
  const totalUpfront = downPayment + buyClosingCosts;
  const amountOnInstallments = inputs.purchasePrice * (1 - inputs.downPaymentPercent);
  const numberOfPayments = inputs.paymentTermYears > 0
    ? inputs.paymentTermYears * inputs.paymentsPerYear
    : 0;
  const quarterlyInstallment = numberOfPayments > 0
    ? amountOnInstallments / numberOfPayments
    : 0;
  const annualInstallments = inputs.paymentTermYears > 0
    ? amountOnInstallments / inputs.paymentTermYears
    : 0;

  // Rent and NOI (Year 1)
  const grossAnnualRentY1 = inputs.grossMonthlyRentY1 * 12;
  const collectedRentY1 = grossAnnualRentY1 * (1 - inputs.vacancyAllowance);
  const noiY1 = collectedRentY1 * (1 - inputs.operatingExpensesPercent - inputs.propertyTaxPercent);
  const netRentAfterIncomeTaxY1 = noiY1 * (1 - inputs.incomeTaxPercent);

  // Sale calculations
  const projectedSalePrice = inputs.purchasePrice *
    Math.pow(1 + inputs.annualPriceAppreciation, inputs.holdingPeriodYears);
  const netSaleProceeds = projectedSalePrice * (1 - inputs.saleTransactionCostsPercent);

  // Build cash flow table
  const cashFlows: CashFlowEntry[] = [];

  for (let y = 0; y <= inputs.holdingPeriodYears; y++) {
    // Calculate date for this year
    const date = new Date(inputs.startDate);
    date.setFullYear(date.getFullYear() + y);

    // Net rent: 0 for year 0, then grows annually
    const netRent = y === 0
      ? 0
      : netRentAfterIncomeTaxY1 * Math.pow(1 + inputs.annualRentGrowth, y - 1);

    // Installments: only during payment term years (1 to termYears)
    // If holding period < term years, installments stop at sale
    const installments = (y >= 1 && y <= inputs.paymentTermYears && y <= inputs.holdingPeriodYears)
      ? annualInstallments
      : 0;

    // Other costs: only at year 0 (upfront costs)
    const otherCosts = y === 0 ? totalUpfront : 0;

    // Sale proceeds: only at final year (holding period end)
    const saleProceeds = y === inputs.holdingPeriodYears ? netSaleProceeds : 0;

    // Net cash flow
    const netCashFlow = netRent - installments - otherCosts + saleProceeds;

    cashFlows.push({
      year: y,
      date,
      netRent,
      installments,
      otherCosts,
      saleProceeds,
      netCashFlow,
    });
  }

  // Calculate totals
  const cashFlowTotals = cashFlows.reduce(
    (totals, cf) => ({
      netRent: totals.netRent + cf.netRent,
      installments: totals.installments + cf.installments,
      otherCosts: totals.otherCosts + cf.otherCosts,
      saleProceeds: totals.saleProceeds + cf.saleProceeds,
      netCashFlow: totals.netCashFlow + cf.netCashFlow,
    }),
    { netRent: 0, installments: 0, otherCosts: 0, saleProceeds: 0, netCashFlow: 0 }
  );

  // Financial metrics
  // Total paid is all money going out (upfront + installments during holding period)
  const installmentsCount = Math.min(inputs.paymentTermYears, inputs.holdingPeriodYears);
  const totalInstallmentsPaid = annualInstallments * installmentsCount;
  const totalPaid = totalUpfront + totalInstallmentsPaid;

  const totalNet = cashFlowTotals.netCashFlow;
  const totalROI = totalPaid > 0 ? totalNet / totalPaid : 0;

  // Extract cash flows for IRR/XIRR calculations
  const cfValues = cashFlows.map(cf => cf.netCashFlow);
  const cfDates = cashFlows.map(cf => cf.date);

  // Calculate IRR and XIRR
  const irrValue = irr(cfValues);
  const xirrValue = xirr(cfValues, cfDates);

  // Calculate NPV (Excel-style: year 0 + discounted future cash flows)
  const npvValue = npv(inputs.discountRate, cfValues);

  return {
    // Derived values
    downPayment,
    buyClosingCosts,
    totalUpfront,
    amountOnInstallments,
    numberOfPayments,
    quarterlyInstallment,
    annualInstallments,

    // Rent and NOI
    grossAnnualRentY1,
    collectedRentY1,
    noiY1,
    netRentAfterIncomeTaxY1,

    // Sale
    projectedSalePrice,
    netSaleProceeds,

    // Cash flows
    cashFlows,
    cashFlowTotals,

    // Financial metrics
    totalPaid,
    totalNet,
    totalROI,
    irrValue,
    xirrValue,
    npvValue,

    // Warnings and errors
    warnings,
    errors,
  };
}

/**
 * Serialize inputs to URL query string
 */
export function inputsToQueryString(inputs: ModelInputs): string {
  const params = new URLSearchParams();

  params.set('currency', inputs.currencyLabel);
  params.set('price', inputs.purchasePrice.toString());
  params.set('downPct', inputs.downPaymentPercent.toString());
  params.set('termYrs', inputs.paymentTermYears.toString());
  params.set('payPerYr', inputs.paymentsPerYear.toString());
  params.set('holdYrs', inputs.holdingPeriodYears.toString());
  params.set('startDate', inputs.startDate.toISOString().split('T')[0]);
  params.set('monthlyRent', inputs.grossMonthlyRentY1.toString());
  params.set('rentGrowth', inputs.annualRentGrowth.toString());
  params.set('vacancy', inputs.vacancyAllowance.toString());
  params.set('opex', inputs.operatingExpensesPercent.toString());
  params.set('propTax', inputs.propertyTaxPercent.toString());
  params.set('incTax', inputs.incomeTaxPercent.toString());
  params.set('buyClose', inputs.purchaseClosingCostsPercent.toString());
  params.set('saleCost', inputs.saleTransactionCostsPercent.toString());
  params.set('apprec', inputs.annualPriceAppreciation.toString());
  params.set('discount', inputs.discountRate.toString());

  return params.toString();
}

/**
 * Parse inputs from URL query string
 */
export function queryStringToInputs(queryString: string): Partial<ModelInputs> {
  const params = new URLSearchParams(queryString);
  const inputs: Partial<ModelInputs> = {};

  const getString = (key: string) => params.get(key);
  const getNumber = (key: string) => {
    const val = params.get(key);
    return val !== null ? parseFloat(val) : undefined;
  };

  const currency = getString('currency');
  if (currency) inputs.currencyLabel = currency;

  const price = getNumber('price');
  if (price !== undefined && !isNaN(price)) inputs.purchasePrice = price;

  const downPct = getNumber('downPct');
  if (downPct !== undefined && !isNaN(downPct)) inputs.downPaymentPercent = downPct;

  const termYrs = getNumber('termYrs');
  if (termYrs !== undefined && !isNaN(termYrs)) inputs.paymentTermYears = termYrs;

  const payPerYr = getNumber('payPerYr');
  if (payPerYr !== undefined && !isNaN(payPerYr)) inputs.paymentsPerYear = payPerYr;

  const holdYrs = getNumber('holdYrs');
  if (holdYrs !== undefined && !isNaN(holdYrs)) inputs.holdingPeriodYears = holdYrs;

  const startDate = getString('startDate');
  if (startDate) {
    const date = new Date(startDate);
    if (!isNaN(date.getTime())) inputs.startDate = date;
  }

  const monthlyRent = getNumber('monthlyRent');
  if (monthlyRent !== undefined && !isNaN(monthlyRent)) inputs.grossMonthlyRentY1 = monthlyRent;

  const rentGrowth = getNumber('rentGrowth');
  if (rentGrowth !== undefined && !isNaN(rentGrowth)) inputs.annualRentGrowth = rentGrowth;

  const vacancy = getNumber('vacancy');
  if (vacancy !== undefined && !isNaN(vacancy)) inputs.vacancyAllowance = vacancy;

  const opex = getNumber('opex');
  if (opex !== undefined && !isNaN(opex)) inputs.operatingExpensesPercent = opex;

  const propTax = getNumber('propTax');
  if (propTax !== undefined && !isNaN(propTax)) inputs.propertyTaxPercent = propTax;

  const incTax = getNumber('incTax');
  if (incTax !== undefined && !isNaN(incTax)) inputs.incomeTaxPercent = incTax;

  const buyClose = getNumber('buyClose');
  if (buyClose !== undefined && !isNaN(buyClose)) inputs.purchaseClosingCostsPercent = buyClose;

  const saleCost = getNumber('saleCost');
  if (saleCost !== undefined && !isNaN(saleCost)) inputs.saleTransactionCostsPercent = saleCost;

  const apprec = getNumber('apprec');
  if (apprec !== undefined && !isNaN(apprec)) inputs.annualPriceAppreciation = apprec;

  const discount = getNumber('discount');
  if (discount !== undefined && !isNaN(discount)) inputs.discountRate = discount;

  return inputs;
}

/**
 * Export cash flows as CSV
 */
export function cashFlowsToCSV(
  results: ModelResults,
  currencyLabel: string
): string {
  const headers = [
    'Year',
    'Date',
    `Net Rent (${currencyLabel})`,
    `Installments (${currencyLabel})`,
    `Other Costs (${currencyLabel})`,
    `Sale Proceeds (${currencyLabel})`,
    `Net Cash Flow (${currencyLabel})`,
  ];

  const rows = results.cashFlows.map(cf => [
    cf.year.toString(),
    cf.date.toISOString().split('T')[0],
    cf.netRent.toFixed(2),
    cf.installments.toFixed(2),
    cf.otherCosts.toFixed(2),
    cf.saleProceeds.toFixed(2),
    cf.netCashFlow.toFixed(2),
  ]);

  // Add totals row
  rows.push([
    'Total',
    '',
    results.cashFlowTotals.netRent.toFixed(2),
    results.cashFlowTotals.installments.toFixed(2),
    results.cashFlowTotals.otherCosts.toFixed(2),
    results.cashFlowTotals.saleProceeds.toFixed(2),
    results.cashFlowTotals.netCashFlow.toFixed(2),
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

/**
 * Saved scenario interface
 */
export interface SavedScenario {
  id: string;
  name: string;
  timestamp: number;
  inputs: ModelInputs;
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
