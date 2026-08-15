import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';
import { userApi } from '../services/api';
import {
  User as UserIcon,
  Sparkles,
  Flame,
  CheckCircle2,
  Calendar,
  LogOut,
  Save,
  Check,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { stats, addToast } = useHabits();

  const [username, setUsername] = useState(user?.username || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const level = user?.levelInfo?.level || user?.level || 1;
  const title = user?.levelInfo?.title || 'Novice';
  const totalXp = user?.xp || 0;
  const streak = stats?.currentStreak || 0;
  const longestStreak = stats?.longestStreak || 0;
  const totalCompletions = stats?.totalCompletions || 0;
  const badgesCount = stats?.unlockedAchievementsCount || 0;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    try {
      setIsSaving(true);
      const res = await userApi.updateProfile({ username });
      updateUser(res.user);
      setSaveSuccess(true);
      addToast('Profile updated successfully!', 'success');
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
      addToast('Failed to update username.', 'info');
    } finally {
      setIsSaving(false);
    }
  };

  const formattedJoinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          Player Profile
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          View your gamification progression, stats summary, and account settings.
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        {/* Stat 1: Rank & Level */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Sparkles size={20} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Level & Rank</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
            Lvl {level} • {title}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalXp} Total XP
          </div>
        </div>

        {/* Stat 2: Streaks */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', background: '#fff7ed', color: '#c2410c', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Flame size={20} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Current Streak</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#c2410c', marginTop: '2px' }}>
            {streak} {streak === 1 ? 'Day' : 'Days'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Best: {longestStreak} Days
          </div>
        </div>

        {/* Stat 3: Lifetime Check-ins */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <CheckCircle2 size={20} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Habit Check-ins</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
            {totalCompletions} Completed
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {badgesCount} Badges Unlocked
          </div>
        </div>
      </div>

      {/* Account Settings Card */}
      <div className="card" style={{ maxWidth: '600px' }}>
        <h3 className="card-title" style={{ marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserIcon size={18} />
          Account Details
        </h3>

        <form onSubmit={handleUpdateProfile}>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-email">Email Address</label>
            <input
              id="profile-email"
              type="email"
              className="form-input"
              value={user?.email || ''}
              disabled
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)', cursor: 'not-allowed' }}
            />
            <small style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email cannot be changed.</small>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-username">Username</label>
            <input
              id="profile-username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Member Since</label>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} />
              {formattedJoinDate}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={logout}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {saveSuccess && (
                <span style={{ color: 'var(--success)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Check size={14} /> Saved
                </span>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving || username === user?.username}
              >
                <Save size={16} />
                <span>{isSaving ? 'Saving...' : 'Update Username'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
