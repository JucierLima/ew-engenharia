import React from 'react';
import './StatsCard.css';

const StatsCard = ({ title, value, icon, color = '#3b82f6', trend }) => {
  return (
    <div className="stats-card" style={{ borderLeft: `4px solid ${color}` }}>
      <div className="stats-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '14px', color: '#888', marginBottom: '8px', fontWeight: '500' }}>{title}</h3>
            <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, color: '#fff' }}>{value}</p>
            {trend && (
              <div style={{ marginTop: '8px', fontSize: '12px', color: trend > 0 ? '#10b981' : '#dc2626' }}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
              </div>
            )}
          </div>
          {icon && (
            <div style={{ 
              background: `${color}20`, 
              padding: '12px', 
              borderRadius: '12px',
              color: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {icon}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
