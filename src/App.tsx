import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { LESSONS, LEVELS } from './data/curriculum';
import {
  fetchAllProgress,
  fetchCurrentUser,
  logoutUser,
  saveLessonProgress,
} from './lib/api';
import { getLevelStatusMap, isLessonUnlocked } from './lib/progression';
import type { Lesson, LessonProgress, User } from './types/qa';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { LessonView } from './components/LessonView';
import { SidebarKittyBadge } from './components/QaKittyCompanion';
import { ToolsCatalog } from './components/ToolsCatalog';

type ActiveTab = 'dashboard' | 'lesson' | 'tools';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>({});
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(LESSONS[0]);
  const [kittyReaction, setKittyReaction] = useState<'sad' | 'excited' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('learning_qa_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('learning_qa_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  useEffect(() => {
    fetchCurrentUser()
      .then((u) => {
        setUser(u);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!user) {
      setProgressMap({});
      return;
    }
    fetchAllProgress()
      .then((items) => {
        const map: Record<string, LessonProgress> = {};
        for (const item of items) {
          map[item.lesson_id] = item;
        }
        setProgressMap(map);
      })
      .catch(() => {
        // Ignore transient load error
      });
  }, [user]);

  async function handleUpdateProgress(
    lessonId: string,
    patch: {
      completed?: boolean;
      exerciseCompleted?: boolean;
      quizScore?: number;
      notes?: string;
    }
  ) {
    const saved = await saveLessonProgress(lessonId, patch);
    setProgressMap((prev) => ({ ...prev, [lessonId]: saved }));
  }

  async function handleLogout() {
    await logoutUser();
    setUser(null);
    setActiveTab('dashboard');
  }

  function openLesson(lesson: Lesson) {
    if (!isLessonUnlocked(lesson, progressMap)) return;
    setSelectedLesson(lesson);
    setKittyReaction(null);
    setActiveTab('lesson');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090d16] text-slate-600 dark:text-slate-300 text-sm font-semibold">
        Cargando Learning About QA...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthView
        onAuthenticated={(u) => setUser(u)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
      />
    );
  }

  const completedCount = LESSONS.filter((l) => progressMap[l.id]?.completed).length;
  const percent = Math.round((completedCount / LESSONS.length) * 100);
  const levelStatusMap = getLevelStatusMap(progressMap);
  const activeLesson = levelStatusMap[selectedLesson.level].unlocked ? selectedLesson : LESSONS[0];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-1.5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setActiveTab('dashboard');
            setKittyReaction(null);
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Mi Progreso
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('tools');
            setKittyReaction(null);
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
            activeTab === 'tools'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Wrench className="h-4 w-4" />
          Herramientas QA
        </button>
      </div>

      {/* Curriculum Navigation */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {LEVELS.map((level) => {
          const levelLessons = LESSONS.filter((l) => l.level === level.id);
          const levelStatus = levelStatusMap[level.id];
          const isUnlocked = levelStatus.unlocked;
          return (
            <div key={level.id} className="space-y-1.5">
              <div className="px-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  {level.badge}
                </p>
                {!isUnlocked && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    <Lock className="h-3 w-3" /> Bloqueado
                  </span>
                )}
              </div>
              {levelLessons.map((lesson) => {
                const isDone = Boolean(progressMap[lesson.id]?.completed);
                const isCurrent = activeTab === 'lesson' && activeLesson.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    disabled={!isUnlocked}
                    title={
                      isUnlocked
                        ? lesson.title
                        : `Completa ${levelStatus.previousLevel?.badge ?? 'el nivel anterior'} para desbloquear`
                    }
                    onClick={() => openLesson(lesson)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 transition ${
                      !isUnlocked
                        ? 'text-slate-400 dark:text-slate-600 opacity-60 cursor-not-allowed'
                        : isCurrent
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800 cursor-pointer'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600 shrink-0" />
                    ) : isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-600 text-[10px] flex items-center justify-center shrink-0">
                        {lesson.order}
                      </span>
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <SidebarKittyBadge
          levelStatusMap={levelStatusMap}
          percent={percent}
          reactionMood={kittyReaction}
        />
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-400">Progreso global</span>
          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{percent}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${percent}%` }} />
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600 flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <LogOut className="h-3.5 w-3.5" /> Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menú de navegación"
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer text-left"
          >
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight block leading-none">
                Learning About QA
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Básico → Senior QA
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-semibold truncate max-w-[160px]">{user.name}</span>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            aria-label="Cambiar tema"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Responsive Shell */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-16 h-[calc(100vh-4rem)]">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col">
              <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="font-extrabold text-sm">Menú de Cursos</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">{sidebarContent}</div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={user}
              progressMap={progressMap}
              onSelectLesson={openLesson}
              onOpenTools={() => setActiveTab('tools')}
            />
          )}

          {activeTab === 'tools' && <ToolsCatalog />}

          {activeTab === 'lesson' && (
            <LessonView
              lesson={activeLesson}
              progress={progressMap[activeLesson.id]}
              progressMap={progressMap}
              onUpdateProgress={handleUpdateProgress}
              onPracticeOutcome={setKittyReaction}
              onNavigateLesson={openLesson}
              onBackDashboard={() => {
                setKittyReaction(null);
                setActiveTab('dashboard');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
