import { AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react';

interface PracticeFeedbackProps {
  status: 'error' | 'success' | 'info';
  title?: string;
  whyWrong?: string;
  howToImprove?: string;
  message?: string;
}

/**
 * Displays structured QA practice feedback explaining why an answer is wrong
 * and what specific concept or technique the learner should improve.
 */
export function PracticeFeedback({
  status,
  title,
  whyWrong,
  howToImprove,
  message,
}: PracticeFeedbackProps) {
  if (status === 'success') {
    return (
      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{title ?? '¡Correcto!'}</span>
        </div>
        {message && <p className="leading-relaxed">{message}</p>}
      </div>
    );
  }

  if (status === 'info') {
    return (
      <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200 space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>{title ?? 'Nota QA'}</span>
        </div>
        {message && <p className="leading-relaxed">{message}</p>}
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs space-y-2">
      <div className="font-bold text-rose-800 dark:text-rose-200 flex items-center gap-1.5">
        <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
        <span>{title ?? 'Respuesta incorrecta'}</span>
      </div>
      {whyWrong && (
        <p className="text-rose-900 dark:text-rose-200 leading-relaxed">
          <strong>Por qué está mal:</strong> {whyWrong}
        </p>
      )}
      {howToImprove && (
        <div className="p-2.5 rounded-lg bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 flex items-start gap-2">
          <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Qué debes mejorar:</strong> {howToImprove}
          </p>
        </div>
      )}
    </div>
  );
}
