import {
  ArrowRight,
  Award,
  CheckCircle2,
  FlaskConical,
  Flame,
  GraduationCap,
  Lock,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { LESSONS, LEVELS } from '../data/curriculum';
import { getLevelStatusMap } from '../lib/progression';
import type { Lesson, LessonProgress, LevelId, User } from '../types/qa';
import { KittySquadPanel } from './QaKittyCompanion';

interface DashboardViewProps {
  user: User;
  progressMap: Record<string, LessonProgress>;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenTools: () => void;
}

function getRank(percent: number): { label: string; color: string; nextHint: string } {
  if (percent >= 95) {
    return {
      label: 'Senior / Lead QA Architect',
      color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      nextHint: '¡Completaste toda la ruta de aprendizaje!',
    };
  }
  if (percent >= 70) {
    return {
      label: 'QA Automation Engineer',
      color: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 border-violet-300 dark:border-violet-700',
      nextHint: 'Te faltan los módulos Senior para alcanzar la cima.',
    };
  }
  if (percent >= 40) {
    return {
      label: 'Mid QA Engineer',
      color: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-300 dark:border-sky-700',
      nextHint: 'Sigue con Automatización E2E y CI/CD.',
    };
  }
  if (percent >= 15) {
    return {
      label: 'Junior QA',
      color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
      nextHint: 'Avanza hacia APIs y SQL para subir a nivel Mid.',
    };
  }
  return {
    label: 'QA Trainee',
    color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
    nextHint: 'Completa tus primeras lecciones de Fundamentos.',
  };
}

const ACCENT_RING: Record<LevelId, string> = {
  basic: 'bg-emerald-500',
  mid: 'bg-sky-500',
  advanced: 'bg-violet-500',
  senior: 'bg-amber-500',
};

export function DashboardView({
  user,
  progressMap,
  onSelectLesson,
  onOpenTools,
}: DashboardViewProps) {
  const totalLessons = LESSONS.length;
  const completedLessons = LESSONS.filter((l) => progressMap[l.id]?.completed).length;
  const completedLabs = LESSONS.filter((l) => progressMap[l.id]?.exercise_completed).length;
  const totalXp = LESSONS.reduce((acc, l) => {
    const p = progressMap[l.id];
    let earned = 0;
    if (p?.completed) earned += Math.round(l.xp * 0.6);
    if (p?.exercise_completed) earned += Math.round(l.xp * 0.4);
    return acc + earned;
  }, 0);
  const maxXp = LESSONS.reduce((acc, l) => acc + l.xp, 0);
  const overallPercent = Math.round((completedLessons / totalLessons) * 100);

  const levelStatusMap = getLevelStatusMap(progressMap);
  const nextLesson =
    LESSONS.find((l) => levelStatusMap[l.level].unlocked && !progressMap[l.id]?.completed) ??
    LESSONS[0];
  const rank = getRank(overallPercent);

  return (
    <div className="space-y-6">
      {/* Top Welcome & Progress Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-indigo-500/15 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm border border-white/20">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Rango actual: {rank.label}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¡Hola, {user.name.split(' ')[0]}! Tu ruta hacia Senior QA
            </h1>
            <p className="text-sm sm:text-base text-indigo-100 max-w-2xl">
              {rank.nextHint} Cada lección incluye guía práctica, herramientas descargables y un
              laboratorio interactivo dentro del sitio.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onSelectLesson(nextLesson)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm shadow-md transition cursor-pointer"
              >
                <PlayCircle className="h-4 w-4" />
                {completedLessons === 0
                  ? 'Empezar Lección 1'
                  : completedLessons === totalLessons
                    ? 'Repasar Curso'
                    : `Continuar: ${nextLesson.title}`}
              </button>
              <button
                type="button"
                onClick={onOpenTools}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition cursor-pointer"
              >
                Ver Herramientas QA
              </button>
            </div>
          </div>

          {/* Progress Circle Summary */}
          <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Progreso Total
              </span>
              <span className="text-2xl font-extrabold">{overallPercent}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-white/10 p-2">
                <p className="text-lg font-bold">
                  {completedLessons}/{totalLessons}
                </p>
                <p className="text-[11px] text-indigo-100">Lecciones</p>
              </div>
              <div className="rounded-xl bg-white/10 p-2">
                <p className="text-lg font-bold">
                  {completedLabs}/{totalLessons}
                </p>
                <p className="text-[11px] text-indigo-100">Labs</p>
              </div>
              <div className="rounded-xl bg-white/10 p-2">
                <p className="text-lg font-bold">{totalXp}</p>
                <p className="text-[11px] text-indigo-100">XP / {maxXp}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Certificate banner if 100% */}
      {completedLessons === totalLessons && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-emerald-500/15 to-indigo-500/15 border border-amber-300 dark:border-amber-700 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-lg">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white">
                ¡Ruta Completa Desbloqueada — Senior QA Ready!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Completaste las {totalLessons} lecciones de Learning About QA a nombre de{' '}
                <strong>{user.name}</strong>.
              </p>
            </div>
          </div>
          <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${rank.color}`}>
            Certificado Verificado
          </span>
        </div>
      )}

      {/* Kitty QA Companions Trail */}
      <KittySquadPanel
        levelStatusMap={levelStatusMap}
        overallPercent={overallPercent}
        completedLessons={completedLessons}
        totalLessons={totalLessons}
      />

      {/* 4 Levels Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="h-5 w-5 text-indigo-500" />
            Plan de Estudios por Niveles
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Completa cada nivel para desbloquear el siguiente
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEVELS.map((level) => {
            const levelLessons = LESSONS.filter((l) => l.level === level.id);
            const levelStatus = levelStatusMap[level.id];
            const isUnlocked = levelStatus.unlocked;
            const doneCount = levelStatus.completedCount;
            const pct = levelStatus.percent;

            return (
              <div
                key={level.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between shadow-sm transition ${
                  isUnlocked
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-slate-50/90 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/80 opacity-85'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {level.badge}
                    </span>
                    {!isUnlocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                        <Lock className="h-3 w-3" />
                        Bloqueado (faltan {levelStatus.remainingInPrevious} de{' '}
                        {levelStatus.previousLevel?.badge})
                      </span>
                    ) : doneCount === levelLessons.length ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                        <CheckCircle2 className="h-3 w-3" /> Nivel completado
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {doneCount}/{levelLessons.length} completadas
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    {level.title}{' '}
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      ({level.roleTitle})
                    </span>
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {level.description}
                  </p>

                  <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${ACCENT_RING[level.id]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-4 space-y-2">
                    {levelLessons.map((lesson) => {
                      const p = progressMap[lesson.id];
                      const isDone = Boolean(p?.completed);
                      const labDone = Boolean(p?.exercise_completed);

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => onSelectLesson(lesson)}
                          className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                            !isUnlocked
                              ? 'border-slate-200/70 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/20 text-slate-400 cursor-not-allowed'
                              : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 cursor-pointer group'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {!isUnlocked ? (
                              <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
                            ) : isDone ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                            ) : (
                              <span className="h-5 w-5 rounded-full border-2 border-slate-300 dark:border-slate-600 text-[11px] font-bold flex items-center justify-center text-slate-500 shrink-0">
                                {lesson.order}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  isUnlocked
                                    ? 'text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {lesson.title}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                <span>{lesson.durationMinutes} min</span>
                                <span>•</span>
                                {!isUnlocked ? (
                                  <span>Completa el nivel anterior para desbloquear</span>
                                ) : (
                                  <>
                                    <span className="inline-flex items-center gap-1">
                                      <FlaskConical className="h-3 w-3" />
                                      {labDone ? 'Lab aprobado' : 'Lab práctico'}
                                    </span>
                                    {p?.quiz_score !== null && p?.quiz_score !== undefined && (
                                      <>
                                        <span>•</span>
                                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                          <Award className="h-3 w-3" />
                                          Quiz {p.quiz_score}%
                                        </span>
                                      </>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          {isUnlocked ? (
                            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 shrink-0 transition-transform group-hover:translate-x-0.5" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
