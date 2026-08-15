import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';
import {
  Flame,
  Award,
  CheckSquare,
  User as UserIcon,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Zap,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout } = useAuth();
  const { stats } = useHabits();

  const level = user?.levelInfo?.level || user?.level || 1;
  const title = user?.levelInfo?.title || 'Novice';
  const currentXp = user?.levelInfo?.currentLevelXp ?? (user?.xp || 0);
  const nextXp = user?.levelInfo?.nextLevelXp || 100;
  const progressPercent = user?.levelInfo?.progressPercent || 0;
  const streak = stats?.currentStreak ?? 0;

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          {/* Logo */}
          <div className="brand" onClick={() => setCurrentTab('dashboard')}>
            <div className="brand-icon">
              <Zap size={20} />
            </div>
            <span>HabitForge</span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="nav-links">
            <button
              className={`nav-link ${currentTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentTab('dashboard')}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </button>

            <button
              className={`nav-link ${currentTab === 'habits' ? 'active' : ''}`}
              onClick={() => setCurrentTab('habits')}
            >
              <CheckSquare size={18} />
              <span>Habits</span>
            </button>

            <button
              className={`nav-link ${currentTab === 'achievements' ? 'active' : ''}`}
              onClick={() => setCurrentTab('achievements')}
            >
              <Award size={18} />
              <span>Achievements</span>
            </button>

            <button
              className={`nav-link ${currentTab === 'profile' ? 'active' : ''}`}
              onClick={() => setCurrentTab('profile')}
            >
              <UserIcon size={18} />
              <span>Profile</span>
            </button>
          </nav>

          {/* User Gamification & Actions */}
          <div className="nav-user-section">
            {/* Streak Pill */}
            <div className="streak-tag" title="Current Daily Streak">
              <Flame size={15} />
              <span>{streak} {streak === 1 ? 'day' : 'days'}</span>
            </div>

            {/* Level Pill */}
            <div className="level-badge-pill" title={`Level ${level}: ${title}`}>
              <Sparkles size={14} />
              <span>Lvl {level}</span>
            </div>

            {/* XP Progress Bar on Desktop */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', width: '90px' }} className="desktop-xp-bar">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                <span>XP</span>
                <span>{currentXp}/{nextXp}</span>
              </div>
              <div className="progress-bar-container" style={{ height: '6px' }}>
                <div
                  className="progress-bar-fill amber"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Logout Button */}
            <button
              className="btn-icon"
              onClick={logout}
              title="Sign Out"
              style={{ marginLeft: '4px' }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-bar">
        <button
          className={`mobile-bottom-link ${currentTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentTab('dashboard')}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>

        <button
          className={`mobile-bottom-link ${currentTab === 'habits' ? 'active' : ''}`}
          onClick={() => setCurrentTab('habits')}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <CheckSquare size={20} />
          <span>Habits</span>
        </button>

        <button
          className={`mobile-bottom-link ${currentTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setCurrentTab('achievements')}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <Award size={20} />
          <span>Badges</span>
        </button>

        <button
          className={`mobile-bottom-link ${currentTab === 'profile' ? 'active' : ''}`}
          onClick={() => setCurrentTab('profile')}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <UserIcon size={20} />
          <span>Profile</span>
        </button>
      </div>
    </>
  );
};
