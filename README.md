# Egypt Rental Investment Calculator

A responsive web application that helps analyze whether buying an apartment in Egypt on an installment plan is a good long-term rental investment.

## Features

- Calculate ROI, IRR, XIRR, and NPV for rental property investments
- Model installment payment plans with down payment and quarterly payments
- Project rental income with annual growth
- Account for vacancy, operating expenses, property tax, and income tax
- View detailed annual cash flow table
- Export cash flows to CSV
- Share scenarios via URL
- Save and load scenarios locally
- Fully offline - all calculations run in the browser

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **Testing**: Vitest

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd investment-calculator

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
# Create production build
npm run build

# Start production server
npm start
```

### Testing

```bash
# Run tests once
npm run test:run

# Run tests in watch mode
npm run test
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Main calculator page
│   ├── about/
│   │   └── page.tsx      # About page with assumptions
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── InputField.tsx    # Input field with validation
│   ├── MetricCard.tsx    # Result metric display
│   ├── CashflowTable.tsx # Annual cash flow table
│   ├── ScenarioManager.tsx # Save/load scenarios
│   └── AssumptionsBanner.tsx # Model assumptions
└── lib/
    ├── finance.ts        # Financial calculations (NPV, IRR, XIRR)
    ├── finance.test.ts   # Unit tests for finance functions
    ├── model.ts          # Investment model computation
    └── utils.ts          # Utility functions
```

## Input Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| Currency Label | EGP | Display currency |
| Purchase Price | 2,000,000 | Total property price |
| Down Payment % | 10% | Percentage paid upfront |
| Payment Term | 8 years | Duration of installment plan |
| Payments Per Year | 4 | Number of installment payments per year |
| Holding Period | 10 years | How long to hold before selling |
| Monthly Rent (Year 1) | 12,000 | Gross monthly rent in first year |
| Annual Rent Growth | 5% | Yearly rent increase |
| Vacancy Allowance | 5% | Expected vacancy rate |
| Operating Expenses | 15% | % of rent for maintenance/management |
| Property Tax | 7% | % of rent for property taxes |
| Income Tax | 0% | Tax on rental profit |
| Purchase Closing Costs | 3% | Buyer transaction costs |
| Sale Transaction Costs | 5% | Seller transaction costs |
| Annual Appreciation | 7% | Property value growth rate |
| Discount Rate | 15% | Required rate of return for NPV |

## Financial Metrics

- **Total ROI**: Total net profit divided by total investment
- **IRR**: Annual internal rate of return (assumes regular periods)
- **XIRR**: Date-based internal rate of return (more accurate)
- **NPV**: Net present value at your required return rate

## Deployment

The app can be deployed to any platform supporting Next.js:

- **Vercel**: `vercel deploy`
- **Netlify**: Configure build command as `npm run build`
- **Docker**: Build using standard Next.js Dockerfile

For static export (fully offline):

```bash
# Add to next.config.js: output: 'export'
npm run build
# Serve the 'out' directory
```

## License

MIT
