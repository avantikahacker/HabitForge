import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';
import { Sparkles, Flame, CheckCircle2, Trophy } from 'lucide-react';

export const LevelCard: React.FC = () => {
  const { user } = useAuth();
  const { stats } = useHabits();

  const level = user?.levelInfo?.level || user?.level || 1;
  const title = user?.levelInfo?.title || 'Novice';
  const currentXp = user?.levelInfo?.currentLevelXp ?? (user?.xp || 0);
  const nextXp = user?.levelInfo?.nextLevelXp || 100;
  const progressPercent = user?.levelInfo?.progressPercent || 0;

  const todayCompleted = stats?.todayCompletedCount || 0;
  const todayTotal = stats?.todayTotalCount || 0;
  const streak = stats?.currentStreak || 0;
  const longestStreak = stats?.longestStreak || 0;

  return (
    <div className="card" style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="level-badge-pill" style={{ fontSize: '0.85rem' }}>
              <Sparkles size={14} />
              Level {level}
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              {title}
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Total Earned XP: <strong style={{ color: 'var(--text-primary)' }}>{user?.xp || 0} XP</strong>
          </p>
        </div>

        {/* Quick Stats Counter Chips */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--bg-muted)', padding: '8px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={13} color="var(--success)" />
              Today
            </div>
            <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>
              {todayCompleted} / {todayTotal}
            </div>
          </div>

          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '8px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#c2410c', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Flame size={13} />
              Streak
            </div>
            <div style={{ fontWeight: '700', fontSize: '1.1rem', color: '#c2410c' }}>
              {streak} {streak === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div style={{ background: 'var(--bg-muted)', padding: '8px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Trophy size={13} color="var(--warning)" />
              Best
            </div>
            <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>
              {longestStreak} d
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar to Next Level */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
          <span>Level Progress</span>
          <span>
            <strong>{currentXp}</strong> / {nextXp} XP to Level {level + 1} ({progressPercent}%)
          </span>
        </div>
        <div className="progress-bar-container" style={{ height: '10px' }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPercent}%`, backgroundColor: 'var(--primary)' }}
          />
        </div>
      </div>
    </div>
  );
};
