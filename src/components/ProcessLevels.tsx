import React from 'react';
import { CheckSquare, Square, RotateCcw } from 'lucide-react';
import { PROCESS_LEVELS } from '../data/defaults';

interface ProcessLevelsProps {
  completedTasks: Record<string, boolean>;
  onToggleTask: (taskId: string) => void;
  onResetTasks: () => void;
}

export const ProcessLevels: React.FC<ProcessLevelsProps> = ({
  completedTasks,
  onToggleTask,
  onResetTasks,
}) => {
  const totalTaskCount = PROCESS_LEVELS.reduce((sum, lvl) => sum + lvl.tasks.length, 0);
  const completedTotalCount = PROCESS_LEVELS.reduce(
    (sum, lvl) => sum + lvl.tasks.filter((t) => Boolean(completedTasks[t.id])).length,
    0
  );

  return (
    <section id="action-plan" aria-labelledby="process-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Turnaround roadmap · Progress saved automatically in browser
          </div>
          <h2 id="process-heading" className="text-lg sm:text-xl font-semibold text-slate-900 mt-1">
            Four Levels of Process Activities
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono tabular-nums text-slate-700">
            Overall: <strong>{completedTotalCount}</strong> / {totalTaskCount} tasks completed
          </span>
          {completedTotalCount > 0 && (
            <button
              type="button"
              onClick={onResetTasks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset ticks</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {PROCESS_LEVELS.map((level) => {
          const doneCount = level.tasks.filter((t) => Boolean(completedTasks[t.id])).length;
          const total = level.tasks.length;
          const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

          return (
            <article
              key={level.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                {/* Header & Unboxed Metadata */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{level.deadline}</span>
                      <span aria-hidden="true">·</span>
                      <span>Owner: {level.owner}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 mt-1">
                      Level {level.levelNumber}: {level.title}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-semibold tabular-nums text-slate-900">
                      {doneCount}/{total}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500">
                      {pct}%
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div
                  className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-4"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Level ${level.levelNumber} completion`}
                >
                  <div
                    className={`h-full transition-all duration-200 ${
                      pct === 100 ? 'bg-emerald-600' : 'bg-slate-900'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Task Checkboxes */}
                <ul className="mt-4 divide-y divide-slate-100">
                  {level.tasks.map((task) => {
                    const checked = Boolean(completedTasks[task.id]);
                    return (
                      <li key={task.id}>
                        <label className="flex items-start gap-3 py-2.5 min-h-[44px] cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleTask(task.id)}
                            className="sr-only"
                          />
                          <span className="mt-0.5 shrink-0 text-slate-500 group-hover:text-slate-900">
                            {checked ? (
                              <CheckSquare className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-400" aria-hidden="true" />
                            )}
                          </span>
                          <span
                            className={`text-sm leading-relaxed transition-colors ${
                              checked ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}
                          >
                            {task.text}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Measure of Success */}
              <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">Measure of success: </span>
                <span>{level.successMeasure}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
