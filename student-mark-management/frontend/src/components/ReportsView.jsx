import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import {
  Filter,
  Award,
  BookOpen,
  Trophy,
  CheckCircle,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { markService } from '../services/api';

const GRADE_COLORS = {
  A: '#10B981', // Green
  B: '#3B82F6', // Blue
  C: '#F59E0B', // Amber
  D: '#F97316', // Orange
  E: '#8B5CF6', // Purple
  F: '#EF4444', // Red
};

export default function ReportsView({ allMarks = [] }) {
  // Threshold state
  const [threshold, setThreshold] = useState(75);
  const [thresholdResults, setThresholdResults] = useState([]);
  const [loadingThreshold, setLoadingThreshold] = useState(false);

  // Subject report state
  const subjectsList = useMemo(() => {
    return Array.from(new Set(allMarks.map((m) => m.subject).filter(Boolean))).sort();
  }, [allMarks]);

  const [selectedSubject, setSelectedSubject] = useState('');
  const [subjectResults, setSubjectResults] = useState([]);
  const [loadingSubject, setLoadingSubject] = useState(false);

  // Top scorers state
  const [topLimit, setTopLimit] = useState(5);
  const [topScorers, setTopScorers] = useState([]);
  const [loadingTop, setLoadingTop] = useState(false);

  // Initial load
  useEffect(() => {
    fetchThresholdReport(75);
    fetchTopScorers(5);
  }, []);

  useEffect(() => {
    if (subjectsList.length > 0 && !selectedSubject) {
      const defaultSub = subjectsList[0];
      setSelectedSubject(defaultSub);
      fetchSubjectReport(defaultSub);
    }
  }, [subjectsList]);

  const fetchThresholdReport = async (min) => {
    try {
      setLoadingThreshold(true);
      const data = await markService.getReportsByThreshold(min);
      setThresholdResults(data);
    } catch (err) {
      console.error('Threshold report error:', err);
    } finally {
      setLoadingThreshold(false);
    }
  };

  const fetchSubjectReport = async (sub) => {
    if (!sub) return;
    try {
      setLoadingSubject(true);
      const data = await markService.getReportsBySubject(sub);
      setSubjectResults(data);
    } catch (err) {
      console.error('Subject report error:', err);
    } finally {
      setLoadingSubject(false);
    }
  };

  const fetchTopScorers = async (limit) => {
    try {
      setLoadingTop(true);
      const data = await markService.getTopScorers(limit);
      setTopScorers(data);
    } catch (err) {
      console.error('Top scorers error:', err);
    } finally {
      setLoadingTop(false);
    }
  };

  // Chart data: Subject Averages
  const subjectChartData = useMemo(() => {
    const subjectMap = {};
    allMarks.forEach((m) => {
      const sub = m.subject || 'Unknown';
      if (!subjectMap[sub]) {
        subjectMap[sub] = { total: 0, count: 0, highest: 0 };
      }
      subjectMap[sub].total += m.marks;
      subjectMap[sub].count += 1;
      if (m.marks > subjectMap[sub].highest) {
        subjectMap[sub].highest = m.marks;
      }
    });

    return Object.keys(subjectMap).map((sub) => ({
      subject: sub,
      average: Number((subjectMap[sub].total / subjectMap[sub].count).toFixed(1)),
      students: subjectMap[sub].count,
      highest: subjectMap[sub].highest,
    }));
  }, [allMarks]);

  // Chart data: Grade distribution
  const gradeChartData = useMemo(() => {
    const distribution = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
    allMarks.forEach((m) => {
      const marks = m.marks || 0;
      if (marks >= 90) distribution.A += 1;
      else if (marks >= 80) distribution.B += 1;
      else if (marks >= 70) distribution.C += 1;
      else if (marks >= 60) distribution.D += 1;
      else if (marks >= 50) distribution.E += 1;
      else distribution.F += 1;
    });

    return Object.keys(distribution).map((grade) => ({
      name: `Grade ${grade}`,
      gradeKey: grade,
      count: distribution[grade],
    })).filter((item) => item.count > 0);
  }, [allMarks]);

  return (
    <div>
      {/* Charts Section */}
      <div className="charts-grid">
        {/* Subject Performance Bar Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>Subject-Wise Average Performance</h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Class Benchmark</span>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            {subjectChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    formatter={(val, name) => [`${val}%`, 'Average Score']}
                  />
                  <Bar dataKey="average" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No subject data recorded</div>
            )}
          </div>
        </div>

        {/* Grade Distribution Donut/Pie Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>Academic Grade Distribution</h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>A through F</span>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            {gradeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gradeChartData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {gradeChartData.map((entry) => (
                      <Cell key={entry.name} fill={GRADE_COLORS[entry.gradeKey] || '#2563EB'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0' }}
                    formatter={(val, name) => [`${val} Students`, name]}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No student grades to display</div>
            )}
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Top Scorers Leaderboard */}
        <div className="card-box">
          <div className="section-header">
            <div className="section-title">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trophy size={18} color="#F59E0B" />
                <h3>Top Scorers Leaderboard</h3>
              </div>
              <p>Queried via /api/v1/marks/reports/top</p>
            </div>
            <select
              className="select-filter"
              value={topLimit}
              onChange={(e) => {
                const lim = Number(e.target.value);
                setTopLimit(lim);
                fetchTopScorers(lim);
              }}
            >
              <option value={3}>Top 3</option>
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
            </select>
          </div>

          {loadingTop ? (
            <div className="empty-state">
              <span className="spinner"></span>
              <p style={{ marginTop: 8 }}>Querying top scorers...</p>
            </div>
          ) : topScorers.length === 0 ? (
            <div className="empty-state">No student records available</div>
          ) : (
            <div className="leaderboard-list">
              {topScorers.map((student, index) => {
                const rankClass =
                  index === 0 ? 'rank-1' :
                  index === 1 ? 'rank-2' :
                  index === 2 ? 'rank-3' : 'rank-default';

                return (
                  <div key={student.studentId} className="leaderboard-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className={`rank-badge ${rankClass}`}>{index + 1}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                          {student.studentName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {student.subject} • #{student.studentId}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary)' }}>
                        {student.marks}/100
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--success)', fontWeight: 600 }}>
                        Grade {student.grade || 'A'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Threshold Report */}
        <div className="card-box">
          <div className="section-header">
            <div className="section-title">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={18} color="var(--primary)" />
                <h3>Threshold Filter</h3>
              </div>
              <p>Filter students scoring ≥ {threshold} marks</p>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                min="0"
                max="100"
                className="select-filter"
                style={{ width: '80px' }}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
              />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => fetchThresholdReport(threshold)}
                disabled={loadingThreshold}
              >
                Apply
              </button>
            </div>
          </div>

          {loadingThreshold ? (
            <div className="empty-state">
              <span className="spinner"></span>
              <p style={{ marginTop: 8 }}>Filtering records from MySQL...</p>
            </div>
          ) : thresholdResults.length === 0 ? (
            <div className="empty-state">No students found with marks ≥ {threshold}</div>
          ) : (
            <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {thresholdResults.map((s) => (
                    <tr key={s.studentId}>
                      <td style={{ fontWeight: 600 }}>{s.studentName}</td>
                      <td><span className="subject-tag">{s.subject}</span></td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{s.marks}</td>
                      <td>
                        <span className="badge badge-grade-a">
                          Grade {s.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Subject-Specific Report */}
        <div className="card-box">
          <div className="section-header">
            <div className="section-title">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={18} color="var(--primary)" />
                <h3>Subject Deep Dive</h3>
              </div>
              <p>Query marks for specific curriculum subject</p>
            </div>
            <select
              className="select-filter"
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                fetchSubjectReport(e.target.value);
              }}
            >
              {subjectsList.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {loadingSubject ? (
            <div className="empty-state">
              <span className="spinner"></span>
              <p style={{ marginTop: 8 }}>Loading subject records...</p>
            </div>
          ) : subjectResults.length === 0 ? (
            <div className="empty-state">No students found for subject: {selectedSubject}</div>
          ) : (
            <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Marks</th>
                    <th>Status</th>
                    <th>Exam Date</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectResults.map((s) => (
                    <tr key={s.studentId}>
                      <td style={{ fontWeight: 600 }}>{s.studentName}</td>
                      <td style={{ fontWeight: 700 }}>{s.marks} / 100</td>
                      <td>
                        <span className={`badge ${s.marks >= 35 ? 'badge-pass' : 'badge-fail'}`}>
                          {s.marks >= 35 ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.examDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
