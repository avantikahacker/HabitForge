import React, { useState } from 'react';
import { useHabits } from '../context/HabitsContext';
import { HabitCard } from '../components/HabitCard';
import { HabitModal } from '../components/HabitModal';
import { Habit } from '../types';
import { Plus, Search, CheckSquare, Archive, Layers } from 'lucide-react';

export const HabitsPage: React.FC = () => {
  const { habits, updateHabit } = useHabits();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const displayedHabits = habits.filter((h) => {
    const matchesArchived = activeTab === 'archived' ? h.isArchived : !h.isArchived;
    const matchesSearch =
      h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.description && h.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      h.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesArchived && matchesSearch;
  });

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleToggleArchive = async (habit: Habit) => {
    await updateHabit(habit.id, { isArchived: !habit.isArchived });
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Manage Habits
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Create, customize, and track all your personal routines.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleCreate}>
          <Plus size={18} />
          <span>New Habit</span>
        </button>
      </div>

      {/* Tabs and Search Bar */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          {/* Active / Archived Tabs */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('active')}
            >
              <Layers size={14} />
              Active ({habits.filter((h) => !h.isArchived).length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'archived' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('archived')}
            >
              <Archive size={14} />
              Archived ({habits.filter((h) => h.isArchived).length})
            </button>
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search habits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '32px', paddingRight: '12px', paddingTop: '6px', paddingBottom: '6px', fontSize: '0.85rem' }}
            />
          </div>
        </div>
      </div>

      {/* Habits List */}
      {displayedHabits.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ width: '44px', height: '44px', background: 'var(--bg-muted)', color: 'var(--text-muted)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <CheckSquare size={22} />
          </div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>
            {activeTab === 'archived' ? 'No archived habits' : 'No habits found'}
          </h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
            {activeTab === 'archived'
              ? 'Completed or retired habits you archive will appear here.'
              : searchQuery
              ? 'Try clearing your search query.'
              : 'Click "+ New Habit" to create your first habit.'}
          </p>
        </div>
      ) : (
        <div>
          {displayedHabits.map((habit) => (
            <div key={habit.id} style={{ position: 'relative' }}>
              <HabitCard habit={habit} onEdit={handleEdit} />
              {activeTab === 'archived' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-6px', marginBottom: '12px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleArchive(habit)}
                  >
                    Restore Habit
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Habit Modal */}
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
