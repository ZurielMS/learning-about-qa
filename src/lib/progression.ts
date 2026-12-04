import { LESSONS, LEVELS } from '../data/curriculum';
import type { Lesson, LessonProgress, LevelId, LevelInfo } from '../types/qa';

export interface LevelUnlockStatus {
  unlocked: boolean;
  completedCount: number;
  totalCount: number;
  percent: number;
  previousLevel: LevelInfo | null;
  remainingInPrevious: number;
}

/**
 * Computes unlock status and completion metrics for each curriculum level.
 * Level 0 (basic) is always unlocked; each subsequent level unlocks once all
 * lessons in the preceding level are marked as completed.
 */
export function getLevelStatusMap(
  progressMap: Record<string, LessonProgress>
): Record<LevelId, LevelUnlockStatus> {
  const result = {} as Record<LevelId, LevelUnlockStatus>;
  let prevAllDone: boolean = true;
  let prevLevel: LevelInfo | null = null;
  let prevRemaining = 0;

  for (const level of LEVELS) {
    const levelLessons = LESSONS.filter((l) => l.level === level.id);
    const totalCount = levelLessons.length;
    const completedCount = levelLessons.filter((l) => Boolean(progressMap[l.id]?.completed)).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const unlocked: boolean = prevLevel === null ? true : prevAllDone;

    result[level.id] = {
      unlocked,
      completedCount,
      totalCount,
      percent,
      previousLevel: prevLevel,
      remainingInPrevious: prevRemaining,
    };

    const currentLevelDone = totalCount > 0 && completedCount === totalCount;
    prevAllDone = unlocked && currentLevelDone;
    prevLevel = level;
    prevRemaining = Math.max(0, totalCount - completedCount);
  }

  return result;
}

export function isLessonUnlocked(
  lesson: Lesson,
  progressMap: Record<string, LessonProgress>
): boolean {
  const statusMap = getLevelStatusMap(progressMap);
  return statusMap[lesson.level].unlocked;
}
