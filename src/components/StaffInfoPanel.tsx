import React from 'react';
import { ExternalLink, Info, Lock } from 'lucide-react';

export const StaffInfoPanel: React.FC = () => {
  return (
    <section
      id="staff-rights"
      aria-labelledby="staff-info-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start gap-3 pb-4 border-b border-slate-200">
        <Info className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <div className="text-xs font-medium text-slate-500">
            Employee rights &amp; statutory protection
          </div>
          <h2 id="staff-info-heading" className="text-lg sm:text-xl font-semibold text-slate-900 mt-0.5">
            Staff Information &amp; Statutory Rights
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-700 leading-relaxed">
        <div className="space-y-3">
          <p>
            <strong className="font-semibold text-slate-900">Rules depend on the country.</strong>{' '}
            Statutory wage guarantees, notice pay rules, and insolvency claim procedures vary by
            jurisdiction, so management and employees should confirm local employment law before
            making binding decisions.
          </p>
          <p>
            <strong className="font-semibold text-slate-900">For the UK:</strong> If an employer is
            formally insolvent (such as administration or liquidation), employees can apply to the
            government&apos;s Redundancy Payments Service for certain money owed, including up to{' '}
            <strong className="font-semibold text-slate-900">8 weeks of unpaid wages</strong>,
            capped at <strong className="font-semibold text-slate-900">£751 a week</strong>.
            Statutory limits change periodically—always check the current limits on GOV.UK.
          </p>
          <div>
            <a
              href="https://www.gov.uk/your-rights-if-your-employer-is-insolvent"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900"
            >
              <span>Check current UK limits on GOV.UK</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="space-y-3 md:border-l md:border-slate-200 md:pl-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Practical steps for staff before resigning
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>
              Keep copies of all payslips, employment contracts, tax records, and written
              correspondence confirming unpaid wages.
            </li>
            <li>
              Request a clear written statement of total arrears owed and any agreed repayment dates.
            </li>
            <li>
              Get free, impartial advice from{' '}
              <strong className="font-medium text-slate-900">Acas</strong> or{' '}
              <strong className="font-medium text-slate-900">Citizens Advice</strong> before
              resigning, as resigning voluntarily can affect redundancy or statutory claim rights.
            </li>
          </ul>

          <div className="pt-2 flex items-start gap-2 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
            <span>
              Confidentiality reminder: all calculations here run locally in your browser. Do not
              enter real staff names or individual salaries into a public app or repository.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
