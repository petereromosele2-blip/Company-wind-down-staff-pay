import type { DashboardInputs, DecisionGateState, GateId, ProcessLevel } from '../types';

export const DEFAULT_INPUTS: DashboardInputs = {
  currency: '£',
  staffCount: 40,
  avgMonthlyPay: 2000,
  staffByMonths: {
    1: 2,
    2: 5,
    3: 9,
    4: 12,
    5: 8,
    6: 4,
  },
  // Months 1-12 in full currency units (20k, 35k, 40k, 35k, 30k, 30k, 25k, 22k, 20k, 18k, 15k, 12k)
  repayments: [
    20000, 35000, 40000, 35000, 30000, 30000,
    25000, 22000, 20000, 18000, 15000, 12000,
  ],
  fundingMix: [
    { id: 'debtCollection', label: 'Debt collection', percentage: 35, color: '#2a78d6' },
    { id: 'idleAssets', label: 'Idle asset sales', percentage: 20, color: '#1baf7a' },
    { id: 'costSavings', label: 'Cost savings', percentage: 20, color: '#eda100' },
    { id: 'newSales', label: 'New sales', percentage: 15, color: '#008300' },
    { id: 'investorOrLoan', label: 'Investor or loan', percentage: 10, color: '#4a3aa7' },
  ],
};

export const PROCESS_LEVELS: ProcessLevel[] = [
  {
    id: 'level-1',
    levelNumber: 1,
    title: 'Stabilise',
    deadline: 'Weeks 0–2',
    owner: 'Directors',
    successMeasure: 'Every staff member has a written statement of what they are owed',
    tasks: [
      { id: 'l1-t1', text: 'Count available cash and list every amount owed to each person' },
      { id: 'l1-t2', text: 'Take insolvency and employment law advice immediately, before taking on new debts' },
      { id: 'l1-t3', text: 'Tell staff the truth, in writing, with a date for the next update' },
      { id: 'l1-t4', text: 'Do not promise any payment that cannot be funded' },
    ],
  },
  {
    id: 'level-2',
    levelNumber: 2,
    title: 'Secure cash',
    deadline: 'Weeks 2–6',
    owner: 'Finance',
    successMeasure: 'Current payroll can be met and the first arrears payment is dated',
    tasks: [
      { id: 'l2-t1', text: 'Chase overdue customer invoices' },
      { id: 'l2-t2', text: 'Sell idle assets at fair value and pause non-essential spending' },
      { id: 'l2-t3', text: 'Prepare a 13-week cash flow forecast' },
      { id: 'l2-t4', text: 'Talk to lenders, suppliers and possible investors' },
    ],
  },
  {
    id: 'level-3',
    levelNumber: 3,
    title: 'Repay and retain',
    deadline: 'Months 2–6',
    owner: 'Management and HR',
    successMeasure: 'Repayments on schedule and resignations falling',
    tasks: [
      { id: 'l3-t1', text: 'Pay current salaries first, then arrears on a written schedule, longest-owed first where the law allows' },
      { id: 'l3-t2', text: 'Agree flexible hours or temporary roles only with written consent' },
      { id: 'l3-t3', text: 'Hold a fortnightly staff meeting and name a contact for hardship cases' },
    ],
  },
  {
    id: 'level-4',
    levelNumber: 4,
    title: 'Recover or close responsibly',
    deadline: 'Months 6–12',
    owner: 'Board',
    successMeasure: 'No arrears by month 12',
    tasks: [
      { id: 'l4-t1', text: 'Grow profitable products or services and drop loss-making ones' },
      { id: 'l4-t2', text: 'Clear remaining arrears and build one month of payroll reserve' },
      { id: 'l4-t3', text: 'If closure is unavoidable: appoint a licensed insolvency practitioner and give staff the information they need to claim what they are owed' },
    ],
  },
];

export const GATE_DEFINITIONS: Array<{
  id: GateId;
  label: string;
  timing: string;
  description: string;
}> = [
  {
    id: 'week6',
    label: 'End of Week 6',
    timing: 'Gate 1',
    description: 'Post-cash stabilisation check before entering structured repayment.',
  },
  {
    id: 'month3',
    label: 'End of Month 3',
    timing: 'Gate 2',
    description: 'Mid-point review of peak arrears repayment capacity and retention.',
  },
  {
    id: 'month6',
    label: 'End of Month 6',
    timing: 'Gate 3',
    description: 'Viability checkpoint before final recovery or responsible wind-down.',
  },
];

export const DEFAULT_GATES: Record<GateId, DecisionGateState> = {
  week6: { payrollPaidInFull: null, repaymentsOnSchedule: null },
  month3: { payrollPaidInFull: null, repaymentsOnSchedule: null },
  month6: { payrollPaidInFull: null, repaymentsOnSchedule: null },
};
