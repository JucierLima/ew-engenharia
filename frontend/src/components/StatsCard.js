import React from 'react';
import './StatsCard.css';

const StatsCard = ({ title, value }) => {
  return (
    <div className="stats-card">
      <div className="stats-content">
        <h3>{title}</h3>
        <p>{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;
