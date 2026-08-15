import { db } from '../db/index.js';
import { users, userAchievements, achievements, habitLogs, habits } from '../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_THRESHOLDS = [
  { level: 1, xpRequired: 0, title: 'Novice' },
  { level: 2, xpRequired: 100, title: 'Apprentice' },
  { level: 3, xpRequired: 250, title: 'Practitioner' },
  { level: 4, xpRequired: 500, title: 'Disciplined' },
  { level: 5, xpRequired: 1000, title: 'Master Forger' },
  { level: 6, xpRequired: 1750, title: 'Grandmaster' },
  { level: 7, xpRequired: 3000, title: 'Legendary' },
];

/**
 * Calculates current level, title, and progress percentage towards next level from total XP.
 */
export function calculateLevel(xp: number): LevelInfo {
  let currentTier = LEVEL_THRESHOLDS[0];
  let nextTier = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].xpRequired) {
      currentTier = LEVEL_THRESHOLDS[i];
      nextTier = LEVEL_THRESHOLDS[i + 1] || {
        level: currentTier.level + 1,
        xpRequired: currentTier.xpRequired + 1500,
        title: 'Mythic Forger',
      };
    } else {
      break;
    }
  }

  const range = nextTier.xpRequired - currentTier.xpRequired;
  const currentProgress = xp - currentTier.xpRequired;
  const progressPercent = Math.min(100, Math.max(0, Math.round((currentProgress / range) * 100)));

  return {
    level: currentTier.level,
    title: currentTier.title,
    currentLevelXp: currentProgress,
    nextLevelXp: range,
    progressPercent,
  };
}

/**
 * Formats a Date object to YYYY-MM-DD string in local time.
 */
export function formatDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates streak metrics given an array of unique sorted YYYY-MM-DD completion dates.
 */
export function calculateStreak(dates: string[]): { currentStreak: number; longestStreak: number } {
  if (!dates || dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Remove duplicates and sort descending (newest first)
  const uniqueSorted = Array.from(new Set(dates)).sort((a, b) => b.localeCompare(a));

  const todayStr = formatDate(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // Check if today or yesterday was completed
  const hasToday = uniqueSorted.includes(todayStr);
  const hasYesterday = uniqueSorted.includes(yesterdayStr);

  if (hasToday || hasYesterday) {
    let checkDate = new Date();
    if (!hasToday) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = formatDate(checkDate);
      if (uniqueSorted.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak historically (sort ascending for this)
  const ascending = Array.from(new Set(dates)).sort((a, b) => a.localeCompare(b));
  let prevDate: Date | null = null;

  for (const dateStr of ascending) {
    const currentDate = new Date(dateStr + 'T00:00:00');
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = currentDate;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
  };
}

/**
 * Checks and awards any newly unlocked achievements for a user.
 */
export async function checkAndUnlockAchievements(userId: number): Promise<{
  newlyUnlocked: Array<{ id: string; title: string; description: string; xpReward: number; icon: string }>;
  totalBonusXp: number;
}> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });
  if (!user) return { newlyUnlocked: [], totalBonusXp: 0 };

  // Fetch all existing unlocked achievement IDs
  const unlocked = await db.query.userAchievements.findMany({
    where: eq(userAchievements.userId, userId),
  });
  const unlockedIds = new Set(unlocked.map((u) => u.achievementId));

  // Fetch user logs
  const allLogs = await db.query.habitLogs.findMany({
    where: eq(habitLogs.userId, userId),
  });

  const totalLogsCount = allLogs.length;

  // Calculate overall user streak
  const dates = allLogs.map((l) => l.completedDate);
  const { currentStreak, longestStreak } = calculateStreak(dates);
  const bestStreak = Math.max(currentStreak, longestStreak);

  // Check today's active habits completion for 'perfectionist'
  const todayStr = formatDate(new Date());
  const activeHabits = await db.query.habits.findMany({
    where: and(eq(habits.userId, userId), eq(habits.isArchived, false)),
  });

  const todayCompletedHabitIds = new Set(
    allLogs.filter((l) => l.completedDate === todayStr).map((l) => l.habitId)
  );

  const isAllDoneToday =
    activeHabits.length > 0 &&
    activeHabits.every((h) => todayCompletedHabitIds.has(h.id));

  const eligibleAchievements: string[] = [];

  if (totalLogsCount >= 1 && !unlockedIds.has('first_step')) {
    eligibleAchievements.push('first_step');
  }
  if (bestStreak >= 3 && !unlockedIds.has('streak_3')) {
    eligibleAchievements.push('streak_3');
  }
  if (bestStreak >= 7 && !unlockedIds.has('streak_7')) {
    eligibleAchievements.push('streak_7');
  }
  if (bestStreak >= 14 && !unlockedIds.has('streak_14')) {
    eligibleAchievements.push('streak_14');
  }
  if (totalLogsCount >= 10 && !unlockedIds.has('habits_10')) {
    eligibleAchievements.push('habits_10');
  }
  if (totalLogsCount >= 50 && !unlockedIds.has('habits_50')) {
    eligibleAchievements.push('habits_50');
  }
  if (user.level >= 3 && !unlockedIds.has('level_3')) {
    eligibleAchievements.push('level_3');
  }
  if (user.level >= 5 && !unlockedIds.has('level_5')) {
    eligibleAchievements.push('level_5');
  }
  if (isAllDoneToday && !unlockedIds.has('perfectionist')) {
    eligibleAchievements.push('perfectionist');
  }

  if (eligibleAchievements.length === 0) {
    return { newlyUnlocked: [], totalBonusXp: 0 };
  }

  // Fetch full details of eligible achievements
  const newlyUnlockedDetails = [];
  let totalBonusXp = 0;

  for (const achId of eligibleAchievements) {
    const ach = await db.query.achievements.findFirst({
      where: eq(achievements.id, achId),
    });
    if (ach) {
      await db.insert(userAchievements).values({
        userId,
        achievementId: ach.id,
      });
      totalBonusXp += ach.xpReward;
      newlyUnlockedDetails.push({
        id: ach.id,
        title: ach.title,
        description: ach.description,
        xpReward: ach.xpReward,
        icon: ach.icon,
      });
    }
  }

  // If bonus XP was awarded, update user total XP and Level
  if (totalBonusXp > 0) {
    const newXp = user.xp + totalBonusXp;
    const { level } = calculateLevel(newXp);
    await db.update(users)
      .set({ xp: newXp, level })
      .where(eq(users.id, userId));
  }

  return {
    newlyUnlocked: newlyUnlockedDetails,
    totalBonusXp,
  };
}
