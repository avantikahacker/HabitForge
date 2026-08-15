import { Router, Response } from 'express';
import { db } from '../db/index.js';
import { habits, habitLogs, users } from '../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { calculateLevel, calculateStreak, checkAndUnlockAchievements, formatDate } from '../services/gamification.js';

const router = Router();

// Apply auth middleware to all habit routes
router.use(authenticateToken);

// GET all habits for current user with streak and log details
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const todayStr = formatDate(new Date());

    // Fetch habits
    const userHabits = await db.query.habits.findMany({
      where: eq(habits.userId, userId),
      orderBy: [desc(habits.createdAt)],
    });

    // Fetch all logs for this user
    const userLogs = await db.query.habitLogs.findMany({
      where: eq(habitLogs.userId, userId),
    });

    // Group logs by habitId
    const logsByHabit = new Map<number, typeof userLogs>();
    for (const log of userLogs) {
      if (!logsByHabit.has(log.habitId)) {
        logsByHabit.set(log.habitId, []);
      }
      logsByHabit.get(log.habitId)!.push(log);
    }

    const enrichedHabits = userHabits.map((habit) => {
      const logs = logsByHabit.get(habit.id) || [];
      const completedDates = logs.map((l) => l.completedDate);
      const isCompletedToday = completedDates.includes(todayStr);
      const { currentStreak, longestStreak } = calculateStreak(completedDates);

      return {
        ...habit,
        isCompletedToday,
        currentStreak,
        longestStreak,
        totalCompletions: logs.length,
        completedDates,
      };
    });

    res.json({ habits: enrichedHabits, today: todayStr });
  } catch (error) {
    console.error('Fetch habits error:', error);
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

// POST create a new habit
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const {
      title,
      description,
      category = 'general',
      frequency = 'daily',
      targetDays = 7,
      color = '#3b82f6',
      icon = 'Sparkles',
      xpReward = 25,
    } = req.body;

    if (!title || !title.trim()) {
      res.status(400).json({ error: 'Habit title is required' });
      return;
    }

    const [newHabit] = await db.insert(habits).values({
      userId,
      title: title.trim(),
      description: description ? description.trim() : null,
      category,
      frequency,
      targetDays: Number(targetDays) || 7,
      color,
      icon,
      xpReward: Number(xpReward) || 25,
      isArchived: false,
    }).returning();

    res.status(201).json({
      message: 'Habit created successfully',
      habit: {
        ...newHabit,
        isCompletedToday: false,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        completedDates: [],
      },
    });
  } catch (error) {
    console.error('Create habit error:', error);
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

// PUT update an existing habit
router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const habitId = parseInt(idParam, 10);

    if (isNaN(habitId)) {
      res.status(400).json({ error: 'Invalid habit ID' });
      return;
    }

    const existing = await db.query.habits.findFirst({
      where: and(eq(habits.id, habitId), eq(habits.userId, userId)),
    });

    if (!existing) {
      res.status(404).json({ error: 'Habit not found' });
      return;
    }

    const {
      title,
      description,
      category,
      frequency,
      targetDays,
      color,
      icon,
      xpReward,
      isArchived,
    } = req.body;

    const [updatedHabit] = await db.update(habits)
      .set({
        title: title !== undefined ? title.trim() : existing.title,
        description: description !== undefined ? (description ? description.trim() : null) : existing.description,
        category: category !== undefined ? category : existing.category,
        frequency: frequency !== undefined ? frequency : existing.frequency,
        targetDays: targetDays !== undefined ? Number(targetDays) : existing.targetDays,
        color: color !== undefined ? color : existing.color,
        icon: icon !== undefined ? icon : existing.icon,
        xpReward: xpReward !== undefined ? Number(xpReward) : existing.xpReward,
        isArchived: isArchived !== undefined ? Boolean(isArchived) : existing.isArchived,
      })
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .returning();

    res.json({ message: 'Habit updated successfully', habit: updatedHabit });
  } catch (error) {
    console.error('Update habit error:', error);
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

// DELETE a habit
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const habitId = parseInt(idParam, 10);

    if (isNaN(habitId)) {
      res.status(400).json({ error: 'Invalid habit ID' });
      return;
    }

    const deleted = await db.delete(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: 'Habit not found' });
      return;
    }

    res.json({ message: 'Habit deleted successfully' });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

// POST toggle completion status for a habit on a specific date (defaults to today)
router.post('/:id/toggle', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const habitId = parseInt(idParam, 10);
    const targetDate = req.body.date || formatDate(new Date());

    if (isNaN(habitId)) {
      res.status(400).json({ error: 'Invalid habit ID' });
      return;
    }

    const habit = await db.query.habits.findFirst({
      where: and(eq(habits.id, habitId), eq(habits.userId, userId)),
    });

    if (!habit) {
      res.status(404).json({ error: 'Habit not found' });
      return;
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check if habit is already logged for this date
    const existingLog = await db.query.habitLogs.findFirst({
      where: and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.completedDate, targetDate)
      ),
    });

    let isCompleted = false;
    let xpGained = 0;

    if (existingLog) {
      // Uncheck / Remove log
      await db.delete(habitLogs).where(eq(habitLogs.id, existingLog.id));
      const newXp = Math.max(0, user.xp - existingLog.xpEarned);
      const { level } = calculateLevel(newXp);
      await db.update(users).set({ xp: newXp, level }).where(eq(users.id, userId));
      isCompleted = false;
    } else {
      // Check / Add log
      const xpEarned = habit.xpReward;
      await db.insert(habitLogs).values({
        habitId,
        userId,
        completedDate: targetDate,
        xpEarned,
      });

      const newXp = user.xp + xpEarned;
      const { level } = calculateLevel(newXp);
      await db.update(users).set({ xp: newXp, level }).where(eq(users.id, userId));
      isCompleted = true;
      xpGained = xpEarned;
    }

    // Check for achievements if completed
    let achievementResults = { newlyUnlocked: [] as any[], totalBonusXp: 0 };
    if (isCompleted) {
      achievementResults = await checkAndUnlockAchievements(userId);
    }

    // Fetch updated user
    const updatedUser = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });
    const levelInfo = calculateLevel(updatedUser?.xp || 0);

    // Fetch updated habit logs for streaks
    const habitAllLogs = await db.query.habitLogs.findMany({
      where: eq(habitLogs.habitId, habitId),
    });
    const dates = habitAllLogs.map((l) => l.completedDate);
    const { currentStreak, longestStreak } = calculateStreak(dates);

    res.json({
      isCompleted,
      xpGained,
      date: targetDate,
      habit: {
        ...habit,
        isCompletedToday: targetDate === formatDate(new Date()) ? isCompleted : dates.includes(formatDate(new Date())),
        currentStreak,
        longestStreak,
        totalCompletions: habitAllLogs.length,
        completedDates: dates,
      },
      user: {
        id: updatedUser?.id,
        xp: updatedUser?.xp,
        level: updatedUser?.level,
        levelInfo,
      },
      newlyUnlockedAchievements: achievementResults.newlyUnlocked,
      totalBonusXp: achievementResults.totalBonusXp,
    });
  } catch (error) {
    console.error('Toggle habit error:', error);
    res.status(500).json({ error: 'Failed to toggle habit status' });
  }
});

export default router;
