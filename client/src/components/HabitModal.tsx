import React, { useState, useEffect } from 'react';
import { Habit } from '../types';
import { useHabits } from '../context/HabitsContext';
import { X } from 'lucide-react';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  habitToEdit?: Habit | null;
}

const CATEGORIES = [
  { value: 'health', label: 'Health' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'productivity', label: 'Productivity' },
  { value: 'mindfulness', label: 'Mindfulness' },
  { value: 'learning', label: 'Learning' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'general', label: 'General' },
];

const COLORS = [
  '#4f46e5', // Indigo
  '#2563eb', // Blue
  '#0891b2', // Cyan
  '#059669', // Emerald
  '#d97706', // Amber
  '#dc2626', // Red
  '#7c3aed', // Purple
  '#db2777', // Pink
];

export const HabitModal: React.FC<HabitModalProps> = ({ isOpen, onClose, habitToEdit }) => {
  const { createHabit, updateHabit } = useHabits();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [frequency, setFrequency] = useState('daily');
  const [targetDays, setTargetDays] = useState(7);
  const [color, setColor] = useState('#4f46e5');
  const [xpReward, setXpReward] = useState(25);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (habitToEdit) {
      setTitle(habitToEdit.title);
      setDescription(habitToEdit.description || '');
      setCategory(habitToEdit.category || 'general');
      setFrequency(habitToEdit.frequency || 'daily');
      setTargetDays(habitToEdit.targetDays || 7);
      setColor(habitToEdit.color || '#4f46e5');
      setXpReward(habitToEdit.xpReward || 25);
    } else {
      setTitle('');
      setDescription('');
      setCategory('general');
      setFrequency('daily');
      setTargetDays(7);
      setColor('#4f46e5');
      setXpReward(25);
    }
    setError('');
  }, [habitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit title.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      if (habitToEdit) {
        await updateHabit(habitToEdit.id, {
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          frequency,
          targetDays,
          color,
          xpReward,
        });
      } else {
        await createHabit({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          frequency,
          targetDays,
          color,
          xpReward,
        });
      }

      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save habit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="card-title">
            {habitToEdit ? 'Edit Habit' : 'Create New Habit'}
          </h3>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="form-error" style={{ marginBottom: '14px' }}>{error}</div>}

          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="habit-title">Habit Title *</label>
            <input
              id="habit-title"
              type="text"
              className="form-input"
              placeholder="e.g. 30 Minutes Morning Workout"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="habit-desc">Description (Optional)</label>
            <textarea
              id="habit-desc"
              className="form-textarea"
              placeholder="Why do you want to build this habit? Any specific details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Category & Frequency Row */}
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="habit-cat">Category</label>
              <select
                id="habit-cat"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="habit-freq">Target Days / Week</label>
              <select
                id="habit-freq"
                className="form-select"
                value={targetDays}
                onChange={(e) => setTargetDays(Number(e.target.value))}
              >
                <option value={7}>Every Day (7 days/week)</option>
                <option value={5}>Weekdays (5 days/week)</option>
                <option value={4}>4 days / week</option>
                <option value={3}>3 days / week</option>
                <option value={2}>2 days / week</option>
                <option value={1}>1 day / week</option>
              </select>
            </div>
          </div>

          {/* Color Selector */}
          <div className="form-group">
            <label className="form-label">Theme Color</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: c,
                    border: color === c ? '3px solid #0f172a' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* XP Reward Selection */}
          <div className="form-group">
            <label className="form-label">XP Reward per Completion</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[15, 25, 50].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setXpReward(val)}
                  className={`btn btn-sm ${xpReward === val ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                >
                  +{val} XP
                </button>
              ))}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : habitToEdit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
