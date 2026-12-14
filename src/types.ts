export type RiskTier = 'Lower risk' | 'High risk' | 'Critical risk';

export interface StaffBuckets {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
  6: number;
}

export interface FundingMixItem {
  id: 'debtCollection' | 'idleAssets' | 'costSavings' | 'newSales' | 'investorOrLoan';
  label: string;
  percentage: number;
  color: string;
}

export interface DashboardInputs {
  currency: string;
  staffCount: number;
  avgMonthlyPay: number;
  staffByMonths: StaffBuckets;
  repayments: number[]; // 12 monthly repayments in full currency units
  fundingMix: FundingMixItem[];
}

export interface LineChartPoint {
  month: number;
  monthLabel: string;
  doNothing: number;
  partialRecovery: number;
  fullPlan: number;
  repayment: number;
}

export interface PieChartPoint {
  id: string;
  name: string;
  percentage: number;
  amount: number;
  color: string;
}

export interface HistogramPoint {
  months: number;
  label: string;
  shortLabel: string;
  staff: number;
  arrearsOwed: number;
  riskTier: RiskTier;
  color: string;
}

export interface ProcessTask {
  id: string;
  text: string;
}

export interface ProcessLevel {
  id: string;
  levelNumber: number;
  title: string;
  deadline: string;
  owner: string;
  successMeasure: string;
  tasks: ProcessTask[];
}

export type GateAnswer = boolean | null;

export interface DecisionGateState {
  payrollPaidInFull: GateAnswer;
  repaymentsOnSchedule: GateAnswer;
}

export type GateId = 'week6' | 'month3' | 'month6';

export type GateVerdict = 'continue' | 'revise' | 'insolvency' | 'pending';
