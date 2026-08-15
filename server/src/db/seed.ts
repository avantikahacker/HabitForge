import { db, pool } from './index.js';
import { achievements } from './schema.js';

export const INITIAL_ACHIEVEMENTS = [
  {
    id: 'first_step',
    title: 'First Step',
    description: 'Complete your first habit check-in.',
    icon: 'Footprints',
    xpReward: 50,
    category: 'milestone',
  },
  {
    id: 'streak_3',
    title: 'Spark of Habit',
    description: 'Maintain a 3-day completion streak on any habit.',
    icon: 'Flame',
    xpReward: 75,
    category: 'streak',
  },
  {
    id: 'streak_7',
    title: 'Unstoppable Momentum',
    description: 'Maintain a 7-day completion streak.',
    icon: 'Zap',
    xpReward: 150,
    category: 'streak',
  },
  {
    id: 'streak_14',
    title: 'Iron Will',
    description: 'Maintain a 14-day completion streak.',
    icon: 'ShieldCheck',
    xpReward: 300,
    category: 'streak',
  },
  {
    id: 'habits_10',
    title: 'Habit Builder',
    description: 'Complete 10 total habit check-ins.',
    icon: 'CheckCheck',
    xpReward: 100,
    category: 'milestone',
  },
  {
    id: 'habits_50',
    title: 'Century of Focus',
    description: 'Complete 50 total habit check-ins.',
    icon: 'Award',
    xpReward: 250,
    category: 'milestone',
  },
  {
    id: 'level_3',
    title: 'Apprentice Forger',
    description: 'Reach Level 3.',
    icon: 'Star',
    xpReward: 100,
    category: 'level',
  },
  {
    id: 'level_5',
    title: 'Master Forger',
    description: 'Reach Level 5.',
    icon: 'Crown',
    xpReward: 250,
    category: 'level',
  },
  {
    id: 'perfectionist',
    title: 'Daily Champion',
    description: 'Complete all active daily habits in a single day.',
    icon: 'Trophy',
    xpReward: 150,
    category: 'daily',
  },
];

export async function seedAchievements() {
  console.log('🌱 Seeding achievements...');
  try {
    for (const achievement of INITIAL_ACHIEVEMENTS) {
      await db.insert(achievements)
        .values(achievement)
        .onConflictDoUpdate({
          target: achievements.id,
          set: {
            title: achievement.title,
            description: achievement.description,
            icon: achievement.icon,
            xpReward: achievement.xpReward,
            category: achievement.category,
          },
        });
    }
    console.log('✅ Achievements seeded successfully.');
  } catch (error) {
    console.error('Error seeding achievements:', error);
  }
}

// If run directly
if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  seedAchievements().then(() => {
    pool.end();
  });
}
