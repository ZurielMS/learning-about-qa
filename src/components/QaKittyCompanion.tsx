import { useEffect, useState } from 'react';
import { Heart, Sparkles, Trophy } from 'lucide-react';
import { LEVELS } from '../data/curriculum';
import type { LevelUnlockStatus } from '../lib/progression';
import type { LevelId } from '../types/qa';

export type KittyMood = 'sleeping' | 'idle' | 'happy' | 'cheering' | 'sad' | 'excited';

interface KittyProfile {
  name: string;
  title: string;
  furMain: string;
  furSecondary: string;
  earInner: string;
  collar: string;
  accentBg: string;
  accentBorder: string;
  cheers: string[];
}

export const KITTY_PROFILES: Record<LevelId, KittyProfile> = {
  basic: {
    name: 'Mochi',
    title: 'Gatito Cazabugs',
    furMain: '#FDE68A',
    furSecondary: '#F59E0B',
    earInner: '#FDA4AF',
    collar: '#10B981',
    accentBg: 'bg-emerald-50/80 dark:bg-emerald-950/30',
    accentBorder: 'border-emerald-200 dark:border-emerald-800/80',
    cheers: [
      '¡Miau! Los valores límite siempre esconden bugs curiosos.',
      'Reproducir el error paso a paso es nuestro superpoder, ¡miau!',
      'Prevenir un bug en requisitos vale por diez capturas después.',
    ],
  },
  mid: {
    name: 'Pixel',
    title: 'Gatito API & SQL',
    furMain: '#E0F2FE',
    furSecondary: '#38BDF8',
    earInner: '#F9A8D4',
    collar: '#0284C7',
    accentBg: 'bg-sky-50/80 dark:bg-sky-950/30',
    accentBorder: 'border-sky-200 dark:border-sky-800/80',
    cheers: [
      '¡Miau! Nunca confíes solo en la UI: inspecciona Network y SQL.',
      'Un status 200 puede esconder un dato corrupto en la base, ¡revisa!',
      'DevTools + Postman + SQL = trío imparable.',
    ],
  },
  advanced: {
    name: 'Nori',
    title: 'Gatito Automation',
    furMain: '#EDE9FE',
    furSecondary: '#8B5CF6',
    earInner: '#F9A8D4',
    collar: '#7C3AED',
    accentBg: 'bg-violet-50/80 dark:bg-violet-950/30',
    accentBorder: 'border-violet-200 dark:border-violet-800/80',
    cheers: [
      '¡Miau! Cero `waitForTimeout`: usa Web-First Assertions.',
      'Un selector `data-testid` o `getByRole` te ahorra horas de flakiness.',
      'En CI/CD, `if: always()` guarda tus reportes cuando más los necesitas.',
    ],
  },
  senior: {
    name: 'Astro',
    title: 'Gatito Senior QA',
    furMain: '#FEF08A',
    furSecondary: '#D97706',
    earInner: '#FDA4AF',
    collar: '#F59E0B',
    accentBg: 'bg-amber-50/80 dark:bg-amber-950/30',
    accentBorder: 'border-amber-200 dark:border-amber-800/80',
    cheers: [
      '¡Miau! Un Senior QA gestiona riesgo, no bloquea sin contexto.',
      'Mide p95/p99, seguridad OWASP y accesibilidad en cada release.',
      '¡Eres calidad a escala! Sigamos protegiendo producción.',
    ],
  },
};

export function getActiveKittyLevel(
  levelStatusMap: Record<LevelId, LevelUnlockStatus>
): LevelId {
  let active: LevelId = 'basic';
  for (const level of LEVELS) {
    if (levelStatusMap[level.id].unlocked) {
      active = level.id;
    }
  }
  return active;
}

interface KittyAvatarProps {
  level: LevelId;
  mood?: KittyMood;
  size?: 'sm' | 'md' | 'lg';
  petting?: boolean;
}

export function KittyAvatar({
  level,
  mood = 'idle',
  size = 'md',
  petting = false,
}: KittyAvatarProps) {
  const profile = KITTY_PROFILES[level];
  const isSleeping = mood === 'sleeping';
  const isSad = mood === 'sad';
  const isExcited = mood === 'excited';
  const isHappy = mood === 'happy' || isExcited || petting;

  const sizeClass =
    size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';

  const containerAnimation = petting
    ? 'animate-kitty-purr'
    : isSad
      ? 'animate-kitty-sad'
      : isExcited
        ? 'animate-kitty-excited'
        : isSleeping
          ? ''
          : 'animate-kitty-bob';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${sizeClass} ${containerAnimation}`}
    >
      {/* Floating heart when petted or excited */}
      {(petting || isExcited) && (
        <span className="absolute -top-2 right-0 text-rose-500 animate-kitty-float pointer-events-none">
          <Heart className="w-4 h-4 fill-rose-500" />
        </span>
      )}

      {/* Sparkles around kitty when excited */}
      {isExcited && (
        <>
          <span className="absolute -top-2 -left-1 text-amber-400 animate-kitty-sparkle pointer-events-none">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="absolute top-1 -right-2 text-amber-400 animate-kitty-sparkle pointer-events-none">
            <Sparkles className="w-3 h-3" />
          </span>
        </>
      )}

      {/* Floating Zzz when sleeping */}
      {isSleeping && (
        <span className="absolute -top-1 right-0 text-[10px] font-extrabold text-indigo-400 dark:text-indigo-300 animate-kitty-zzz pointer-events-none">
          Zzz
        </span>
      )}

      <svg
        viewBox="0 0 96 96"
        className="w-full h-full drop-shadow-sm overflow-visible"
        aria-hidden="true"
      >
        {/* Tail */}
        <path
          d={
            isSad
              ? 'M 67 78 Q 80 82 82 74'
              : 'M 67 74 Q 86 68 82 50 Q 80 43 75 47'
          }
          fill="none"
          stroke={profile.furSecondary}
          strokeWidth="7"
          strokeLinecap="round"
          className={isSleeping || isSad ? '' : 'animate-kitty-tail'}
        />

        {/* Crown for Senior Astro */}
        {level === 'senior' && !isSleeping && (
          <path
            d="M 38 18 L 41 9 L 48 15 L 55 9 L 58 18 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}

        {/* Body */}
        <ellipse cx="48" cy="70" rx="22" ry="17" fill={profile.furMain} />
        {/* Belly patch */}
        <ellipse cx="48" cy="72" rx="12" ry="11" fill="#FFFFFF" opacity="0.65" />

        {/* Collar */}
        <path
          d="M 33 58 Q 48 64 63 58"
          fill="none"
          stroke={profile.collar}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Collar bell / badge */}
        <circle cx="48" cy="62" r="3.8" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />

        {/* Paws (raised slightly when excited) */}
        <ellipse
          cx="37"
          cy={isExcited ? 80 : 84}
          rx="6"
          ry="4"
          fill={profile.furMain}
          stroke={profile.furSecondary}
          strokeWidth="1.2"
        />
        <ellipse
          cx="59"
          cy={isExcited ? 80 : 84}
          rx="6"
          ry="4"
          fill={profile.furMain}
          stroke={profile.furSecondary}
          strokeWidth="1.2"
        />

        {/* Left Ear (droops when sad) */}
        <g
          className={isSleeping || isSad ? '' : 'animate-kitty-ear'}
          transform={isSad ? 'rotate(-16 32 30)' : undefined}
        >
          <path
            d="M 25 36 L 22 14 L 40 26 Z"
            fill={profile.furMain}
            stroke={profile.furSecondary}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M 27 32 L 25 19 L 36 27 Z" fill={profile.earInner} />
        </g>

        {/* Right Ear (droops when sad) */}
        <g transform={isSad ? 'rotate(16 64 30)' : undefined}>
          <path
            d="M 71 36 L 74 14 L 56 26 Z"
            fill={profile.furMain}
            stroke={profile.furSecondary}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M 69 32 L 71 19 L 60 27 Z" fill={profile.earInner} />
        </g>

        {/* Head */}
        <ellipse
          cx="48"
          cy="41"
          rx="24"
          ry="20"
          fill={profile.furMain}
          stroke={profile.furSecondary}
          strokeWidth="1.6"
        />

        {/* Forehead stripes */}
        <path
          d="M 44 23 L 44 29 M 48 22 L 48 30 M 52 23 L 52 29"
          stroke={profile.furSecondary}
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Glasses for Mid Pixel */}
        {level === 'mid' && (
          <g stroke="#1E293B" strokeWidth="1.8" fill="none">
            <circle cx="38" cy="40" r="6.5" fill="#FFFFFF" fillOpacity="0.22" />
            <circle cx="58" cy="40" r="6.5" fill="#FFFFFF" fillOpacity="0.22" />
            <line x1="44.5" y1="40" x2="51.5" y2="40" />
          </g>
        )}

        {/* Eyes */}
        {isSleeping ? (
          <g stroke="#334155" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M 34 40 Q 38 43 42 40" />
            <path d="M 54 40 Q 58 43 62 40" />
          </g>
        ) : isSad ? (
          <g>
            {/* Worried eyebrows */}
            <path
              d="M 32 35 L 42 32"
              stroke="#334155"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 64 35 L 54 32"
              stroke="#334155"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Sad watery eyes */}
            <circle cx="38" cy="41" r="3.9" fill="#1E293B" />
            <circle cx="58" cy="41" r="3.9" fill="#1E293B" />
            <circle cx="36.8" cy="39.5" r="1.5" fill="#FFFFFF" />
            <circle cx="56.8" cy="39.5" r="1.5" fill="#FFFFFF" />
            {/* Teardrop */}
            <path
              d="M 34 45 C 32 48 32 51 34 51 C 36 51 36 48 34 45 Z"
              fill="#38BDF8"
              className="animate-kitty-tear"
            />
          </g>
        ) : isHappy ? (
          <g stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d="M 33 41 Q 38 35 43 41" />
            <path d="M 53 41 Q 58 35 63 41" />
          </g>
        ) : (
          <g className="animate-kitty-blink">
            <circle cx="38" cy="40" r="3.8" fill="#1E293B" />
            <circle cx="58" cy="40" r="3.8" fill="#1E293B" />
            <circle cx="39.3" cy="38.7" r="1.3" fill="#FFFFFF" />
            <circle cx="59.3" cy="38.7" r="1.3" fill="#FFFFFF" />
          </g>
        )}

        {/* Cheeks */}
        <ellipse
          cx="29"
          cy="46"
          rx="4"
          ry="2.3"
          fill="#FB7185"
          opacity={isSad ? '0.18' : isHappy ? '0.75' : '0.35'}
        />
        <ellipse
          cx="67"
          cy="46"
          rx="4"
          ry="2.3"
          fill="#FB7185"
          opacity={isSad ? '0.18' : isHappy ? '0.75' : '0.35'}
        />

        {/* Nose & Mouth */}
        <polygon points="46,44 50,44 48,46.8" fill="#FB7185" />
        {isSad ? (
          <path
            d="M 43 52 Q 48 47.5 53 52"
            fill="none"
            stroke="#334155"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ) : isExcited ? (
          <path
            d="M 43 47.5 Q 48 55 53 47.5 Z"
            fill="#FB7185"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d={
              mood === 'cheering'
                ? 'M 44 48 Q 48 53 52 48'
                : 'M 43 48 Q 45.5 51 48 48 Q 50.5 51 53 48'
            }
            fill="none"
            stroke="#334155"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}

        {/* Whiskers */}
        <g stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" opacity="0.75">
          <line x1="17" y1={isSad ? '44' : '41'} x2="26" y2="43" />
          <line x1="17" y1={isSad ? '49' : '46'} x2="26" y2="46" />
          <line x1="70" y1="43" x2="79" y2={isSad ? '44' : '41'} />
          <line x1="70" y1="46" x2="79" y2={isSad ? '49' : '46'} />
        </g>
      </svg>
    </div>
  );
}

interface KittySquadPanelProps {
  levelStatusMap: Record<LevelId, LevelUnlockStatus>;
  overallPercent: number;
  completedLessons: number;
  totalLessons: number;
}

export function KittySquadPanel({
  levelStatusMap,
  overallPercent,
  completedLessons,
  totalLessons,
}: KittySquadPanelProps) {
  const [pettedId, setPettedId] = useState<LevelId | null>(null);
  const [speech, setSpeech] = useState<{ level: LevelId; text: string } | null>(null);

  const activeLevel = getActiveKittyLevel(levelStatusMap);
  const activeProfile = KITTY_PROFILES[activeLevel];
  const trailPosition = Math.min(90, Math.max(4, overallPercent));

  useEffect(() => {
    if (!pettedId) return;
    const t = setTimeout(() => setPettedId(null), 900);
    return () => clearTimeout(t);
  }, [pettedId]);

  function handlePet(levelId: LevelId) {
    const status = levelStatusMap[levelId];
    const profile = KITTY_PROFILES[levelId];
    setPettedId(levelId);

    if (!status.unlocked) {
      setSpeech({
        level: levelId,
        text: `${profile.name} está durmiendo... Completa ${status.previousLevel?.badge ?? 'el nivel anterior'} (faltan ${status.remainingInPrevious}) para despertarlo.`,
      });
      return;
    }

    const cheers = profile.cheers;
    const idx = Math.floor(Math.random() * cheers.length);
    setSpeech({ level: levelId, text: cheers[idx] });
  }

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Tus Gatitos Compañeros de QA
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cada nivel desbloquea un gatito nuevo que camina contigo hacia Senior QA. ¡Haz clic en ellos para acariciarlos!
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
          Guía actual: {activeProfile.name} ({overallPercent}%)
        </span>
      </div>

      {/* Animated Kitty Progress Trail */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-emerald-50/60 to-amber-50/80 dark:from-slate-800/70 dark:via-slate-800/50 dark:to-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
        <div className="relative h-14 flex items-center">
          {/* Track line */}
          <div className="w-full h-2.5 rounded-full bg-slate-200/90 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 transition-all duration-700"
              style={{ width: `${overallPercent}%` }}
            />
          </div>

          {/* Walking Active Kitty */}
          <button
            type="button"
            onClick={() => handlePet(activeLevel)}
            title={`Acariciar a ${activeProfile.name}`}
            style={{ left: `calc(${trailPosition}% - 22px)` }}
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 cursor-pointer focus:outline-none"
          >
            <KittyAvatar
              level={activeLevel}
              mood={completedLessons === totalLessons ? 'happy' : 'idle'}
              size="sm"
              petting={pettedId === activeLevel}
            />
          </button>

          {/* Goal Trophy */}
          <div
            className={`absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full flex items-center justify-center border shadow-sm ${
              completedLessons === totalLessons
                ? 'bg-amber-400 text-white border-amber-500'
                : 'bg-white dark:bg-slate-900 text-amber-500 border-slate-200 dark:border-slate-700'
            }`}
            title="Meta: Senior QA"
          >
            <Trophy className="h-4 w-4" />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-1">
          <span>Inicio (Trainee)</span>
          <span>
            {completedLessons}/{totalLessons} lecciones completadas
          </span>
          <span>Meta Senior QA</span>
        </div>
      </div>

      {/* 4 Level Kittens Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {LEVELS.map((lvl) => {
          const status = levelStatusMap[lvl.id];
          const profile = KITTY_PROFILES[lvl.id];
          const levelDone = status.completedCount === status.totalCount;
          const mood: KittyMood = !status.unlocked
            ? 'sleeping'
            : levelDone
              ? 'happy'
              : 'idle';

          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handlePet(lvl.id)}
              className={`text-left p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                status.unlocked
                  ? `${profile.accentBg} ${profile.accentBorder} hover:shadow-md`
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-75'
              }`}
            >
              <KittyAvatar
                level={lvl.id}
                mood={mood}
                size="md"
                petting={pettedId === lvl.id}
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {profile.name}
                </p>
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                  {profile.title}
                </p>
                <p className="text-[10px] mt-1 font-bold text-indigo-600 dark:text-indigo-400">
                  {!status.unlocked
                    ? 'Durmiendo (bloqueado)'
                    : levelDone
                      ? '¡Nivel dominado!'
                      : `Activo • ${status.completedCount}/${status.totalCount}`}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Kitty Speech Bubble */}
      {speech && (
        <div className="p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 flex items-center gap-2.5">
          <Heart className="h-4 w-4 text-rose-500 fill-rose-500 shrink-0" />
          <span>
            <strong>{KITTY_PROFILES[speech.level].name}:</strong> {speech.text}
          </span>
        </div>
      )}
    </section>
  );
}

interface SidebarKittyBadgeProps {
  levelStatusMap: Record<LevelId, LevelUnlockStatus>;
  percent: number;
  reactionMood?: 'sad' | 'excited' | null;
}

export function SidebarKittyBadge({
  levelStatusMap,
  percent,
  reactionMood = null,
}: SidebarKittyBadgeProps) {
  const [petted, setPetted] = useState(false);
  const [tipIndex, setTipIndex] = useState<number | null>(null);
  const activeLevel = getActiveKittyLevel(levelStatusMap);
  const profile = KITTY_PROFILES[activeLevel];

  useEffect(() => {
    if (!petted) return;
    const t = setTimeout(() => setPetted(false), 850);
    return () => clearTimeout(t);
  }, [petted]);

  function handleClick() {
    setPetted(true);
    setTipIndex((prev) =>
      prev === null ? 0 : (prev + 1) % profile.cheers.length
    );
  }

  const mood: KittyMood =
    reactionMood === 'sad'
      ? 'sad'
      : reactionMood === 'excited' || percent === 100
        ? 'excited'
        : 'idle';

  const subtitle =
    reactionMood === 'sad'
      ? 'Miau... revisa el error y reintenta'
      : reactionMood === 'excited'
        ? '¡Purrfecto! ¡Qué emoción, miau!'
        : percent === 100
          ? '¡100% Senior QA!'
          : 'Tócame para un tip, miau';

  return (
    <div
      className={`p-2.5 rounded-xl border transition ${
        reactionMood === 'sad'
          ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/80'
          : reactionMood === 'excited'
            ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700'
            : `${profile.accentBg} ${profile.accentBorder}`
      } space-y-1.5`}
    >
      <button
        type="button"
        onClick={handleClick}
        className="w-full flex items-center gap-2.5 text-left cursor-pointer"
        title="Haz clic para acariciar a tu gatito QA"
      >
        <KittyAvatar
          level={activeLevel}
          mood={mood}
          size="sm"
          petting={petted}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {profile.name}{' '}
            {reactionMood === 'sad'
              ? 'está triste'
              : reactionMood === 'excited'
                ? '¡está emocionado!'
                : 'te acompaña'}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {subtitle}
          </p>
        </div>
      </button>
      {tipIndex !== null && (
        <p className="text-[11px] text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/70 rounded-lg px-2.5 py-1.5 leading-snug">
          {profile.cheers[tipIndex]}
        </p>
      )}
    </div>
  );
}

interface LessonKittyBuddyProps {
  level: LevelId;
  isCompleted: boolean;
  isExerciseDone: boolean;
  practiceOutcome: 'sad' | 'excited' | null;
}

export function LessonKittyBuddy({
  level,
  isCompleted,
  isExerciseDone,
  practiceOutcome,
}: LessonKittyBuddyProps) {
  const [petted, setPetted] = useState(false);
  const [customCheer, setCustomCheer] = useState<string | null>(null);
  const profile = KITTY_PROFILES[level];

  useEffect(() => {
    if (!petted) return;
    const t = setTimeout(() => setPetted(false), 850);
    return () => clearTimeout(t);
  }, [petted]);

  useEffect(() => {
    setCustomCheer(null);
  }, [level, practiceOutcome]);

  const mood: KittyMood =
    practiceOutcome === 'sad'
      ? 'sad'
      : practiceOutcome === 'excited' || isCompleted
        ? 'excited'
        : isExerciseDone
          ? 'happy'
          : 'idle';

  const containerStyle =
    practiceOutcome === 'sad'
      ? 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-300 dark:border-rose-800'
      : practiceOutcome === 'excited'
        ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700 shadow-sm'
        : `${profile.accentBg} ${profile.accentBorder}`;

  const statusText = customCheer
    ? customCheer
    : practiceOutcome === 'sad'
      ? `¡Miau... qué triste! ${profile.name} vio un error en tu práctica. Revisa por qué falló y vuelve a intentarlo.`
      : practiceOutcome === 'excited'
        ? `¡Súper miau! ${profile.name} está emocionado porque lo resolviste excelente.`
        : isCompleted
          ? `¡Miau! ${profile.name} celebra que completaste esta lección.`
          : isExerciseDone
            ? `¡Laboratorio aprobado! ${profile.name} está feliz con tu avance.`
            : `${profile.name} está estudiando contigo. ¡Tócame para recibir ánimo!`;

  return (
    <button
      type="button"
      onClick={() => {
        setPetted(true);
        const idx = Math.floor(Math.random() * profile.cheers.length);
        setCustomCheer(profile.cheers[idx]);
      }}
      className={`w-full sm:w-auto flex items-center gap-3 px-3.5 py-2 rounded-2xl border ${containerStyle} text-left transition hover:shadow-sm cursor-pointer`}
    >
      <KittyAvatar level={level} mood={mood} size="sm" petting={petted} />
      <div className="min-w-0 max-w-xs">
        <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
          <span>{profile.name}</span>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            • {profile.title}
          </span>
        </p>
        <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
          {statusText}
        </p>
      </div>
    </button>
  );
}
