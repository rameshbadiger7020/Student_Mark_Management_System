import React from 'react';
import { X, Award, Calendar, BookOpen, User, CheckCircle2, XCircle, Edit } from 'lucide-react';

export default function StudentDetailsModal({ isOpen, onClose, student, onEdit }) {
  if (!isOpen || !student) return null;

  const marks = student.marks || 0;
  const isPass = marks >= 35;
  const grade = student.grade || (
    marks >= 90 ? 'A' :
    marks >= 80 ? 'B' :
    marks >= 70 ? 'C' :
    marks >= 60 ? 'D' :
    marks >= 50 ? 'E' : 'F'
  );

  const getEvaluationMessage = () => {
    if (marks >= 90) return 'Outstanding academic mastery and exemplary problem-solving skills.';
    if (marks >= 80) return 'Excellent performance demonstrating a solid grasp of core concepts.';
    if (marks >= 70) return 'Good comprehension with consistent demonstration of subject knowledge.';
    if (marks >= 60) return 'Satisfactory effort. Has fundamental understanding with room for deeper mastery.';
    if (marks >= 50) return 'Average score. Requires additional study and practice for key topics.';
    if (marks >= 35) return 'Passed minimum threshold. Remedial assistance advised to strengthen fundamentals.';
    return 'Failed minimum pass criterion (35 marks). Requires targeted academic intervention.';
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} color="var(--primary)" />
            <h3>Student Performance Profile</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{
            textAlign: 'center',
            padding: '24px 0',
            borderBottom: '1px solid var(--border-light)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--navy-dark), var(--primary))',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 auto 12px'
            }}>
              {(student.studentName || 'S').charAt(0).toUpperCase()}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{student.studentName}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Student ID #{student.studentId}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
            margin: '20px 0'
          }}>
            <div style={{
              background: '#F8FAFC',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                <BookOpen size={14} />
                <span>Subject</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '4px' }}>
                {student.subject}
              </div>
            </div>

            <div style={{
              background: '#F8FAFC',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                <Calendar size={14} />
                <span>Exam Date</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '4px' }}>
                {student.examDate}
              </div>
            </div>

            <div style={{
              background: '#F8FAFC',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                Score / Max
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)', marginTop: '2px' }}>
                {marks} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-muted)' }}>/ 100</span>
              </div>
            </div>

            <div style={{
              background: isPass ? '#ECFDF5' : '#FEF2F2',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${isPass ? '#A7F3D0' : '#FECACA'}`
            }}>
              <div style={{ color: isPass ? '#065F46' : '#991B1B', fontSize: '0.78rem', fontWeight: 600 }}>
                Grade & Status
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '4px',
                fontWeight: 800,
                fontSize: '1.1rem',
                color: isPass ? '#047857' : '#DC2626'
              }}>
                <span>Grade {grade}</span>
                <span style={{ fontSize: '0.85rem' }}>({isPass ? 'PASS' : 'FAIL'})</span>
              </div>
            </div>
          </div>

          <div style={{
            background: '#F1F5F9',
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.82rem',
            color: 'var(--text-primary)',
            lineHeight: 1.4
          }}>
            <strong>Faculty Assessment:</strong> {getEvaluationMessage()}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              if (onEdit) onEdit(student);
            }}
          >
            <Edit size={15} />
            <span>Edit Record</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
