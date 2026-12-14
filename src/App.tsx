/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { ChartsSection } from './components/ChartsSection';
import { DecisionGates } from './components/DecisionGates';
import { InputsPanel } from './components/InputsPanel';
import { ProcessLevels } from './components/ProcessLevels';
import { StaffInfoPanel } from './components/StaffInfoPanel';
import { DEFAULT_GATES, DEFAULT_INPUTS } from './data/defaults';
import type {
  DashboardInputs,
  DecisionGateState,
  GateAnswer,
  GateId,
  StaffBuckets,
} from './types';
import {
  calculateHistogramData,
  calculateLineChartData,
  calculatePieData,
  calculateTotalArrears,
  formatCurrency,
  scaleRepaymentsToArrears,
  scaleStaffBuckets,
  sumStaffBuckets,
} from './utils/calculations';

const STORAGE_KEYS = {
  tasks: 'srp_process_ticks_v1',
  gates: 'srp_decision_gates_v1',
};

function loadJsonFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [inputs, setInputs] = useState<DashboardInputs>(() => ({
    ...DEFAULT_INPUTS,
    staffByMonths: { ...DEFAULT_INPUTS.staffByMonths },
    repayments: [...DEFAULT_INPUTS.repayments],
    fundingMix: DEFAULT_INPUTS.fundingMix.map((f) => ({ ...f })),
  }));

  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(() =>
    loadJsonFromStorage<Record<string, boolean>>(STORAGE_KEYS.tasks, {})
  );

  const [gates, setGates] = useState<Record<GateId, DecisionGateState>>(() =>
    loadJsonFromStorage<Record<GateId, DecisionGateState>>(STORAGE_KEYS.gates, DEFAULT_GATES)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(completedTasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedTasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.gates, JSON.stringify(gates));
    } catch {
      // Ignore storage quota errors
    }
  }, [gates]);

  // Derived financial calculations
  const totalArrears = useMemo(
    () => calculateTotalArrears(inputs.staffByMonths, inputs.avgMonthlyPay),
    [inputs.staffByMonths, inputs.avgMonthlyPay]
  );

  const monthlyPayroll = useMemo(
    () => Math.round(inputs.staffCount * inputs.avgMonthlyPay),
    [inputs.staffCount, inputs.avgMonthlyPay]
  );

  const repaymentsSum = useMemo(
    () => inputs.repayments.reduce((sum, v) => sum + v, 0),
    [inputs.repayments]
  );

  const fundingMixTotal = useMemo(
    () => inputs.fundingMix.reduce((sum, item) => sum + item.percentage, 0),
    [inputs.fundingMix]
  );

  const lineData = useMemo(
    () => calculateLineChartData(totalArrears, monthlyPayroll, inputs.repayments),
    [totalArrears, monthlyPayroll, inputs.repayments]
  );

  const pieData = useMemo(
    () => calculatePieData(inputs.fundingMix, totalArrears),
    [inputs.fundingMix, totalArrears]
  );

  const histogramData = useMemo(
    () => calculateHistogramData(inputs.staffByMonths, inputs.avgMonthlyPay),
    [inputs.staffByMonths, inputs.avgMonthlyPay]
  );

  const atRiskStaffCount = useMemo(
    () =>
      inputs.staffByMonths[3] +
      inputs.staffByMonths[4] +
      inputs.staffByMonths[5] +
      inputs.staffByMonths[6],
    [inputs.staffByMonths]
  );

  const month12Point = lineData[lineData.length - 1];

  // Input handlers
  const handleCurrencyChange = (currency: string) => {
    setInputs((prev) => ({ ...prev, currency }));
  };

  const handleStaffCountChange = (newStaffCount: number) => {
    setInputs((prev) => {
      const scaledBuckets = scaleStaffBuckets(prev.staffByMonths, newStaffCount);
      const newArrears = calculateTotalArrears(scaledBuckets, prev.avgMonthlyPay);
      const scaledRepayments = scaleRepaymentsToArrears(prev.repayments, newArrears);
      return {
        ...prev,
        staffCount: sumStaffBuckets(scaledBuckets),
        staffByMonths: scaledBuckets,
        repayments: scaledRepayments,
      };
    });
  };

  const handleAvgMonthlyPayChange = (newAvgPay: number) => {
    setInputs((prev) => {
      const newArrears = calculateTotalArrears(prev.staffByMonths, newAvgPay);
      const scaledRepayments = scaleRepaymentsToArrears(prev.repayments, newArrears);
      return {
        ...prev,
        avgMonthlyPay: newAvgPay,
        repayments: scaledRepayments,
      };
    });
  };

  const handleBucketChange = (months: keyof StaffBuckets, count: number) => {
    setInputs((prev) => {
      const nextBuckets: StaffBuckets = {
        ...prev.staffByMonths,
        [months]: count,
      };
      const nextStaff = sumStaffBuckets(nextBuckets);
      const newArrears = calculateTotalArrears(nextBuckets, prev.avgMonthlyPay);
      const scaledRepayments = scaleRepaymentsToArrears(prev.repayments, newArrears);
      return {
        ...prev,
        staffCount: nextStaff,
        staffByMonths: nextBuckets,
        repayments: scaledRepayments,
      };
    });
  };

  const handleRepaymentChange = (monthIndex: number, amountInCurrency: number) => {
    setInputs((prev) => {
      const next = [...prev.repayments];
      next[monthIndex] = Math.max(0, amountInCurrency);
      return { ...prev, repayments: next };
    });
  };

  const handleScaleRepaymentsToArrears = () => {
    setInputs((prev) => ({
      ...prev,
      repayments: scaleRepaymentsToArrears(prev.repayments, totalArrears),
    }));
  };

  const handleFundingMixChange = (
    id: DashboardInputs['fundingMix'][number]['id'],
    percentage: number
  ) => {
    setInputs((prev) => ({
      ...prev,
      fundingMix: prev.fundingMix.map((item) =>
        item.id === id ? { ...item, percentage } : item
      ),
    }));
  };

  const handleNormalizeFundingMix = () => {
    setInputs((prev) => {
      const sum = prev.fundingMix.reduce((s, i) => s + i.percentage, 0);
      if (sum <= 0) {
        return {
          ...prev,
          fundingMix: DEFAULT_INPUTS.fundingMix.map((f) => ({ ...f })),
        };
      }
      const exacts = prev.fundingMix.map((i) => (i.percentage / sum) * 100);
      const floors = exacts.map((v) => Math.floor(v));
      const rem = 100 - floors.reduce((s, v) => s + v, 0);
      const order = exacts
        .map((v, idx) => ({ idx, frac: v - floors[idx] }))
        .sort((a, b) => b.frac - a.frac);
      for (let i = 0; i < rem; i++) {
        floors[order[i % order.length].idx] += 1;
      }
      return {
        ...prev,
        fundingMix: prev.fundingMix.map((item, idx) => ({
          ...item,
          percentage: floors[idx],
        })),
      };
    });
  };

  const handleResetDefaults = () => {
    setInputs({
      ...DEFAULT_INPUTS,
      staffByMonths: { ...DEFAULT_INPUTS.staffByMonths },
      repayments: [...DEFAULT_INPUTS.repayments],
      fundingMix: DEFAULT_INPUTS.fundingMix.map((f) => ({ ...f })),
    });
  };

  const handleToggleTask = (taskId: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const handleResetTasks = () => {
    setCompletedTasks({});
  };

  const handleUpdateGate = (
    gateId: GateId,
    field: keyof DecisionGateState,
    value: GateAnswer
  ) => {
    setGates((prev) => ({
      ...prev,
      [gateId]: {
        ...prev[gateId],
        [field]: value,
      },
    }));
  };

  const handleResetGates = () => {
    setGates(DEFAULT_GATES);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Salary Recovery Planner
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#inputs"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Inputs
            </a>
            <a
              href="#charts"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Charts
            </a>
            <a
              href="#decision-gates"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Decision Gates
            </a>
            <a
              href="#action-plan"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Action Plan
            </a>
            <a
              href="#staff-rights"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Staff Rights
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Reset Defaults
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Hero Overview & KPI Strip */}
        <section aria-labelledby="overview-heading" className="space-y-5">
          <div className="max-w-3xl">
            <div className="text-xs font-medium text-slate-500">
              Turnaround &amp; insolvency planning · Client-side calculator · No data leaves your browser
            </div>
            <h1
              id="overview-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance"
            >
              Salary Recovery &amp; Business Rescue Dashboard
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Model how unpaid wages will evolve over 12 months, test repayment and funding options,
              track survival checkpoints, and protect employees if wind-down becomes unavoidable.
            </p>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500">Total salary arrears owed</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {formatCurrency(totalArrears, inputs.currency)}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Across {inputs.staffCount} staff · Estimates based on inputs
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500">Monthly payroll commitment</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {formatCurrency(monthlyPayroll, inputs.currency)}
              </div>
              <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {inputs.staffCount} × {formatCurrency(inputs.avgMonthlyPay, inputs.currency)}/mo
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500">Full plan vs Do nothing (M12)</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
                {formatCurrency(month12Point?.fullPlan ?? 0, inputs.currency)}
              </div>
              <div className="text-xs text-red-700 mt-1 font-mono tabular-nums">
                Do nothing: {formatCurrency(month12Point?.doNothing ?? 0, inputs.currency)}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500">High &amp; critical resignation risk</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {atRiskStaffCount} / {inputs.staffCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Staff unpaid for 3–6 months
              </div>
            </div>
          </div>
        </section>

        {/* Editable Inputs */}
        <InputsPanel
          inputs={inputs}
          totalArrears={totalArrears}
          monthlyPayroll={monthlyPayroll}
          repaymentsSum={repaymentsSum}
          fundingMixTotal={fundingMixTotal}
          onCurrencyChange={handleCurrencyChange}
          onStaffCountChange={handleStaffCountChange}
          onAvgMonthlyPayChange={handleAvgMonthlyPayChange}
          onBucketChange={handleBucketChange}
          onRepaymentChange={handleRepaymentChange}
          onScaleRepaymentsToArrears={handleScaleRepaymentsToArrears}
          onFundingMixChange={handleFundingMixChange}
          onNormalizeFundingMix={handleNormalizeFundingMix}
          onResetDefaults={handleResetDefaults}
        />

        {/* Charts */}
        <ChartsSection
          currency={inputs.currency}
          totalArrears={totalArrears}
          totalStaff={inputs.staffCount}
          fundingMixTotal={fundingMixTotal}
          lineData={lineData}
          pieData={pieData}
          histogramData={histogramData}
        />

        {/* Decision Gates */}
        <DecisionGates
          gates={gates}
          onUpdateGate={handleUpdateGate}
          onResetGates={handleResetGates}
        />

        {/* Four Levels of Process Activities */}
        <ProcessLevels
          completedTasks={completedTasks}
          onToggleTask={handleToggleTask}
          onResetTasks={handleResetTasks}
        />

        {/* Staff Information Panel */}
        <StaffInfoPanel />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            All projections are estimates based on the inputs above, not guarantees, and do not
            constitute legal or insolvency advice.
          </span>
          <span>Runs 100% locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}
