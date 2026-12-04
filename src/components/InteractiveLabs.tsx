import { CheckCircle2, FlaskConical } from 'lucide-react';
import type { LabType } from '../types/qa';
import {
  ApiPlaygroundLab,
  BoundaryLab,
  BugHuntLab,
  ScenariosClassifierLab,
  SqlQaLab,
  UxAuditLab,
} from './labs/FoundationAndMidLabs';
import {
  CicdDebuggerLab,
  LocatorLab,
  PerfSimulatorLab,
  PlaywrightBuilderLab,
  SecurityAuditLab,
  SeniorDecisionLab,
} from './labs/AutomationAndSeniorLabs';

interface InteractiveLabsProps {
  labType: LabType;
  labTitle: string;
  labDescription: string;
  completed: boolean;
  onComplete: () => void;
}

export function InteractiveLabs({
  labType,
  labTitle,
  labDescription,
  completed,
  onComplete,
}: InteractiveLabsProps) {
  function renderLab() {
    switch (labType) {
      case 'quiz-scenarios':
        return <ScenariosClassifierLab completed={completed} onComplete={onComplete} />;
      case 'boundary-lab':
        return <BoundaryLab completed={completed} onComplete={onComplete} />;
      case 'bug-hunt':
        return <BugHuntLab completed={completed} onComplete={onComplete} />;
      case 'ux-audit':
        return <UxAuditLab completed={completed} onComplete={onComplete} />;
      case 'api-playground':
        return <ApiPlaygroundLab completed={completed} onComplete={onComplete} />;
      case 'sql-lab':
        return <SqlQaLab completed={completed} onComplete={onComplete} />;
      case 'locator-lab':
        return <LocatorLab completed={completed} onComplete={onComplete} />;
      case 'playwright-builder':
        return <PlaywrightBuilderLab completed={completed} onComplete={onComplete} />;
      case 'cicd-debugger':
        return <CicdDebuggerLab completed={completed} onComplete={onComplete} />;
      case 'perf-simulator':
        return <PerfSimulatorLab completed={completed} onComplete={onComplete} />;
      case 'security-audit':
        return <SecurityAuditLab completed={completed} onComplete={onComplete} />;
      case 'senior-decision':
        return <SeniorDecisionLab completed={completed} onComplete={onComplete} />;
    }
  }

  return (
    <section className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <FlaskConical className="h-4 w-4" />
            Práctica Interactiva en el Sitio
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
            {labTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{labDescription}</p>
        </div>

        {completed && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0">
            <CheckCircle2 className="h-4 w-4" /> Lab Completado
          </span>
        )}
      </div>

      {renderLab()}
    </section>
  );
}
