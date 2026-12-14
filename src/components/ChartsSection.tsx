import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LabelList,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import type { HistogramPoint, LineChartPoint, PieChartPoint } from '../types';
import { formatCompactCurrency, formatCurrency } from '../utils/calculations';

interface ChartsSectionProps {
  currency: string;
  totalArrears: number;
  totalStaff: number;
  fundingMixTotal: number;
  lineData: LineChartPoint[];
  pieData: PieChartPoint[];
  histogramData: HistogramPoint[];
}

// Custom marker renderers so scenarios never rely on colour alone
const renderSquareDot = (props: { cx?: number; cy?: number; index?: number }) => {
  const { cx, cy, index } = props;
  if (cx === undefined || cy === undefined) return null;
  return (
    <rect
      key={`sq-${index}`}
      x={cx - 4}
      y={cy - 4}
      width={8}
      height={8}
      fill="#d03b3b"
      stroke="#ffffff"
      strokeWidth={1.5}
    />
  );
};

const renderDiamondDot = (props: { cx?: number; cy?: number; index?: number }) => {
  const { cx, cy, index } = props;
  if (cx === undefined || cy === undefined) return null;
  const size = 5;
  const path = `M ${cx} ${cy - size} L ${cx + size} ${cy} L ${cx} ${cy + size} L ${cx - size} ${cy} Z`;
  return (
    <path
      key={`dia-${index}`}
      d={path}
      fill="#fab219"
      stroke="#ffffff"
      strokeWidth={1.2}
    />
  );
};

const renderCircleDot = (props: { cx?: number; cy?: number; index?: number }) => {
  const { cx, cy, index } = props;
  if (cx === undefined || cy === undefined) return null;
  return (
    <circle
      key={`cir-${index}`}
      cx={cx}
      cy={cy}
      r={4}
      fill="#0ca30c"
      stroke="#ffffff"
      strokeWidth={1.5}
    />
  );
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  currency,
  totalArrears,
  totalStaff,
  fundingMixTotal,
  lineData,
  pieData,
  histogramData,
}) => {
  const month12 = lineData[lineData.length - 1] ?? {
    doNothing: 0,
    partialRecovery: 0,
    fullPlan: 0,
  };

  const criticalStaff = histogramData
    .filter((d) => d.months >= 5)
    .reduce((sum, d) => sum + d.staff, 0);
  const highRiskStaff = histogramData
    .filter((d) => d.months === 3 || d.months === 4)
    .reduce((sum, d) => sum + d.staff, 0);
  const lowerRiskStaff = histogramData
    .filter((d) => d.months <= 2)
    .reduce((sum, d) => sum + d.staff, 0);

  const largestFunding = [...pieData].sort((a, b) => b.percentage - a.percentage)[0];
  const fundingIs100 = Math.abs(fundingMixTotal - 100) < 0.01;

  // Dynamic plain-English readings
  const lineReading =
    month12.fullPlan === 0
      ? `Following the full plan clears ${formatCurrency(totalArrears, currency)} of arrears to ${formatCurrency(0, currency)} by month 12, whereas partial recovery leaves ${formatCurrency(month12.partialRecovery, currency)} owed and doing nothing escalates arrears to ${formatCurrency(month12.doNothing, currency)}.`
      : `Under the current repayment schedule, the full plan ends month 12 with ${formatCurrency(month12.fullPlan, currency)} unpaid, compared with ${formatCurrency(month12.partialRecovery, currency)} under partial recovery and ${formatCurrency(month12.doNothing, currency)} if nothing changes.`;

  const pieReading = largestFunding
    ? `${largestFunding.name} provides the largest share of arrears funding at ${largestFunding.percentage}% (${formatCurrency(largestFunding.amount, currency)}), with all five sources combined targeting ${formatCurrency((fundingMixTotal / 100) * totalArrears, currency)}.`
    : 'Adjust the funding mix percentages above to model how arrears repayments will be financed.';

  const histogramReading =
    totalStaff > 0
      ? `Out of ${totalStaff} staff, ${criticalStaff} (${Math.round((criticalStaff / totalStaff) * 100)}%) are owed 5–6 months (critical resignation risk) and ${highRiskStaff} are owed 3–4 months (high risk), compared with ${lowerRiskStaff} in the 1–2 month lower-risk group.`
      : 'Add staff counts by unpaid months above to view resignation risk distribution.';

  return (
    <section id="charts" aria-labelledby="charts-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 id="charts-heading" className="text-lg sm:text-xl font-semibold text-slate-900">
            Recovery Trajectory, Funding Mix &amp; Resignation Risk
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Estimates based on the inputs above, not guarantees
          </p>
        </div>
      </div>

      {/* Chart 1: Line Graph (Full width focal anchor) */}
      <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-900">
              Predicted Unpaid Salary Over 12 Months (Three Scenarios)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estimates based on the inputs above, not guarantees · Starting arrears (Month 0):{' '}
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {formatCurrency(totalArrears, currency)}
              </span>
            </p>
          </div>

          {/* Non-colour-reliant Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <svg width="24" height="12" aria-hidden="true">
                <line x1="0" y1="6" x2="24" y2="6" stroke="#d03b3b" strokeWidth="2.5" />
                <rect x="8" y="2" width="8" height="8" fill="#d03b3b" />
              </svg>
              <span className="font-medium">Do nothing (solid, square)</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="24" height="12" aria-hidden="true">
                <line
                  x1="0"
                  y1="6"
                  x2="24"
                  y2="6"
                  stroke="#fab219"
                  strokeWidth="2.5"
                  strokeDasharray="4 3"
                />
                <path d="M 12 1 L 17 6 L 12 11 L 7 6 Z" fill="#fab219" />
              </svg>
              <span className="font-medium">Partial recovery (dashed, diamond)</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="24" height="12" aria-hidden="true">
                <line x1="0" y1="6" x2="24" y2="6" stroke="#0ca30c" strokeWidth="2.5" />
                <circle cx="12" cy="6" r="4" fill="#0ca30c" />
              </svg>
              <span className="font-medium">Full plan (solid, circle)</span>
            </div>
          </div>
        </div>

        <div className="h-[320px] sm:h-[360px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 12, right: 20, left: 12, bottom: 22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="monthLabel"
                tick={{ fontSize: 12, fill: '#475569' }}
                stroke="#cbd5e1"
                label={{
                  value: 'Month (M0 = starting arrears)',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#475569',
                  fontSize: 12,
                }}
              />
              <YAxis
                tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                tick={{ fontSize: 12, fill: '#475569' }}
                stroke="#cbd5e1"
                width={68}
                label={{
                  value: `Unpaid salary (${currency})`,
                  angle: -90,
                  position: 'insideLeft',
                  offset: -2,
                  style: { textAnchor: 'middle', fill: '#475569', fontSize: 12 },
                }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const row = payload[0].payload as LineChartPoint;
                  return (
                    <div className="bg-white border border-slate-300 rounded-lg p-3 shadow-sm text-xs space-y-1.5 min-w-[210px]">
                      <div className="font-semibold text-slate-900 border-b border-slate-100 pb-1">
                        Month {row.month} {row.month === 0 ? '(Today)' : ''}
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[#b91c1c] font-medium">■ Do nothing</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrency(row.doNothing, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[#b45309] font-medium">◆ Partial recovery</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrency(row.partialRecovery, currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[#15803d] font-medium">● Full plan</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {formatCurrency(row.fullPlan, currency)}
                        </span>
                      </div>
                      {row.month > 0 && (
                        <div className="pt-1 border-t border-slate-100 flex items-center justify-between gap-4 text-slate-600">
                          <span>Scheduled repayment</span>
                          <span className="font-mono tabular-nums">
                            {formatCurrency(row.repayment, currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="doNothing"
                name="Do nothing"
                stroke="#d03b3b"
                strokeWidth={2.5}
                dot={renderSquareDot}
                activeDot={{ r: 6, fill: '#d03b3b' }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="partialRecovery"
                name="Partial recovery"
                stroke="#fab219"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={renderDiamondDot}
                activeDot={{ r: 6, fill: '#fab219' }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="fullPlan"
                name="Full plan"
                stroke="#0ca30c"
                strokeWidth={2.5}
                dot={renderCircleDot}
                activeDot={{ r: 6, fill: '#0ca30c' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-4 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
          <strong className="font-semibold text-slate-900">What this shows:</strong> {lineReading}
        </p>
      </article>

      {/* Chart 2 & Chart 3 side-by-side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Chart 2: Pie Chart (Funding Sources) */}
        <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                  Funding Sources for Repaying Arrears
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Estimates based on the inputs above, not guarantees
                </p>
              </div>
              <span
                className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                  fundingIs100 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {fundingMixTotal}% allocated
              </span>
            </div>

            {!fundingIs100 && (
              <div className="mb-3 p-2.5 bg-amber-50 border border-amber-300 rounded-lg flex items-center gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span>
                  Warning: Funding sources sum to {fundingMixTotal}%. Adjust inputs to total 100%.
                </span>
              </div>
            )}

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="percentage"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    innerRadius={40}
                    paddingAngle={1.5}
                    isAnimationActive={false}
                    label={(props) => {
                      const pct = Number(props.value ?? 0);
                      const amt = Math.round((pct / 100) * totalArrears);
                      return `${pct}% (${formatCompactCurrency(amt, currency)})`;
                    }}
                    labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} stroke="#ffffff" strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload as PieChartPoint;
                      return (
                        <div className="bg-white border border-slate-300 rounded-lg p-3 shadow-sm text-xs space-y-1">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="font-mono tabular-nums text-slate-700">
                            Share: {item.percentage}%
                          </div>
                          <div className="font-mono tabular-nums font-semibold text-slate-900">
                            Amount: {formatCurrency(item.amount, currency)}
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Accessible Tabular Legend with % and Amount */}
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-xs border-t border-slate-200">
                <thead>
                  <tr className="text-left text-slate-500 border-b border-slate-100">
                    <th className="py-2 font-medium">Funding source</th>
                    <th className="py-2 font-medium text-right">Share</th>
                    <th className="py-2 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pieData.map((row) => (
                    <tr key={row.id}>
                      <td className="py-1.5 font-medium text-slate-800 flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: row.color }}
                          aria-hidden="true"
                        />
                        <span>{row.name}</span>
                      </td>
                      <td className="py-1.5 text-right font-mono tabular-nums text-slate-700">
                        {row.percentage}%
                      </td>
                      <td className="py-1.5 text-right font-mono tabular-nums font-medium text-slate-900">
                        {formatCurrency(row.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
            <strong className="font-semibold text-slate-900">What this shows:</strong> {pieReading}
          </p>
        </article>

        {/* Chart 3: Histogram (Staff by Months Unpaid) */}
        <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                  Staff Count by Months Unpaid (Resignation Risk)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Estimates based on the inputs above, not guarantees · Total:{' '}
                  <span className="font-mono tabular-nums font-medium text-slate-700">
                    {totalStaff} staff
                  </span>
                </p>
              </div>
            </div>

            {/* Risk Legend (never relies on colour alone) */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#0ca30c] inline-block" aria-hidden="true" />
                <span>1–2 mos: Lower risk ({lowerRiskStaff})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#fab219] inline-block" aria-hidden="true" />
                <span>3–4 mos: High risk ({highRiskStaff})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#d03b3b] inline-block" aria-hidden="true" />
                <span>5–6 mos: Critical risk ({criticalStaff})</span>
              </div>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={histogramData}
                  barCategoryGap={0}
                  barGap={0}
                  margin={{ top: 24, right: 12, left: 4, bottom: 22 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 12, fill: '#475569' }}
                    stroke="#cbd5e1"
                    label={{
                      value: 'Months unpaid',
                      position: 'insideBottom',
                      offset: -12,
                      fill: '#475569',
                      fontSize: 12,
                    }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#475569' }}
                    stroke="#cbd5e1"
                    width={46}
                    label={{
                      value: 'Number of staff',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 4,
                      style: { textAnchor: 'middle', fill: '#475569', fontSize: 12 },
                    }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload as HistogramPoint;
                      return (
                        <div className="bg-white border border-slate-300 rounded-lg p-3 shadow-sm text-xs space-y-1">
                          <div className="font-semibold text-slate-900">
                            {item.label} unpaid · {item.riskTier}
                          </div>
                          <div className="font-mono tabular-nums text-slate-800">
                            Staff affected: <strong>{item.staff}</strong>
                          </div>
                          <div className="font-mono tabular-nums text-slate-700">
                            Arrears owed: {formatCurrency(item.arrearsOwed, currency)}
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="staff" name="Staff count" isAnimationActive={false}>
                    {histogramData.map((entry) => (
                      <Cell
                        key={entry.months}
                        fill={entry.color}
                        stroke="#ffffff"
                        strokeWidth={1}
                      />
                    ))}
                    <LabelList
                      dataKey="staff"
                      position="top"
                      formatter={(val) => `${val}`}
                      style={{ fill: '#0f172a', fontSize: 12, fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Cohort Risk Breakdown */}
            <div className="mt-2 grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
              <div>
                <div className="text-emerald-700 font-medium">Lower (1–2m)</div>
                <div className="font-mono tabular-nums text-slate-900 font-semibold">
                  {lowerRiskStaff} staff
                </div>
              </div>
              <div>
                <div className="text-amber-700 font-medium">High (3–4m)</div>
                <div className="font-mono tabular-nums text-slate-900 font-semibold">
                  {highRiskStaff} staff
                </div>
              </div>
              <div>
                <div className="text-red-700 font-medium">Critical (5–6m)</div>
                <div className="font-mono tabular-nums text-slate-900 font-semibold">
                  {criticalStaff} staff
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
            <strong className="font-semibold text-slate-900">What this shows:</strong>{' '}
            {histogramReading}
          </p>
        </article>
      </div>
    </section>
  );
};
