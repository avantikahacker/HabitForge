import React, { useState } from 'react';
import { useHabits } from '../context/HabitsContext';
import { HabitCard } from '../components/HabitCard';
import { HabitModal } from '../components/HabitModal';
import { LevelCard } from '../components/LevelCard';
import { WeeklyMatrix } from '../components/WeeklyMatrix';
import { Habit } from '../types';
import { Plus, Sparkles, CheckCircle2, Circle } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { habits, isLoading } = useHabits();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const categories = ['all', 'health', 'fitness', 'productivity', 'mindfulness', 'learning', 'lifestyle', 'general'];

  // Filter active habits
  const activeHabits = habits.filter((h) => !h.isArchived);

  const filteredHabits = activeHabits.filter((h) => {
    const matchesCategory = selectedCategory === 'all' || h.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'completed' && h.isCompletedToday) ||
      (statusFilter === 'pending' && !h.isCompletedToday);
    return matchesCategory && matchesStatus;
  });

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  return (
    <div>
      {/* Level and Weekly Activity Cards */}
      <LevelCard />
      <WeeklyMatrix />

      {/* Main Section Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Today's Habits
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Complete your habits daily to earn XP, level up, and build streaks.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleCreateNew}
        >
          <Plus size={18} />
          <span>New Habit</span>
        </button>
      </div>

      {/* Category Pills Filter */}
      <div className="pill-container">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
            style={{ textTransform: 'capitalize' }}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* Status Filter Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('all')}
          >
            All ({activeHabits.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('pending')}
          >
            <Circle size={12} />
            Pending ({activeHabits.filter((h) => !h.isCompletedToday).length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter('completed')}
          >
            <CheckCircle2 size={12} />
            Completed ({activeHabits.filter((h) => h.isCompletedToday).length})
          </button>
        </div>
      </div>

      {/* Habits List */}
      {isLoading && habits.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
          Loading your habits...
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ width: '48px', height: '48px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Sparkles size={24} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '6px' }}>
            {activeHabits.length === 0 ? 'No habits yet' : 'No habits match this filter'}
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 18px' }}>
            {activeHabits.length === 0
              ? 'Start building discipline today. Create your first habit and earn your first 50 XP bonus!'
              : 'Try selecting a different category or status filter above.'}
          </p>
          {activeHabits.length === 0 && (
            <button type="button" className="btn btn-primary" onClick={handleCreateNew}>
              <Plus size={18} />
              <span>Create First Habit</span>
            </button>
          )}
        </div>
      ) : (
        <div>
          {filteredHabits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} onEdit={handleEditHabit} />
          ))}
        </div>
      )}

      {/* Create / Edit Habit Modal */}
      <HabitModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingHabit(null);
        }}
        habitToEdit={editingHabit}
      />
    </div>
  );
};
