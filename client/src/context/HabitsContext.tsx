import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Habit, UserStats } from '../types';
import { habitsApi, userApi } from '../services/api';
import { useAuth } from './AuthContext';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'xp' | 'info' | 'achievement';
  icon?: string;
}

interface HabitsContextType {
  habits: Habit[];
  stats: UserStats | null;
  today: string;
  isLoading: boolean;
  toasts: ToastItem[];
  fetchHabits: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createHabit: (data: Partial<Habit>) => Promise<Habit>;
  updateHabit: (id: number, data: Partial<Habit>) => Promise<Habit>;
  deleteHabit: (id: number) => Promise<void>;
  toggleHabit: (id: number, date?: string) => Promise<void>;
  addToast: (message: string, type?: ToastItem['type'], icon?: string) => void;
  removeToast: (id: string) => void;
}

const HabitsContext = createContext<HabitsContextType | undefined>(undefined);

export const HabitsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated, updateUser } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [today, setToday] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, type: ToastItem['type'] = 'info', icon?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, icon }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchHabits = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoading(true);
      const res = await habitsApi.getAll();
      setHabits(res.habits);
      if (res.today) setToday(res.today);
    } catch (error) {
      console.error('Failed to fetch habits:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await userApi.getStats();
      setStats(res.stats);
      updateUser(res.user);
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  }, [isAuthenticated, updateUser]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchHabits();
      fetchStats();
    } else {
      setHabits([]);
      setStats(null);
    }
  }, [isAuthenticated, fetchHabits, fetchStats]);

  const createHabit = async (data: Partial<Habit>): Promise<Habit> => {
    const res = await habitsApi.create(data);
    setHabits((prev) => [res.habit, ...prev]);
    addToast(`Habit "${res.habit.title}" created!`, 'success');
    fetchStats();
    return res.habit;
  };

  const updateHabit = async (id: number, data: Partial<Habit>): Promise<Habit> => {
    const res = await habitsApi.update(id, data);
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...res.habit } : h)));
    addToast('Habit updated successfully!', 'success');
    fetchStats();
    return res.habit;
  };

  const deleteHabit = async (id: number): Promise<void> => {
    await habitsApi.delete(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
    addToast('Habit deleted.', 'info');
    fetchStats();
  };

  const toggleHabit = async (id: number, date?: string): Promise<void> => {
    try {
      const res = await habitsApi.toggle(id, date);
      // Update the habit in list
      setHabits((prev) => prev.map((h) => (h.id === id ? res.habit : h)));

      // Update user state (XP & Level)
      updateUser({
        xp: res.user.xp,
        level: res.user.level,
        levelInfo: res.user.levelInfo,
      });

      if (res.isCompleted) {
        addToast(`+${res.xpGained} XP! Habit completed for today!`, 'xp');
      }

      // Check if achievements unlocked
      if (res.newlyUnlockedAchievements && res.newlyUnlockedAchievements.length > 0) {
        for (const ach of res.newlyUnlockedAchievements) {
          addToast(`🏆 Achievement Unlocked: ${ach.title} (+${ach.xpReward} XP)!`, 'achievement');
        }
      }

      fetchStats();
    } catch (error) {
      console.error('Failed to toggle habit:', error);
      addToast('Failed to update habit status.', 'info');
    }
  };

  return (
    <HabitsContext.Provider
      value={{
        habits,
        stats,
        today,
        isLoading,
        toasts,
        fetchHabits,
        fetchStats,
        createHabit,
        updateHabit,
        deleteHabit,
        toggleHabit,
        addToast,
        removeToast,
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
};

export const useHabits = (): HabitsContextType => {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
};
