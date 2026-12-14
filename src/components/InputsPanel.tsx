import React, { useState } from 'react';
import { AlertTriangle, RotateCcw, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import type { DashboardInputs, StaffBuckets } from '../types';
import { formatCurrency } from '../utils/calculations';

interface InputsPanelProps {
  inputs: DashboardInputs;
  totalArrears: number;
  monthlyPayroll: number;
  repaymentsSum: number;
  fundingMixTotal: number;
  onCurrencyChange: (currency: string) => void;
  onStaffCountChange: (staffCount: number) => void;
  onAvgMonthlyPayChange: (avgPay: number) => void;
  onBucketChange: (months: keyof StaffBuckets, count: number) => void;
  onRepaymentChange: (monthIndex: number, amountInCurrency: number) => void;
  onScaleRepaymentsToArrears: () => void;
  onFundingMixChange: (id: DashboardInputs['fundingMix'][number]['id'], percentage: number) => void;
  onNormalizeFundingMix: () => void;
  onResetDefaults: () => void;
}

const CURRENCY_OPTIONS = ['£', '$', '€'];

export const InputsPanel: React.FC<InputsPanelProps> = ({
  inputs,
  totalArrears,
  monthlyPayroll,
  repaymentsSum,
  fundingMixTotal,
  onCurrencyChange,
  onStaffCountChange,
  onAvgMonthlyPayChange,
  onBucketChange,
  onRepaymentChange,
  onScaleRepaymentsToArrears,
  onFundingMixChange,
  onNormalizeFundingMix,
  onResetDefaults,
}) => {
  const [showRepaymentInputs, setShowRepaymentInputs] = useState(true);

  const repaymentDiff = Math.round(repaymentsSum - totalArrears);
  const repaymentsMatch = Math.abs(repaymentDiff) <= 1;
  const fundingIs100 = Math.abs(fundingMixTotal - 100) < 0.01;

  return (
    <section
      id="inputs"
      aria-labelledby="inputs-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Model assumptions</span>
            <span aria-hidden="true">·</span>
            <span>Updates all projections in browser</span>
          </div>
          <h2 id="inputs-heading" className="text-lg sm:text-xl font-semibold text-slate-900 mt-1">
            Company Payroll, Arrears &amp; Repayment Inputs
          </h2>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset to defaults</span>
        </button>
      </div>

      {/* Core Parameters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
        {/* Column 1: Payroll & Currency */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">1. Payroll &amp; Workforce</h3>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="currency-select" className="block text-xs font-medium text-slate-600 mb-1.5">
                Currency
              </label>
              <select
                id="currency-select"
                value={CURRENCY_OPTIONS.includes(inputs.currency) ? inputs.currency : 'custom'}
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    onCurrencyChange(e.target.value);
                  }
                }}
                className="w-full h-11 px-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              >
                <option value="£">£ (GBP)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
              </select>
            </div>

            <div>
              <label htmlFor="staff-count" className="block text-xs font-medium text-slate-600 mb-1.5">
                Total staff
              </label>
              <input
                id="staff-count"
                type="number"
                min={0}
                step={1}
                value={inputs.staffCount}
                onChange={(e) => {
                  const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                  onStaffCountChange(val);
                }}
                className="w-full h-11 px-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label htmlFor="avg-pay" className="block text-xs font-medium text-slate-600 mb-1.5">
                Avg monthly pay
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500">
                  {inputs.currency}
                </span>
                <input
                  id="avg-pay"
                  type="number"
                  min={0}
                  step={50}
                  value={inputs.avgMonthlyPay}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    onAvgMonthlyPayChange(val);
                  }}
                  className="w-full h-11 pl-7 pr-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600">Monthly payroll (staff × avg pay)</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {formatCurrency(monthlyPayroll, inputs.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Total salary arrears owed</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {formatCurrency(totalArrears, inputs.currency)}
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Changing staff or average pay automatically scales the 12 monthly repayments in proportion so the full plan still clears arrears.
          </p>
        </div>

        {/* Column 2: Staff by months unpaid */}
        <div className="lg:col-span-4 lg:border-l lg:border-slate-200 lg:pl-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">2. Staff by Months Unpaid</h3>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              Sum: {inputs.staffCount} staff
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {([1, 2, 3, 4, 5, 6] as Array<keyof StaffBuckets>).map((m) => {
              const riskLabel = m <= 2 ? 'Lower' : m <= 4 ? 'High' : 'Critical';
              const riskTextClass =
                m <= 2 ? 'text-emerald-700' : m <= 4 ? 'text-amber-700' : 'text-red-700';
              return (
                <div key={m}>
                  <label
                    htmlFor={`bucket-${m}`}
                    className="flex items-center justify-between text-xs mb-1"
                  >
                    <span className="font-medium text-slate-700">
                      {m} {m === 1 ? 'mo' : 'mos'}
                    </span>
                    <span className={`font-medium ${riskTextClass}`}>{riskLabel}</span>
                  </label>
                  <input
                    id={`bucket-${m}`}
                    type="number"
                    min={0}
                    step={1}
                    value={inputs.staffByMonths[m]}
                    onChange={(e) => {
                      const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                      onBucketChange(m, val);
                    }}
                    className="w-full h-11 px-3 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                  />
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">
            Resignation risk rises sharply after 2 months unpaid. Editing a bucket updates total staff and arrears automatically.
          </p>
        </div>

        {/* Column 3: Funding Mix */}
        <div className="lg:col-span-4 lg:border-l lg:border-slate-200 lg:pl-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">3. Funding Mix (%)</h3>
            <span
              className={`text-xs font-mono font-semibold tabular-nums ${
                fundingIs100 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              Total: {fundingMixTotal.toFixed(0)}%
            </span>
          </div>

          <div className="space-y-2">
            {inputs.fundingMix.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`mix-${item.id}`}
                  className="flex items-center gap-2 text-xs font-medium text-slate-700 min-w-0 truncate"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </label>
                <div className="relative w-24 shrink-0">
                  <input
                    id={`mix-${item.id}`}
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={item.percentage}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      onFundingMixChange(item.id, val);
                    }}
                    className="w-full h-9 pl-2.5 pr-6 text-xs font-mono tabular-nums text-right text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                    %
                  </span>
                </div>
              </div>
            ))}
          </div>

          {!fundingIs100 && (
            <div
              role="alert"
              className="mt-2 p-3 bg-amber-50 border border-amber-300 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Funding mix totals <strong>{fundingMixTotal}%</strong> instead of 100%. Adjust sources or normalise.
                </span>
              </div>
              <button
                type="button"
                onClick={onNormalizeFundingMix}
                className="px-2.5 py-1.5 text-xs font-medium text-amber-900 bg-amber-200/70 hover:bg-amber-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Normalise to 100%
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Repayment Schedule (Months 1-12) */}
      <div className="mt-6 pt-5 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-900">
              4. Full Plan Monthly Repayments (Months 1–12, in {inputs.currency} thousands)
            </h3>
            <button
              type="button"
              onClick={() => setShowRepaymentInputs((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <span>{showRepaymentInputs ? 'Hide schedule' : 'Edit schedule'}</span>
              {showRepaymentInputs ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-slate-600">
              Planned repayments:{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {formatCurrency(repaymentsSum, inputs.currency)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <span className={repaymentsMatch ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
              {repaymentsMatch
                ? 'Matches total arrears'
                : `${repaymentDiff > 0 ? '+' : ''}${formatCurrency(repaymentDiff, inputs.currency)} vs arrears`}
            </span>
            {!repaymentsMatch && (
              <button
                type="button"
                onClick={onScaleRepaymentsToArrears}
                className="px-2.5 py-1 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Scale to match arrears
              </button>
            )}
          </div>
        </div>

        {showRepaymentInputs && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2.5">
            {inputs.repayments.map((amount, idx) => {
              const inThousands = Number((amount / 1000).toFixed(2));
              return (
                <div key={idx}>
                  <label
                    htmlFor={`repay-m${idx + 1}`}
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    M{idx + 1}
                  </label>
                  <div className="relative">
                    <input
                      id={`repay-m${idx + 1}`}
                      type="number"
                      min={0}
                      step={0.5}
                      value={inThousands}
                      onChange={(e) => {
                        const kVal = Math.max(0, Number(e.target.value) || 0);
                        onRepaymentChange(idx, Math.round(kVal * 1000));
                      }}
                      className="w-full h-10 pl-2 pr-5 text-xs font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
                    />
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-slate-400">
                      k
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
