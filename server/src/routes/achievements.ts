import { Router, Response } from 'express';
import { db } from '../db/index.js';
import { achievements, userAchievements } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

// GET all achievements with user unlock status
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;

    // Fetch all achievements
    const allAchievements = await db.query.achievements.findMany({
      orderBy: [desc(achievements.xpReward)],
    });

    // Fetch unlocked achievements for this user
    const unlocked = await db.query.userAchievements.findMany({
      where: eq(userAchievements.userId, userId),
    });

    const unlockedMap = new Map<string, Date>();
    for (const u of unlocked) {
      unlockedMap.set(u.achievementId, u.unlockedAt);
    }

    const mapped = allAchievements.map((ach) => ({
      ...ach,
      isUnlocked: unlockedMap.has(ach.id),
      unlockedAt: unlockedMap.get(ach.id) || null,
    }));

    res.json({
      achievements: mapped,
      totalCount: allAchievements.length,
      unlockedCount: unlocked.length,
    });
  } catch (error) {
    console.error('Fetch achievements error:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
});

export default router;
