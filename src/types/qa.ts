export type LevelId = 'basic' | 'mid' | 'advanced' | 'senior';

export type LabType =
  | 'quiz-scenarios'
  | 'boundary-lab'
  | 'bug-hunt'
  | 'test-pyramid-lab'
  | 'ux-audit'
  | 'api-playground'
  | 'sql-lab'
  | 'api-mock-lab'
  | 'locator-lab'
  | 'playwright-builder'
  | 'cicd-debugger'
  | 'automation-roi-lab'
  | 'perf-simulator'
  | 'security-audit'
  | 'senior-decision'
  | 'release-readiness-lab';

export interface User {
  id: string;
  name: string;
  email: string;
  targetLevel: string;
  createdAt: string;
}

export interface LessonProgress {
  user_id: string;
  lesson_id: string;
  completed: boolean;
  exercise_completed: boolean;
  quiz_score: number | null;
  notes: string;
  updated_at: string;
}

export interface QATool {
  id: string;
  name: string;
  category: 'Gestión & Bugs' | 'API Testing' | 'Automatización E2E' | 'Bases de Datos' | 'Performance' | 'Seguridad & A11y' | 'Dev & CI/CD';
  level: LevelId;
  summary: string;
  whenToUse: string;
  url: string;
  os: string[];
  pricing: 'Gratis / Open Source' | 'Freemium' | 'Plan Gratis';
  installTip?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongReasons?: Record<number, string>;
  improvementTip?: string;
}

export interface LessonSection {
  title: string;
  body: string;
  bullets?: string[];
  codeExample?: {
    language: string;
    caption: string;
    code: string;
  };
  tip?: string;
}

export interface Lesson {
  id: string;
  level: LevelId;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xp: number;
  objectives: string[];
  sections: LessonSection[];
  practiceSteps: string[];
  labType: LabType;
  labTitle: string;
  labDescription: string;
  toolIds: string[];
  quiz: QuizQuestion[];
}

export interface LevelInfo {
  id: LevelId;
  badge: string;
  title: string;
  roleTitle: string;
  description: string;
  accentColor: string;
}
