import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  UserPlus
} from 'lucide-react';

export default function StudentTable({
  marks = [],
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
  onOpenAddModal
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [sortField, setSortField] = useState('studentId');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Get distinct subjects for filter
  const subjects = useMemo(() => {
    const list = Array.from(new Set(marks.map((m) => m.subject).filter(Boolean)));
    return list.sort();
  }, [marks]);

  // Filter and sort marks
  const filteredMarks = useMemo(() => {
    return marks
      .filter((m) => {
        const matchesSearch =
          (m.studentName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          String(m.studentId || '').includes(searchQuery);

        const matchesSubject =
          selectedSubject === 'ALL' ||
          (m.subject || '').toLowerCase() === selectedSubject.toLowerCase();

        return matchesSearch && matchesSubject;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [marks, searchQuery, selectedSubject, sortField, sortOrder]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredMarks.length / itemsPerPage));
  const paginatedMarks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredMarks.slice(start, start + itemsPerPage);
  }, [filteredMarks, currentPage, itemsPerPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={14} color="#9CA3AF" />;
    return sortOrder === 'asc' ? (
      <ArrowUp size={14} color="var(--primary)" />
    ) : (
      <ArrowDown size={14} color="var(--primary)" />
    );
  };

  const getGradeBadgeClass = (grade) => {
    switch (grade) {
      case 'A': return 'badge-grade-a';
      case 'B': return 'badge-grade-b';
      case 'C': return 'badge-grade-c';
      case 'D': return 'badge-grade-d';
      case 'E': return 'badge-grade-e';
      case 'F': return 'badge-grade-f';
      default: return 'badge-grade-f';
    }
  };

  // CSV Export logic
  const handleExportCSV = () => {
    if (filteredMarks.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['StudentID', 'StudentName', 'Subject', 'Marks', 'Grade', 'Status', 'ExamDate'];
    const rows = filteredMarks.map((m) => [
      m.studentId,
      `"${(m.studentName || '').replace(/"/g, '""')}"`,
      `"${(m.subject || '').replace(/"/g, '""')}"`,
      m.marks,
      m.grade || 'N/A',
      m.status || (m.marks >= 35 ? 'Pass' : 'Fail'),
      m.examDate
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `student_marks_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="card-box">
      <div className="section-header">
        <div className="section-title">
          <h3>Student Records</h3>
          <p>Displaying {filteredMarks.length} records retrieved from MySQL</p>
        </div>

        <div className="actions-row">
          <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={onOpenAddModal}>
            <UserPlus size={15} />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by student name, subject, or ID..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} color="var(--text-secondary)" />
          <select
            className="select-filter"
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Subjects ({subjects.length})</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Show:</span>
          <select
            className="select-filter"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={5}>5 rows</option>
            <option value={10}>10 rows</option>
            <option value={20}>20 rows</option>
            <option value={50}>50 rows</option>
          </select>
        </div>
      </div>

      {/* Table Content */}
      <div className="table-responsive">
        <table className="modern-table">
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('studentId')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>ID</span>
                  {getSortIcon('studentId')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('studentName')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Student Name</span>
                  {getSortIcon('studentName')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('subject')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Subject</span>
                  {getSortIcon('subject')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('marks')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Marks</span>
                  {getSortIcon('marks')}
                </div>
              </th>
              <th>Grade</th>
              <th>Status</th>
              <th className="sortable" onClick={() => handleSort('examDate')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Exam Date</span>
                  {getSortIcon('examDate')}
                </div>
              </th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedMarks.length === 0 ? (
              <tr>
                <td colSpan="8">
                  <div className="empty-state">
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                      No student records found
                    </p>
                    <p style={{ fontSize: '0.82rem' }}>
                      Try adjusting your search criteria or add a new record.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedMarks.map((student) => {
                const grade = student.grade || (
                  student.marks >= 90 ? 'A' :
                  student.marks >= 80 ? 'B' :
                  student.marks >= 70 ? 'C' :
                  student.marks >= 60 ? 'D' :
                  student.marks >= 50 ? 'E' : 'F'
                );
                const isPass = student.marks >= 35;

                return (
                  <tr key={student.studentId}>
                    <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                      #{student.studentId}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {student.studentName}
                      </div>
                    </td>
                    <td>
                      <span className="subject-tag">{student.subject}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{student.marks}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/ 100</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getGradeBadgeClass(grade)}`}>
                        Grade {grade}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${isPass ? 'badge-pass' : 'badge-fail'}`}>
                        {isPass ? '● Pass' : '✕ Fail'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {student.examDate}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-icon"
                          onClick={() => onViewStudent(student)}
                          title="View Details"
                        >
                          <Eye size={15} color="var(--primary)" />
                        </button>
                        <button
                          className="btn btn-secondary btn-icon"
                          onClick={() => onEditStudent(student)}
                          title="Edit Record"
                        >
                          <Edit2 size={15} color="var(--warning)" />
                        </button>
                        <button
                          className="btn btn-secondary btn-icon"
                          onClick={() => onDeleteStudent(student)}
                          title="Delete Record"
                        >
                          <Trash2 size={15} color="var(--danger)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {filteredMarks.length > 0 && (
        <div className="pagination-container">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredMarks.length)} of{' '}
            {filteredMarks.length} entries
          </div>

          <div className="pagination-controls">
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .map((p, idx, arr) => {
                const prev = arr[idx - 1];
                return (
                  <React.Fragment key={p}>
                    {prev && p - prev > 1 && <span style={{ padding: '0 4px' }}>...</span>}
                    <button
                      className={`page-btn ${currentPage === p ? 'active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
