import React, { useEffect, useState } from 'react';
import { Achievement } from '../types';
import { achievementsApi } from '../services/api';
import {
  Trophy,
  Award,
  Flame,
  Zap,
  ShieldCheck,
  CheckCheck,
  Star,
  Crown,
  Footprints,
  Lock,
  Sparkles,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Footprints,
  Flame,
  Zap,
  ShieldCheck,
  CheckCheck,
  Award,
  Star,
  Crown,
  Trophy,
};

export const AchievementsPage: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAchievements = async () => {
      try {
        setIsLoading(true);
        const res = await achievementsApi.getAll();
        setAchievements(res.achievements);
        setTotalCount(res.totalCount);
        setUnlockedCount(res.unlockedCount);
      } catch (error) {
        console.error('Failed to load achievements:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAchievements();
  }, []);

  const progressPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          Achievements & Badges
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Unlock milestone badges and bonus XP by maintaining streaks and completing habits.
        </p>
      </div>

      {/* Summary Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--warning-light)', color: '#d97706', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={22} />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {unlockedCount} of {totalCount} Badges Unlocked
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Keep building consistency to unlock the remaining badges!
              </div>
            </div>
          </div>

          <span className="level-badge-pill">
            <Sparkles size={14} />
            {progressPercent}% Complete
          </span>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-container" style={{ height: '8px' }}>
          <div
            className="progress-bar-fill amber"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Grid of Achievements */}
      {isLoading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
          Loading achievements...
        </div>
      ) : (
        <div className="grid-2">
          {achievements.map((ach) => {
            const IconComponent = ICON_MAP[ach.icon] || Trophy;

            return (
              <div
                key={ach.id}
                className={`achievement-card ${ach.isUnlocked ? '' : 'locked'}`}
              >
                <div className="achievement-icon-wrapper">
                  {ach.isUnlocked ? (
                    <IconComponent size={24} />
                  ) : (
                    <Lock size={20} />
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {ach.title}
                    </h4>

                    <span className="xp-badge" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>
                      <Zap size={12} />
                      +{ach.xpReward} XP
                    </span>
                  </div>

                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '4px', marginBottom: '8px' }}>
                    {ach.description}
                  </p>

                  <div style={{ fontSize: '0.75rem' }}>
                    {ach.isUnlocked ? (
                      <span style={{ color: 'var(--success)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        ✓ Unlocked
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>
                        🔒 Locked
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
