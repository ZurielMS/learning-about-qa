import { CheckCircle2, FlaskConical } from 'lucide-react';
import type { LabType, LevelId } from '../types/qa';
import { KittyAvatar, KITTY_PROFILES } from './QaKittyCompanion';
import {
  ApiMockLab,
  ApiPlaygroundLab,
  BoundaryLab,
  BugHuntLab,
  ScenariosClassifierLab,
  SqlQaLab,
  TestPyramidLab,
  UxAuditLab,
} from './labs/FoundationAndMidLabs';
import {
  AutomationRoiLab,
  CicdDebuggerLab,
  LocatorLab,
  PerfSimulatorLab,
  PlaywrightBuilderLab,
  ReleaseReadinessLab,
  SecurityAuditLab,
  SeniorDecisionLab,
} from './labs/AutomationAndSeniorLabs';

interface InteractiveLabsProps {
  level: LevelId;
  labType: LabType;
  labTitle: string;
  labDescription: string;
  completed: boolean;
  labOutcome?: 'sad' | 'excited' | null;
  onOutcome?: (outcome: 'sad' | 'excited' | null) => void;
  onComplete: () => void;
}

export function InteractiveLabs({
  level,
  labType,
  labTitle,
  labDescription,
  completed,
  labOutcome = null,
  onOutcome,
  onComplete,
}: InteractiveLabsProps) {
  const profile = KITTY_PROFILES[level];
  const kittyMood =
    labOutcome === 'sad'
      ? 'sad'
      : labOutcome === 'excited' || completed
        ? 'excited'
        : 'idle';

  function renderLab() {
    switch (labType) {
      case 'quiz-scenarios':
        return <ScenariosClassifierLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'boundary-lab':
        return <BoundaryLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'bug-hunt':
        return <BugHuntLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'test-pyramid-lab':
        return <TestPyramidLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'ux-audit':
        return <UxAuditLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'api-playground':
        return <ApiPlaygroundLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'sql-lab':
        return <SqlQaLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'api-mock-lab':
        return <ApiMockLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'locator-lab':
        return <LocatorLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'playwright-builder':
        return <PlaywrightBuilderLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'cicd-debugger':
        return <CicdDebuggerLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'automation-roi-lab':
        return <AutomationRoiLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'perf-simulator':
        return <PerfSimulatorLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'security-audit':
        return <SecurityAuditLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'senior-decision':
        return <SeniorDecisionLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
      case 'release-readiness-lab':
        return <ReleaseReadinessLab completed={completed} onComplete={onComplete} onOutcome={onOutcome} />;
    }
  }

  return (
    <section className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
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

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl border text-xs font-semibold ${
              labOutcome === 'sad'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                : labOutcome === 'excited' || completed
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <KittyAvatar level={level} mood={kittyMood} size="sm" />
            <span className="max-w-[140px] leading-tight">
              {labOutcome === 'sad'
                ? `${profile.name} está triste... ¡corrige el error!`
                : labOutcome === 'excited' || completed
                  ? `¡${profile.name} está emocionado!`
                  : `${profile.name} observa tu práctica`}
            </span>
          </div>

          {completed && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0">
              <CheckCircle2 className="h-4 w-4" /> Lab Completado
            </span>
          )}
        </div>
      </div>

      {renderLab()}
    </section>
  );
}
