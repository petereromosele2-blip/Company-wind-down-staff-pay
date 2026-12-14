import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { GATE_DEFINITIONS } from '../data/defaults';
import type { DecisionGateState, GateAnswer, GateId, GateVerdict } from '../types';
import { getGateVerdict } from '../utils/calculations';

interface DecisionGatesProps {
  gates: Record<GateId, DecisionGateState>;
  onUpdateGate: (
    gateId: GateId,
    field: keyof DecisionGateState,
    value: GateAnswer
  ) => void;
  onResetGates: () => void;
}

const VERDICT_CONFIG: Record<
  GateVerdict,
  {
    label: string;
    guidance: string;
    containerClass: string;
    textClass: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  continue: {
    label: 'Continue',
    guidance:
      'Current payroll was paid in full and arrears repayments are on schedule. Maintain the recovery plan and fortnightly staff updates.',
    containerClass: 'bg-emerald-50 border-emerald-300',
    textClass: 'text-emerald-900',
    Icon: CheckCircle2,
  },
  revise: {
    label: 'Revise plan',
    guidance:
      'One requirement was missed. Update the 13-week cash forecast, trim non-essential spend, and communicate revised dates in writing.',
    containerClass: 'bg-amber-50 border-amber-300',
    textClass: 'text-amber-900',
    Icon: AlertTriangle,
  },
  insolvency: {
    label: 'Get insolvency advice now',
    guidance:
      'Both current payroll and scheduled repayments were missed. Stop taking on new liabilities and seek licensed insolvency advice immediately.',
    containerClass: 'bg-red-50 border-red-300',
    textClass: 'text-red-900',
    Icon: ShieldAlert,
  },
  pending: {
    label: 'Awaiting gate assessment',
    guidance:
      'Answer both questions for the active checkpoint below to determine whether to continue, revise the plan, or seek insolvency advice.',
    containerClass: 'bg-slate-100 border-slate-300',
    textClass: 'text-slate-800',
    Icon: Clock,
  },
};

export const DecisionGates: React.FC<DecisionGatesProps> = ({
  gates,
  onUpdateGate,
  onResetGates,
}) => {
  const [selectedGate, setSelectedGate] = useState<GateId>('week6');

  const activeDefinition =
    GATE_DEFINITIONS.find((g) => g.id === selectedGate) ?? GATE_DEFINITIONS[0];
  const activeGate = gates[selectedGate];
  const activeVerdict = getGateVerdict(activeGate);
  const verdictMeta = VERDICT_CONFIG[activeVerdict];
  const BannerIcon = verdictMeta.Icon;

  return (
    <section
      id="decision-gates"
      aria-labelledby="gates-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Survival checkpoints · Week 6 · Month 3 · Month 6
          </div>
          <h2 id="gates-heading" className="text-lg sm:text-xl font-semibold text-slate-900 mt-1">
            Decision Gates
          </h2>
        </div>

        <button
          type="button"
          onClick={onResetGates}
          className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear gate answers
        </button>
      </div>

      {/* Prominent Status Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${verdictMeta.containerClass}`}
      >
        <div className="flex items-start gap-3">
          <BannerIcon className={`w-6 h-6 shrink-0 mt-0.5 ${verdictMeta.textClass}`} aria-hidden="true" />
          <div>
            <div className={`text-xs font-medium ${verdictMeta.textClass}`}>
              {activeDefinition.timing} ({activeDefinition.label}) Status
            </div>
            <div className={`text-lg font-bold mt-0.5 ${verdictMeta.textClass}`}>
              {verdictMeta.label}
            </div>
            <p className={`text-sm mt-1 leading-relaxed ${verdictMeta.textClass}`}>
              {verdictMeta.guidance}
            </p>
          </div>
        </div>
      </div>

      {/* Three Checkpoint Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {GATE_DEFINITIONS.map((def) => {
          const state = gates[def.id];
          const verdict = getGateVerdict(state);
          const meta = VERDICT_CONFIG[verdict];
          const isSelected = selectedGate === def.id;

          return (
            <div
              key={def.id}
              onClick={() => setSelectedGate(def.id)}
              className={`border rounded-xl p-4 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-slate-900 bg-slate-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <div className="text-xs font-medium text-slate-500">{def.timing}</div>
                  <h3 className="text-sm font-semibold text-slate-900">{def.label}</h3>
                </div>
                <span className={`text-xs font-semibold ${meta.textClass}`}>
                  {verdict === 'pending' ? 'Not answered' : meta.label}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-3 mb-4 leading-relaxed">
                {def.description}
              </p>

              <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                {/* Question 1 */}
                <div>
                  <div className="text-xs font-medium text-slate-800 mb-1.5">
                    1. Was current payroll paid in full?
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGate(def.id);
                        onUpdateGate(def.id, 'payrollPaidInFull', true);
                      }}
                      className={`h-10 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        state.payrollPaidInFull === true
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGate(def.id);
                        onUpdateGate(def.id, 'payrollPaidInFull', false);
                      }}
                      className={`h-10 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        state.payrollPaidInFull === false
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {/* Question 2 */}
                <div>
                  <div className="text-xs font-medium text-slate-800 mb-1.5">
                    2. Are repayments on schedule?
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGate(def.id);
                        onUpdateGate(def.id, 'repaymentsOnSchedule', true);
                      }}
                      className={`h-10 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        state.repaymentsOnSchedule === true
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGate(def.id);
                        onUpdateGate(def.id, 'repaymentsOnSchedule', false);
                      }}
                      className={`h-10 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        state.repaymentsOnSchedule === false
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
