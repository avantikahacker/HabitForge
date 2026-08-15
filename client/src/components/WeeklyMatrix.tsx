import React from 'react';
import { useHabits } from '../context/HabitsContext';
import { Calendar, Check } from 'lucide-react';

export const WeeklyMatrix: React.FC = () => {
  const { stats, today } = useHabits();

  if (!stats || !stats.last7Days || stats.last7Days.length === 0) {
    return null;
  }

  return (
    <div className="card" style={{ marginBottom: '24px' }}>
      <div className="card-header" style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} color="var(--primary)" />
          <h3 className="card-title" style={{ fontSize: '1rem' }}>Last 7 Days Activity</h3>
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {stats.totalCompletions} total check-ins
        </span>
      </div>

      <div className="weekly-strip">
        {stats.last7Days.map((day) => {
          const isToday = day.date === today;
          return (
            <div
              key={day.date}
              className={`weekly-day-cell ${day.isCompleted ? 'completed' : ''} ${isToday ? 'active' : ''}`}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: isToday ? '700' : '500', color: isToday ? 'var(--primary)' : 'var(--text-secondary)' }}>
                {day.dayName}
              </div>
              <div style={{ margin: '6px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '22px' }}>
                {day.isCompleted ? (
                  <div style={{ background: 'var(--success)', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={14} strokeWidth={3} />
                  </div>
                ) : (
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-muted)' }} />
                )}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                {day.completedCount} done
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
