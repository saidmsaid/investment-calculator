import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl md:text-2xl font-bold text-foreground">
            <Link href="/" className="hover:underline">
              Egypt Rental Investment Calculator
            </Link>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            About this calculator
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert">
            <p>
              This calculator helps investors analyze the potential returns of buying
              an apartment in Egypt using an installment payment plan and renting it out.
              It computes key financial metrics including IRR, XIRR, NPV, and ROI.
            </p>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Model Assumptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h3 className="font-medium mb-2">Payment Structure</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Down payment is paid at year 0 along with purchase closing costs</li>
                <li>Remaining amount is paid in equal installments over the payment term</li>
                <li>Installments are modeled as annual totals (quarterly payments × 4)</li>
                <li>No interest is charged on installments (common in Egypt real estate)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium mb-2">Rental Income</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Rent starts from Year 1 (assumes immediate rental after purchase)</li>
                <li>Rent grows at a constant annual rate</li>
                <li>Vacancy reduces gross rent by a fixed percentage</li>
                <li>Operating expenses and property tax are percentages of collected rent</li>
                <li>Income tax is applied to net operating income (NOI)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium mb-2">Property Sale</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Property is sold at the end of the holding period</li>
                <li>Sale price = Purchase price × (1 + appreciation)^years</li>
                <li>Sale transaction costs are deducted from gross sale proceeds</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium mb-2">Early Sale Warning</h3>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>If holding period is less than payment term, a warning is displayed</li>
                <li>Installments are only included up to the sale year</li>
                <li>Remaining installment obligations are not included after sale</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Financial Metrics Explained</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h3 className="font-medium mb-2">Total ROI</h3>
              <p className="text-muted-foreground">
                Total Return on Investment = Total Net Cash Flow / Total Amount Paid.
                Shows the total profit as a percentage of your total investment.
              </p>
            </div>

            <div>
              <h3 className="font-medium mb-2">IRR (Internal Rate of Return)</h3>
              <p className="text-muted-foreground">
                The discount rate that makes NPV equal to zero. Assumes cash flows
                occur at the end of each period. Useful for comparing investments
                with different time horizons.
              </p>
            </div>

            <div>
              <h3 className="font-medium mb-2">XIRR</h3>
              <p className="text-muted-foreground">
                Similar to IRR but uses specific dates for each cash flow.
                More accurate when cash flows don&apos;t occur at regular intervals.
              </p>
            </div>

            <div>
              <h3 className="font-medium mb-2">NPV (Net Present Value)</h3>
              <p className="text-muted-foreground">
                The sum of all cash flows discounted to present value using your
                required rate of return (discount rate). A positive NPV means
                the investment exceeds your required return.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Limitations</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <ul className="list-disc list-inside space-y-1">
              <li>This is a simplified model for educational purposes</li>
              <li>Actual returns may vary based on market conditions</li>
              <li>Does not account for maintenance capital expenditures</li>
              <li>Does not model month-by-month cash flows</li>
              <li>Currency inflation effects are not explicitly modeled</li>
              <li>Does not account for leverage or financing costs</li>
              <li>Tax calculations are simplified</li>
            </ul>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-primary hover:underline font-medium"
          >
            ← Back to Calculator
          </Link>
        </div>
      </main>
    </div>
  );
}
