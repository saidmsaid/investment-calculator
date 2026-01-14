'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function AssumptionsBanner() {
  return (
    <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
      <AlertTitle className="text-sm font-medium">Model Assumptions</AlertTitle>
      <AlertDescription className="text-xs text-muted-foreground mt-2 space-y-1">
        <ul className="list-disc list-inside space-y-0.5">
          <li>Annual installments are approximated by spreading the total installment amount evenly across the payment term years.</li>
          <li>Rent grows at a constant annual rate from Year 1 onwards.</li>
          <li>Sale happens at the end of the holding period year.</li>
          <li>Taxes and expenses are modeled as simple percentages of collected rent.</li>
          <li>No financing costs or interest are included (installments are interest-free).</li>
          <li>IRR and XIRR calculations use Newton-Raphson with bisection fallback.</li>
        </ul>
      </AlertDescription>
    </Alert>
  );
}
