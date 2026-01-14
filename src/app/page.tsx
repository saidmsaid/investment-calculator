'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InputField } from '@/components/InputField';
import { MetricCard } from '@/components/MetricCard';
import { CashflowTable } from '@/components/CashflowTable';
import { ScenarioManager } from '@/components/ScenarioManager';
import { AssumptionsBanner } from '@/components/AssumptionsBanner';
import {
  ModelInputs,
  defaultInputs,
  computeModel,
  inputsToQueryString,
  queryStringToInputs,
  cashFlowsToCSV,
} from '@/lib/model';
import { formatCurrency, formatPercent } from '@/lib/finance';
import Link from 'next/link';

export default function Home() {
  const [inputs, setInputs] = useState<ModelInputs>(defaultInputs);
  const [shareUrl, setShareUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Load inputs from URL on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const queryString = window.location.search.slice(1);
      if (queryString) {
        const parsedInputs = queryStringToInputs(queryString);
        setInputs((prev) => ({ ...prev, ...parsedInputs }));
      }
    }
  }, []);

  // Compute model results
  const results = useMemo(() => computeModel(inputs), [inputs]);

  // Update a single input field
  const updateInput = useCallback(<K extends keyof ModelInputs>(
    key: K,
    value: ModelInputs[K]
  ) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Reset to defaults
  const resetToDefaults = () => {
    setInputs(defaultInputs);
    setShareUrl('');
  };

  // Generate share URL
  const generateShareUrl = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}${window.location.pathname}?${inputsToQueryString(inputs)}`;
      setShareUrl(url);
      setCopied(false);
    }
  };

  // Copy share URL to clipboard
  const copyShareUrl = async () => {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Download CSV
  const downloadCSV = () => {
    const csv = cashFlowsToCSV(results, inputs.currencyLabel);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'investment-cashflows.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Load scenario
  const handleLoadScenario = (scenarioInputs: ModelInputs) => {
    setInputs(scenarioInputs);
    setShareUrl('');
  };

  // Get error for a field
  const getFieldError = (field: string) => {
    return results.errors.find((e) => e.field === field)?.message;
  };

  // Format date for input
  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  // Parse date from input
  const parseDateFromInput = (value: string) => {
    const date = new Date(value);
    return isNaN(date.getTime()) ? inputs.startDate : date;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-start justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">
              Egypt Rental Investment Calculator
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Analyze apartment investment returns with installment plans
            </p>
          </div>
          <Link
            href="/about"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Warnings */}
        {results.warnings.length > 0 && (
          <div className="mb-6 space-y-2">
            {results.warnings.map((warning, idx) => (
              <Alert key={idx} className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                <AlertDescription className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                    Warning
                  </Badge>
                  <span className="text-sm">{warning}</span>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Errors */}
        {results.errors.length > 0 && (
          <Alert className="mb-6 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
            <AlertDescription>
              <span className="font-medium text-red-800 dark:text-red-200">
                Please fix the following errors:
              </span>
              <ul className="list-disc list-inside mt-2 text-sm text-red-700 dark:text-red-300">
                {results.errors.map((error, idx) => (
                  <li key={idx}>{error.message}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Main content - two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Left column - Inputs */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Investment Inputs</CardTitle>
                  <Button variant="outline" size="sm" onClick={resetToDefaults}>
                    Reset to Defaults
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      id="currencyLabel"
                      label="Currency Label"
                      value={inputs.currencyLabel}
                      onChange={(v) => updateInput('currencyLabel', v)}
                      placeholder="EGP"
                    />
                    <InputField
                      id="purchasePrice"
                      label="Purchase Price"
                      type="number"
                      value={inputs.purchasePrice}
                      onChange={(v) => updateInput('purchasePrice', parseFloat(v) || 0)}
                      error={getFieldError('purchasePrice')}
                      min="0"
                      step="10000"
                    />
                    <InputField
                      id="downPaymentPercent"
                      label="Down Payment %"
                      type="number"
                      value={inputs.downPaymentPercent}
                      onChange={(v) => updateInput('downPaymentPercent', parseFloat(v) || 0)}
                      helper="Enter as decimal (e.g., 0.10 for 10%)"
                      error={getFieldError('downPaymentPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="startDate"
                      label="Start Date"
                      type="date"
                      value={formatDateForInput(inputs.startDate)}
                      onChange={(v) => updateInput('startDate', parseDateFromInput(v))}
                    />
                  </div>
                </div>

                {/* Payment Terms */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Payment Terms
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      id="paymentTermYears"
                      label="Payment Term (Years)"
                      type="number"
                      value={inputs.paymentTermYears}
                      onChange={(v) => updateInput('paymentTermYears', parseInt(v) || 0)}
                      error={getFieldError('paymentTermYears')}
                      min="0"
                      step="1"
                    />
                    <InputField
                      id="paymentsPerYear"
                      label="Payments Per Year"
                      type="number"
                      value={inputs.paymentsPerYear}
                      onChange={(v) => updateInput('paymentsPerYear', parseInt(v) || 1)}
                      helper="Quarterly = 4"
                      error={getFieldError('paymentsPerYear')}
                      min="1"
                      step="1"
                    />
                    <InputField
                      id="holdingPeriodYears"
                      label="Holding Period (Years)"
                      type="number"
                      value={inputs.holdingPeriodYears}
                      onChange={(v) => updateInput('holdingPeriodYears', parseInt(v) || 1)}
                      error={getFieldError('holdingPeriodYears')}
                      min="1"
                      step="1"
                    />
                  </div>
                </div>

                {/* Rental Income */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Rental Income
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      id="grossMonthlyRentY1"
                      label="Gross Monthly Rent (Year 1)"
                      type="number"
                      value={inputs.grossMonthlyRentY1}
                      onChange={(v) => updateInput('grossMonthlyRentY1', parseFloat(v) || 0)}
                      min="0"
                      step="500"
                    />
                    <InputField
                      id="annualRentGrowth"
                      label="Annual Rent Growth"
                      type="number"
                      value={inputs.annualRentGrowth}
                      onChange={(v) => updateInput('annualRentGrowth', parseFloat(v) || 0)}
                      helper="Enter as decimal (e.g., 0.05 for 5%)"
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="vacancyAllowance"
                      label="Vacancy Allowance"
                      type="number"
                      value={inputs.vacancyAllowance}
                      onChange={(v) => updateInput('vacancyAllowance', parseFloat(v) || 0)}
                      helper="Percent of gross rent lost to vacancy"
                      error={getFieldError('vacancyAllowance')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Expenses & Taxes */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Expenses & Taxes
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      id="operatingExpensesPercent"
                      label="Operating Expenses %"
                      type="number"
                      value={inputs.operatingExpensesPercent}
                      onChange={(v) => updateInput('operatingExpensesPercent', parseFloat(v) || 0)}
                      helper="% of collected rent"
                      error={getFieldError('operatingExpensesPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="propertyTaxPercent"
                      label="Property Tax %"
                      type="number"
                      value={inputs.propertyTaxPercent}
                      onChange={(v) => updateInput('propertyTaxPercent', parseFloat(v) || 0)}
                      helper="% of collected rent"
                      error={getFieldError('propertyTaxPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="incomeTaxPercent"
                      label="Income Tax %"
                      type="number"
                      value={inputs.incomeTaxPercent}
                      onChange={(v) => updateInput('incomeTaxPercent', parseFloat(v) || 0)}
                      helper="% of rental profit"
                      error={getFieldError('incomeTaxPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Transaction Costs */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Transaction Costs & Appreciation
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      id="purchaseClosingCostsPercent"
                      label="Purchase Closing Costs %"
                      type="number"
                      value={inputs.purchaseClosingCostsPercent}
                      onChange={(v) => updateInput('purchaseClosingCostsPercent', parseFloat(v) || 0)}
                      helper="% of purchase price"
                      error={getFieldError('purchaseClosingCostsPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="saleTransactionCostsPercent"
                      label="Sale Transaction Costs %"
                      type="number"
                      value={inputs.saleTransactionCostsPercent}
                      onChange={(v) => updateInput('saleTransactionCostsPercent', parseFloat(v) || 0)}
                      helper="% of sale price"
                      error={getFieldError('saleTransactionCostsPercent')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="annualPriceAppreciation"
                      label="Annual Price Appreciation"
                      type="number"
                      value={inputs.annualPriceAppreciation}
                      onChange={(v) => updateInput('annualPriceAppreciation', parseFloat(v) || 0)}
                      helper="Annual property value growth"
                      error={getFieldError('annualPriceAppreciation')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                    <InputField
                      id="discountRate"
                      label="Discount Rate (for NPV)"
                      type="number"
                      value={inputs.discountRate}
                      onChange={(v) => updateInput('discountRate', parseFloat(v) || 0)}
                      helper="Required rate of return"
                      error={getFieldError('discountRate')}
                      min="0"
                      max="1"
                      step="0.01"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scenario Manager */}
            <ScenarioManager
              currentInputs={inputs}
              onLoadScenario={handleLoadScenario}
            />
          </div>

          {/* Right column - Results */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Investment Results</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Upfront Costs */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Upfront Costs
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <MetricCard
                      label="Down Payment"
                      value={formatCurrency(results.downPayment, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Buy Closing Costs"
                      value={formatCurrency(results.buyClosingCosts, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Total Paid Upfront"
                      value={formatCurrency(results.totalUpfront, inputs.currencyLabel)}
                      variant="highlight"
                    />
                  </div>
                </div>

                {/* Installment Details */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Installment Details
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <MetricCard
                      label="Amount on Installments"
                      value={formatCurrency(results.amountOnInstallments, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Number of Payments"
                      value={results.numberOfPayments.toString()}
                    />
                    <MetricCard
                      label="Quarterly Installment"
                      value={formatCurrency(results.quarterlyInstallment, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Annual Installments"
                      value={formatCurrency(results.annualInstallments, inputs.currencyLabel)}
                    />
                  </div>
                </div>

                {/* Rental Income */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Rental Income (Year 1)
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <MetricCard
                      label="Gross Annual Rent"
                      value={formatCurrency(results.grossAnnualRentY1, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Net Rent After Tax"
                      value={formatCurrency(results.netRentAfterIncomeTaxY1, inputs.currencyLabel)}
                      variant="highlight"
                    />
                  </div>
                </div>

                {/* Sale Projections */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Sale Projections
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <MetricCard
                      label="Projected Sale Price"
                      value={formatCurrency(results.projectedSalePrice, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Net Sale Proceeds"
                      value={formatCurrency(results.netSaleProceeds, inputs.currencyLabel)}
                      variant="highlight"
                    />
                  </div>
                </div>

                {/* Financial Metrics */}
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                    Financial Metrics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <MetricCard
                      label="Total Paid"
                      value={formatCurrency(results.totalPaid, inputs.currencyLabel)}
                    />
                    <MetricCard
                      label="Total Net Return"
                      value={formatCurrency(results.totalNet, inputs.currencyLabel)}
                      variant={results.totalNet >= 0 ? 'highlight' : 'warning'}
                    />
                    <MetricCard
                      label="Total ROI"
                      value={formatPercent(results.totalROI)}
                      variant={results.totalROI > 0 ? 'highlight' : 'warning'}
                    />
                    <MetricCard
                      label="IRR (Annual)"
                      value={formatPercent(results.irrValue)}
                      variant={results.irrValue && results.irrValue > 0 ? 'highlight' : 'default'}
                    />
                    <MetricCard
                      label="XIRR (Date-based)"
                      value={formatPercent(results.xirrValue)}
                      variant={results.xirrValue && results.xirrValue > 0 ? 'highlight' : 'default'}
                    />
                    <MetricCard
                      label={`NPV @ ${formatPercent(inputs.discountRate)}`}
                      value={formatCurrency(results.npvValue, inputs.currencyLabel)}
                      variant={results.npvValue >= 0 ? 'highlight' : 'warning'}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Share & Export */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Share & Export</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button onClick={generateShareUrl} variant="outline">
                    Generate Share Link
                  </Button>
                  <Button onClick={downloadCSV} variant="outline">
                    Download CSV
                  </Button>
                </div>
                {shareUrl && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="flex-1 px-3 py-2 text-sm border rounded-md bg-muted truncate"
                    />
                    <Button onClick={copyShareUrl} size="sm">
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Cash Flow Table */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Annual Cash Flow Table</CardTitle>
          </CardHeader>
          <CardContent>
            <CashflowTable
              cashFlows={results.cashFlows}
              totals={results.cashFlowTotals}
              currency={inputs.currencyLabel}
            />
          </CardContent>
        </Card>

        {/* Assumptions Banner */}
        <AssumptionsBanner />
      </main>

      {/* Footer */}
      <footer className="border-t mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          Egypt Rental Investment Calculator - All calculations run offline in your browser
        </div>
      </footer>
    </div>
  );
}
