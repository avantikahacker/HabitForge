import React from 'react';
import { Habit } from '../types';
import { useHabits } from '../context/HabitsContext';
import {
  Check,
  Flame,
  Zap,
  Edit2,
  Trash2,
  Calendar,
} from 'lucide-react';

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onEdit }) => {
  const { toggleHabit, deleteHabit } = useHabits();

  const handleToggle = () => {
    toggleHabit(habit.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${habit.title}"?`)) {
      deleteHabit(habit.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(habit);
  };

  return (
    <div className={`habit-card ${habit.isCompletedToday ? 'completed' : ''}`}>
      <div className="habit-left">
        {/* Toggle Completion Box */}
        <button
          type="button"
          className={`habit-checkbox ${habit.isCompletedToday ? 'checked' : ''}`}
          onClick={handleToggle}
          title={habit.isCompletedToday ? 'Mark as incomplete' : 'Mark as complete for today'}
          aria-label={habit.isCompletedToday ? 'Mark as incomplete' : 'Mark as complete for today'}
        >
          {habit.isCompletedToday && <Check size={22} strokeWidth={3} />}
        </button>

        {/* Habit Content */}
        <div className="habit-info">
          <div className={`habit-title ${habit.isCompletedToday ? 'checked' : ''}`}>
            {habit.title}
          </div>

          {habit.description && (
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              {habit.description}
            </p>
          )}

          {/* Meta Tags */}
          <div className="habit-meta">
            {/* Category Tag */}
            <span className="badge-tag" style={{ textTransform: 'capitalize' }}>
              {habit.category}
            </span>

            {/* Streak Tag */}
            {habit.currentStreak > 0 && (
              <span className="streak-tag">
                <Flame size={13} />
                <span>{habit.currentStreak}d streak</span>
              </span>
            )}

            {/* Target Frequency */}
            <span className="badge-tag">
              <Calendar size={13} />
              <span>{habit.frequency === 'daily' ? `${habit.targetDays}x / wk` : 'Weekly'}</span>
            </span>

            {/* XP Value */}
            <span className="xp-badge" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>
              <Zap size={12} />
              <span>+{habit.xpReward} XP</span>
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="habit-right">
        <button
          type="button"
          className="btn-icon"
          onClick={handleEdit}
          title="Edit habit"
          aria-label="Edit habit"
        >
          <Edit2 size={16} />
        </button>

        <button
          type="button"
          className="btn-icon"
          onClick={handleDelete}
          title="Delete habit"
          aria-label="Delete habit"
          style={{ color: 'var(--danger)' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};
