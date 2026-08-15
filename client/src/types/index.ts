export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface User {
  id: number;
  email: string;
  username: string;
  xp: number;
  level: number;
  levelInfo: LevelInfo;
  createdAt?: string;
}

export interface Habit {
  id: number;
  userId: number;
  title: string;
  description?: string | null;
  category: 'general' | 'health' | 'fitness' | 'productivity' | 'mindfulness' | 'learning' | string;
  frequency: 'daily' | 'weekly' | string;
  targetDays: number;
  color: string;
  icon: string;
  xpReward: number;
  isArchived: boolean;
  isCompletedToday: boolean;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completedDates: string[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  category: string;
  isUnlocked: boolean;
  unlockedAt?: string | null;
}

export interface DayHistory {
  date: string;
  dayName: string;
  completedCount: number;
  isCompleted: boolean;
}

export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  totalActiveHabits: number;
  todayCompletedCount: number;
  todayTotalCount: number;
  unlockedAchievementsCount: number;
  last7Days: DayHistory[];
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ToggleResponse {
  isCompleted: boolean;
  xpGained: number;
  date: string;
  habit: Habit;
  user: {
    id: number;
    xp: number;
    level: number;
    levelInfo: LevelInfo;
  };
  newlyUnlockedAchievements: Array<{
    id: string;
    title: string;
    description: string;
    xpReward: number;
    icon: string;
  }>;
  totalBonusXp: number;
}
