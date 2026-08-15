import { Router, Response } from 'express';
import { db } from '../db/index.js';
import { users, habits, habitLogs, userAchievements } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { calculateLevel, calculateStreak, formatDate } from '../services/gamification.js';

const router = Router();
router.use(authenticateToken);

// GET user stats summary
router.get('/stats', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const levelInfo = calculateLevel(user.xp);

    // Fetch user's habits
    const userHabits = await db.query.habits.findMany({
      where: eq(habits.userId, userId),
    });

    const activeHabits = userHabits.filter((h) => !h.isArchived);

    // Fetch all logs
    const allLogs = await db.query.habitLogs.findMany({
      where: eq(habitLogs.userId, userId),
    });

    const todayStr = formatDate(new Date());

    // Calculate streaks across all logs
    const dates = allLogs.map((l) => l.completedDate);
    const { currentStreak, longestStreak } = calculateStreak(dates);

    // Calculate today's completions
    const todayLogs = allLogs.filter((l) => l.completedDate === todayStr);
    const todayCompletedHabitIds = new Set(todayLogs.map((l) => l.habitId));
    const todayCompletedCount = activeHabits.filter((h) => todayCompletedHabitIds.has(h.id)).length;

    // Calculate last 7 days history
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatDate(d);
      const dayLogs = allLogs.filter((l) => l.completedDate === dateStr);
      last7Days.push({
        date: dateStr,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        completedCount: dayLogs.length,
        isCompleted: dayLogs.length > 0,
      });
    }

    // Achievements unlocked count
    const unlockedAchievements = await db.query.userAchievements.findMany({
      where: eq(userAchievements.userId, userId),
    });

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        xp: user.xp,
        level: user.level,
        levelInfo,
        createdAt: user.createdAt,
      },
      stats: {
        currentStreak,
        longestStreak,
        totalCompletions: allLogs.length,
        totalActiveHabits: activeHabits.length,
        todayCompletedCount,
        todayTotalCount: activeHabits.length,
        unlockedAchievementsCount: unlockedAchievements.length,
        last7Days,
      },
    });
  } catch (error) {
    console.error('Fetch user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

// PUT update user profile
router.put('/profile', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const { username } = req.body;

    if (!username || !username.trim()) {
      res.status(400).json({ error: 'Username cannot be empty' });
      return;
    }

    const [updatedUser] = await db.update(users)
      .set({ username: username.trim() })
      .where(eq(users.id, userId))
      .returning();

    const levelInfo = calculateLevel(updatedUser.xp);

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        xp: updatedUser.xp,
        level: updatedUser.level,
        levelInfo,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
