import type {
  DashboardInputs,
  DecisionGateState,
  GateVerdict,
  HistogramPoint,
  LineChartPoint,
  PieChartPoint,
  RiskTier,
  StaffBuckets,
} from '../types';

const MONTHS_KEYS: Array<keyof StaffBuckets> = [1, 2, 3, 4, 5, 6];

export function sumStaffBuckets(buckets: StaffBuckets): number {
  return MONTHS_KEYS.reduce((sum, m) => sum + Math.max(0, Math.round(buckets[m] || 0)), 0);
}

export function calculateTotalArrears(buckets: StaffBuckets, avgMonthlyPay: number): number {
  const safePay = Math.max(0, avgMonthlyPay);
  return MONTHS_KEYS.reduce((sum, m) => sum + Math.max(0, buckets[m] || 0) * m * safePay, 0);
}

/**
 * Scales the 6 unpaid-month staff buckets proportionally to match a new total staff count
 * while preserving integer counts using the largest-remainder method.
 */
export function scaleStaffBuckets(current: StaffBuckets, targetStaff: number): StaffBuckets {
  const safeTarget = Math.max(0, Math.round(targetStaff));
  const currentTotal = sumStaffBuckets(current);

  if (safeTarget === 0) {
    return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  }

  // Fallback weights if currentTotal is 0
  const baseWeights: Record<keyof StaffBuckets, number> =
    currentTotal > 0
      ? current
      : { 1: 2, 2: 5, 3: 9, 4: 12, 5: 8, 6: 4 };
  const weightSum = MONTHS_KEYS.reduce((s, m) => s + baseWeights[m], 0);

  const exacts = MONTHS_KEYS.map((m) => (baseWeights[m] / weightSum) * safeTarget);
  const floors = exacts.map((v) => Math.floor(v));
  let remainder = safeTarget - floors.reduce((s, v) => s + v, 0);

  const order = MONTHS_KEYS.map((m, idx) => ({
    idx,
    frac: exacts[idx] - floors[idx],
  })).sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i++) {
    floors[order[i % order.length].idx] += 1;
  }

  return {
    1: floors[0],
    2: floors[1],
    3: floors[2],
    4: floors[3],
    5: floors[4],
    6: floors[5],
  };
}

/**
 * Scales the 12 monthly repayments proportionally so their sum matches targetArrears exactly.
 */
export function scaleRepaymentsToArrears(repayments: number[], targetArrears: number): number[] {
  const safeTarget = Math.max(0, Math.round(targetArrears));
  if (safeTarget === 0) {
    return Array(12).fill(0);
  }

  const clean = repayments.map((r) => Math.max(0, r));
  const currentSum = clean.reduce((s, v) => s + v, 0);

  // If current sum is 0, fall back to the default profile proportions
  const weights =
    currentSum > 0
      ? clean
      : [20000, 35000, 40000, 35000, 30000, 30000, 25000, 22000, 20000, 18000, 15000, 12000];
  const weightSum = weights.reduce((s, v) => s + v, 0);

  const exacts = weights.map((w) => (w / weightSum) * safeTarget);
  const floors = exacts.map((v) => Math.floor(v));
  const remainder = safeTarget - floors.reduce((s, v) => s + v, 0);

  const order = exacts
    .map((val, idx) => ({ idx, frac: val - floors[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i++) {
    floors[order[i % order.length].idx] += 1;
  }

  return floors;
}

export function calculateLineChartData(
  totalArrears: number,
  monthlyPayroll: number,
  repayments: number[]
): LineChartPoint[] {
  const points: LineChartPoint[] = [];

  let doNothing = totalArrears;
  let partialRecovery = totalArrears;
  let fullPlan = totalArrears;

  points.push({
    month: 0,
    monthLabel: 'M0',
    doNothing: Math.round(doNothing),
    partialRecovery: Math.round(partialRecovery),
    fullPlan: Math.round(fullPlan),
    repayment: 0,
  });

  for (let m = 1; m <= 12; m++) {
    const repayment = repayments[m - 1] ?? 0;
    doNothing = doNothing + 0.6 * monthlyPayroll;
    partialRecovery = Math.max(0, partialRecovery + 0.1 * monthlyPayroll - 0.5 * repayment);
    fullPlan = Math.max(0, fullPlan - repayment);

    points.push({
      month: m,
      monthLabel: `M${m}`,
      doNothing: Math.round(doNothing),
      partialRecovery: Math.round(partialRecovery),
      fullPlan: Math.round(fullPlan),
      repayment: Math.round(repayment),
    });
  }

  return points;
}

export function calculatePieData(
  fundingMix: DashboardInputs['fundingMix'],
  totalArrears: number
): PieChartPoint[] {
  return fundingMix.map((item) => ({
    id: item.id,
    name: item.label,
    percentage: item.percentage,
    amount: Math.round((item.percentage / 100) * totalArrears),
    color: item.color,
  }));
}

export function getRiskTier(months: number): { riskTier: RiskTier; color: string } {
  if (months <= 2) {
    return { riskTier: 'Lower risk', color: '#0ca30c' };
  }
  if (months <= 4) {
    return { riskTier: 'High risk', color: '#fab219' };
  }
  return { riskTier: 'Critical risk', color: '#d03b3b' };
}

export function calculateHistogramData(
  staffByMonths: StaffBuckets,
  avgMonthlyPay: number
): HistogramPoint[] {
  return MONTHS_KEYS.map((months) => {
    const staff = Math.max(0, Math.round(staffByMonths[months] || 0));
    const { riskTier, color } = getRiskTier(months);
    return {
      months,
      label: `${months} ${months === 1 ? 'month' : 'months'}`,
      shortLabel: `${months}m`,
      staff,
      arrearsOwed: Math.round(staff * months * Math.max(0, avgMonthlyPay)),
      riskTier,
      color,
    };
  });
}

export function getGateVerdict(gate: DecisionGateState): GateVerdict {
  if (gate.payrollPaidInFull === null || gate.repaymentsOnSchedule === null) {
    return 'pending';
  }
  if (gate.payrollPaidInFull && gate.repaymentsOnSchedule) {
    return 'continue';
  }
  if (!gate.payrollPaidInFull && !gate.repaymentsOnSchedule) {
    return 'insolvency';
  }
  return 'revise';
}

export function formatCurrency(value: number, currency: string): string {
  const abs = Math.abs(Math.round(value));
  const formatted = abs.toLocaleString('en-GB');
  return value < 0 ? `-${currency}${formatted}` : `${currency}${formatted}`;
}

export function formatCompactCurrency(value: number, currency: string): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${currency}${(value / 1_000_000).toFixed(2)}m`;
  }
  if (abs >= 1_000) {
    const k = value / 1_000;
    const str = Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1);
    return `${currency}${str}k`;
  }
  return formatCurrency(value, currency);
}
