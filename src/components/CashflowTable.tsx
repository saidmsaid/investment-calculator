'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CashFlowEntry } from '@/lib/model';
import { formatCurrency } from '@/lib/finance';

interface CashflowTableProps {
  cashFlows: CashFlowEntry[];
  totals: {
    netRent: number;
    installments: number;
    otherCosts: number;
    saleProceeds: number;
    netCashFlow: number;
  };
  currency: string;
}

export function CashflowTable({ cashFlows, totals, currency }: CashflowTableProps) {
  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatNum = (value: number) => {
    return formatCurrency(value, currency);
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Year</TableHead>
            <TableHead className="w-28">Date</TableHead>
            <TableHead className="text-right">Net Rent</TableHead>
            <TableHead className="text-right">Installments</TableHead>
            <TableHead className="text-right">Other Costs</TableHead>
            <TableHead className="text-right">Sale Proceeds</TableHead>
            <TableHead className="text-right">Net Cash Flow</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cashFlows.map((cf) => (
            <TableRow key={cf.year}>
              <TableCell className="font-medium">{cf.year}</TableCell>
              <TableCell>{formatDate(cf.date)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNum(cf.netRent)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-red-600 dark:text-red-400">
                {cf.installments > 0 ? `-${formatNum(cf.installments)}` : formatNum(0)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-red-600 dark:text-red-400">
                {cf.otherCosts > 0 ? `-${formatNum(cf.otherCosts)}` : formatNum(0)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-green-600 dark:text-green-400">
                {formatNum(cf.saleProceeds)}
              </TableCell>
              <TableCell className={`text-right tabular-nums font-medium ${
                cf.netCashFlow >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {formatNum(cf.netCashFlow)}
              </TableCell>
            </TableRow>
          ))}
          <TableRow className="font-bold bg-muted/50">
            <TableCell>Total</TableCell>
            <TableCell></TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNum(totals.netRent)}
            </TableCell>
            <TableCell className="text-right tabular-nums text-red-600 dark:text-red-400">
              -{formatNum(totals.installments)}
            </TableCell>
            <TableCell className="text-right tabular-nums text-red-600 dark:text-red-400">
              -{formatNum(totals.otherCosts)}
            </TableCell>
            <TableCell className="text-right tabular-nums text-green-600 dark:text-green-400">
              {formatNum(totals.saleProceeds)}
            </TableCell>
            <TableCell className={`text-right tabular-nums ${
              totals.netCashFlow >= 0
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            }`}>
              {formatNum(totals.netCashFlow)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
