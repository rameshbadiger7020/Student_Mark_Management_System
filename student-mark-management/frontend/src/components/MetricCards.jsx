import React from 'react';
import { Users, Award, TrendingUp, CheckCircle, Percent } from 'lucide-react';

export default function MetricCards({ marks = [] }) {
  const totalStudents = marks.length;

  const averageMarks = totalStudents > 0
    ? (marks.reduce((acc, curr) => acc + (curr.marks || 0), 0) / totalStudents).toFixed(1)
    : '0.0';

  const highestScore = totalStudents > 0
    ? Math.max(...marks.map((m) => m.marks || 0))
    : 0;

  const passedCount = marks.filter((m) => (m.marks || 0) >= 35).length;
  const passRate = totalStudents > 0
    ? ((passedCount / totalStudents) * 100).toFixed(1)
    : '0.0';

  const distinctionCount = marks.filter((m) => (m.marks || 0) >= 75).length;

  return (
    <div className="metrics-grid">
      <div className="metric-card">
        <div className="metric-info">
          <h4>Total Records</h4>
          <div className="metric-value">{totalStudents}</div>
          <div className="metric-subtitle">Students registered in MySQL</div>
        </div>
        <div className="metric-icon-box metric-icon-blue">
          <Users size={24} />
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-info">
          <h4>Class Average</h4>
          <div className="metric-value">{averageMarks}%</div>
          <div className="metric-subtitle">Across all registered subjects</div>
        </div>
        <div className="metric-icon-box metric-icon-purple">
          <TrendingUp size={24} />
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-info">
          <h4>Highest Score</h4>
          <div className="metric-value">{highestScore}/100</div>
          <div className="metric-subtitle">Top individual performance</div>
        </div>
        <div className="metric-icon-box metric-icon-amber">
          <Award size={24} />
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-info">
          <h4>Pass Rate</h4>
          <div className="metric-value">{passRate}%</div>
          <div className="metric-subtitle">{passedCount} of {totalStudents} passing (≥35)</div>
        </div>
        <div className="metric-icon-box metric-icon-green">
          <CheckCircle size={24} />
        </div>
      </div>

      <div className="metric-card">
        <div className="metric-info">
          <h4>Distinction (≥75)</h4>
          <div className="metric-value">{distinctionCount}</div>
          <div className="metric-subtitle">High honors achieved</div>
        </div>
        <div className="metric-icon-box metric-icon-blue">
          <Percent size={24} />
        </div>
      </div>
    </div>
  );
}
