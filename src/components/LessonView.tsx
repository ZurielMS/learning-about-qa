import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Lock,
  Save,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { LESSONS, LEVELS } from '../data/curriculum';
import { QA_TOOLS } from '../data/tools';
import { getLevelStatusMap } from '../lib/progression';
import type { Lesson, LessonProgress } from '../types/qa';
import { InteractiveLabs } from './InteractiveLabs';
import { PracticeFeedback } from './PracticeFeedback';
import { KittyAvatar, LessonKittyBuddy } from './QaKittyCompanion';

interface LessonViewProps {
  lesson: Lesson;
  progress?: LessonProgress;
  progressMap: Record<string, LessonProgress>;
  onUpdateProgress: (
    lessonId: string,
    patch: {
      completed?: boolean;
      exerciseCompleted?: boolean;
      quizScore?: number;
      notes?: string;
    }
  ) => Promise<void>;
  onPracticeOutcome?: (outcome: 'sad' | 'excited' | null) => void;
  onNavigateLesson: (lesson: Lesson) => void;
  onBackDashboard: () => void;
}

export function LessonView({
  lesson,
  progress,
  progressMap,
  onUpdateProgress,
  onPracticeOutcome,
  onNavigateLesson,
  onBackDashboard,
}: LessonViewProps) {
  const [notes, setNotes] = useState(progress?.notes ?? '');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [labOutcome, setLabOutcome] = useState<'sad' | 'excited' | null>(null);
  const [practiceOutcome, setPracticeOutcome] = useState<'sad' | 'excited' | null>(null);

  useEffect(() => {
    setNotes(progress?.notes ?? '');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setNotesSavedMsg(false);
    setLabOutcome(null);
    setPracticeOutcome(null);
  }, [lesson.id, progress?.notes]);

  const levelInfo = LEVELS.find((l) => l.id === lesson.level)!;
  const levelStatusMap = getLevelStatusMap(progressMap);
  const currentLevelStatus = levelStatusMap[lesson.level];
  const lessonTools = QA_TOOLS.filter((t) => lesson.toolIds.includes(t.id));
  const currentIdx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < LESSONS.length - 1 ? LESSONS[currentIdx + 1] : null;
  const nextLessonLevelStatus = nextLesson ? levelStatusMap[nextLesson.level] : null;
  const isNextUnlocked = nextLessonLevelStatus ? nextLessonLevelStatus.unlocked : false;
  const nextLevelInfo = nextLesson ? LEVELS.find((l) => l.id === nextLesson.level) : null;

  async function handleCopy(code: string, idx: number) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeIdx(idx);
      setTimeout(() => setCopiedCodeIdx(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleSaveNotes() {
    setSavingNotes(true);
    try {
      await onUpdateProgress(lesson.id, { notes });
      setNotesSavedMsg(true);
      setTimeout(() => setNotesSavedMsg(false), 2000);
    } finally {
      setSavingNotes(false);
    }
  }

  function handlePracticeOutcome(outcome: 'sad' | 'excited' | null) {
    setPracticeOutcome(outcome);
    onPracticeOutcome?.(outcome);
  }

  function handleLabOutcome(outcome: 'sad' | 'excited' | null) {
    setLabOutcome(outcome);
    handlePracticeOutcome(outcome);
  }

  async function handleSubmitQuiz() {
    setQuizSubmitted(true);
    const correct = lesson.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / lesson.quiz.length) * 100);
    handlePracticeOutcome(correct === lesson.quiz.length ? 'excited' : 'sad');
    await onUpdateProgress(lesson.id, { quizScore: score });
  }

  const isCompleted = Boolean(progress?.completed);
  const isExerciseDone = Boolean(progress?.exercise_completed);
  const isQuizPassed = (progress?.quiz_score ?? 0) === 100;
  const canComplete = isExerciseDone && isQuizPassed;
  const quizCorrectCount = lesson.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6 pb-8">
      {/* Breadcrumb & Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm">
        <button
          type="button"
          onClick={onBackDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 mb-4 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                {levelInfo.badge}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" /> {lesson.durationMinutes} min
              </span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> +{lesson.xp} XP
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {lesson.order}. {lesson.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {lesson.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            {isCompleted && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="h-3.5 w-3.5" /> Lección Completada
              </span>
            )}
            <LessonKittyBuddy
              level={lesson.level}
              isCompleted={isCompleted}
              isExerciseDone={isExerciseDone}
              practiceOutcome={practiceOutcome}
            />
          </div>
        </div>

        {/* Objectives */}
        <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> Lo que dominarás en esta lección
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {lesson.objectives.map((obj) => (
              <li
                key={obj}
                className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-start gap-2"
              >
                <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Theory & Examples */}
      <div className="space-y-4">
        {lesson.sections.map((sec, idx) => (
          <section
            key={sec.title}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3 shadow-sm"
          >
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{sec.title}</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{sec.body}</p>

            {sec.bullets && (
              <ul className="space-y-2 pt-1">
                {sec.bullets.map((b) => (
                  <li
                    key={b}
                    className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5"
                  >
                    <span className="h-2 w-2 rounded-full bg-indigo-500 mt-2 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {sec.codeExample && (
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 mt-2">
                <div className="px-3.5 py-2 bg-slate-900 text-slate-300 text-xs flex items-center justify-between">
                  <span className="font-medium">{sec.codeExample.caption}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(sec.codeExample!.code, idx)}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedCodeIdx === idx ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                  {sec.codeExample.code}
                </pre>
              </div>
            )}

            {sec.tip && (
              <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip de Senior QA:</strong> {sec.tip}
                </span>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Step by step practice guide + Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-indigo-500" />
            Cómo hacer la práctica paso a paso
          </h3>
          <ol className="space-y-2.5">
            {lesson.practiceSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span className="h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="h-5 w-5 text-emerald-500" />
            Herramientas recomendadas
          </h3>
          <div className="space-y-2.5">
            {lessonTools.map((tool) => (
              <a
                key={tool.id}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50/70 dark:bg-slate-800/50 transition group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {tool.name}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{tool.summary}</p>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* Interactive In-Site Lab */}
      <InteractiveLabs
        level={lesson.level}
        labType={lesson.labType}
        labTitle={lesson.labTitle}
        labDescription={lesson.labDescription}
        completed={isExerciseDone}
        labOutcome={labOutcome}
        onOutcome={handleLabOutcome}
        onComplete={() => {
          handleLabOutcome('excited');
          onUpdateProgress(lesson.id, { exerciseCompleted: true });
        }}
      />

      {/* Quiz + Personal Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Quiz */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-indigo-500" />
              Comprobación rápida
            </h3>
            <div className="flex items-center gap-2">
              {quizSubmitted && (
                <KittyAvatar
                  level={lesson.level}
                  mood={quizCorrectCount === lesson.quiz.length ? 'excited' : 'sad'}
                  size="sm"
                />
              )}
              {progress?.quiz_score !== null && progress?.quiz_score !== undefined && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  Mejor nota: {progress.quiz_score}%
                </span>
              )}
            </div>
          </div>

          {lesson.quiz.map((q) => {
            const picked = quizAnswers[q.id];
            return (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const showResult = quizSubmitted;
                    const isCorrect = idx === q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          setQuizSubmitted(false);
                          handlePracticeOutcome(null);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs border transition cursor-pointer ${
                          showResult && isPicked && isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-bold'
                            : showResult && isPicked && !isCorrect
                              ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200'
                              : isPicked
                                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400 text-indigo-800 dark:text-indigo-200 font-semibold'
                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && picked !== undefined && (
                  picked === q.correctIndex ? (
                    <PracticeFeedback
                      status="success"
                      title="¡Respuesta correcta!"
                      message={q.explanation}
                    />
                  ) : (
                    <PracticeFeedback
                      status="error"
                      title="Respuesta incorrecta"
                      whyWrong={
                        q.wrongReasons?.[picked] ??
                        'La opción elegida no responde correctamente a la situación planteada.'
                      }
                      howToImprove={
                        q.improvementTip ??
                        'Repasa las secciones anteriores de la lección y vuelve a intentarlo.'
                      }
                    />
                  )
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={lesson.quiz.some((q) => quizAnswers[q.id] === undefined)}
              onClick={handleSubmitQuiz}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              Enviar Respuestas del Quiz
            </button>
            {quizSubmitted && (
              <span
                className={`text-xs font-bold ${
                  quizCorrectCount === lesson.quiz.length
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {quizCorrectCount === lesson.quiz.length
                  ? `¡Perfecto! ${quizCorrectCount}/${lesson.quiz.length} respuestas correctas.`
                  : `${quizCorrectCount}/${lesson.quiz.length} correctas — Revisa por qué fallaste y qué mejorar arriba.`}
              </span>
            )}
          </div>
        </section>

        {/* Personal Notes */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-3 shadow-sm">
          <div className="space-y-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Mis Apuntes Personales
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guarda comandos, dudas o resúmenes. Se sincronizan con tu cuenta.
            </p>
            <textarea
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Escribe tus notas de estudio sobre esta lección..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={savingNotes}
              onClick={handleSaveNotes}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:opacity-90 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savingNotes ? 'Guardando...' : 'Guardar Apuntes'}
            </button>
            {notesSavedMsg && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                ¡Guardado!
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Lesson Completion Gate (at the end after activities) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Cierre de la Lección
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Completa las actividades prácticas para habilitar el cierre y avanzar al siguiente nivel:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isExerciseDone
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isExerciseDone ? 'Laboratorio aprobado' : 'Laboratorio pendiente'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isQuizPassed
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isQuizPassed
                ? 'Quiz aprobado (100%)'
                : progress?.quiz_score !== null && progress?.quiz_score !== undefined
                  ? `Quiz al 100% requerido (actual: ${progress.quiz_score}%)`
                  : 'Quiz al 100% pendiente'}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={!isCompleted && !canComplete}
          onClick={() => {
            const nextCompleted = !isCompleted;
            if (nextCompleted) handlePracticeOutcome('excited');
            onUpdateProgress(lesson.id, { completed: nextCompleted });
          }}
          className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shrink-0 ${
            isCompleted
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 cursor-pointer'
              : canComplete
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/25 cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? 'Lección Completada' : 'Marcar como Completada'}
        </button>
      </section>

      {/* Footer Prev / Next Lesson */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onNavigateLesson(prevLesson)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Anterior: {prevLesson.title}
          </button>
        ) : (
          <div />
        )}

        {nextLesson && (
          isNextUnlocked ? (
            <button
              type="button"
              onClick={() => onNavigateLesson(nextLesson)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
            >
              Siguiente: {nextLesson.title} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 text-xs font-semibold">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {nextLevelInfo?.badge ?? 'Siguiente nivel'} bloqueado — Completa{' '}
                {currentLevelStatus.totalCount - currentLevelStatus.completedCount} lección(es)
                restante(s) de {levelInfo.badge} para desbloquearlo
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
