import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

const COMMON_SUBJECTS = [
  'Java',
  'Python',
  'Mathematics',
  'Data Structures',
  'Database Systems',
  'Web Development',
  'Cloud Computing',
  'Operating Systems',
  'Software Engineering'
];

export default function StudentFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isEdit = false
}) {
  const [formData, setFormData] = useState({
    studentName: '',
    subject: 'Java',
    marks: '',
    examDate: new Date().toISOString().slice(0, 10),
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        studentName: initialData.studentName || '',
        subject: initialData.subject || 'Java',
        marks: initialData.marks !== undefined ? initialData.marks : '',
        examDate: initialData.examDate || new Date().toISOString().slice(0, 10),
      });
    } else {
      setFormData({
        studentName: '',
        subject: 'Java',
        marks: '',
        examDate: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!formData.studentName.trim()) {
      errs.studentName = 'Student name is required';
    } else if (formData.studentName.trim().length < 2) {
      errs.studentName = 'Student name must be at least 2 characters';
    }

    if (!formData.subject.trim()) {
      errs.subject = 'Subject is required';
    }

    if (formData.marks === '' || formData.marks === null) {
      errs.marks = 'Marks are required';
    } else {
      const num = Number(formData.marks);
      if (isNaN(num) || num < 0 || num > 100) {
        errs.marks = 'Marks must be a number between 0 and 100';
      }
    }

    if (!formData.examDate) {
      errs.examDate = 'Exam date is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await onSubmit({
        studentName: formData.studentName.trim(),
        subject: formData.subject.trim(),
        marks: Number(formData.marks),
        examDate: formData.examDate,
      });
      onClose();
    } catch (err) {
      console.error(err);
      setErrors({ form: err.response?.data?.message || 'Failed to save student record.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Preview grade
  const marksNum = Number(formData.marks);
  const previewGrade = !isNaN(marksNum) && formData.marks !== '' ? (
    marksNum >= 90 ? 'A' :
    marksNum >= 80 ? 'B' :
    marksNum >= 70 ? 'C' :
    marksNum >= 60 ? 'D' :
    marksNum >= 50 ? 'E' : 'F'
  ) : null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{isEdit ? 'Edit Student Mark Record' : 'Add New Student Record'}</h3>
          <button className="modal-close-btn" onClick={onClose} disabled={isSubmitting}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.form && (
              <div style={{
                padding: '12px',
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '16px',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                <span>{errors.form}</span>
              </div>
            )}

            <div className="form-group">
              <label>Student Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Alexander Hamilton"
                value={formData.studentName}
                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                disabled={isSubmitting}
              />
              {errors.studentName && <div className="form-error">{errors.studentName}</div>}
            </div>

            <div className="form-group">
              <label>Academic Subject *</label>
              <select
                className="form-control"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                disabled={isSubmitting}
                style={{ marginBottom: '8px' }}
              >
                {COMMON_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
                <option value="CUSTOM">+ Enter Custom Subject</option>
              </select>
              {formData.subject === 'CUSTOM' && (
                <input
                  type="text"
                  className="form-control"
                  placeholder="Type subject name..."
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  disabled={isSubmitting}
                />
              )}
              {errors.subject && <div className="form-error">{errors.subject}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Marks Scored (0 - 100) *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-control"
                  placeholder="e.g. 85"
                  value={formData.marks}
                  onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
                  disabled={isSubmitting}
                />
                {errors.marks && <div className="form-error">{errors.marks}</div>}
              </div>

              <div className="form-group">
                <label>Exam Date *</label>
                <input
                  type="date"
                  className="form-control"
                  value={formData.examDate}
                  onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                  disabled={isSubmitting}
                />
                {errors.examDate && <div className="form-error">{errors.examDate}</div>}
              </div>
            </div>

            {/* Live Performance Preview */}
            {previewGrade && (
              <div style={{
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '10px'
              }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Computed Grade & Status:
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.82rem',
                    background: marksNum >= 35 ? '#DCFCE7' : '#FEE2E2',
                    color: marksNum >= 35 ? '#15803D' : '#991B1B'
                  }}>
                    Grade {previewGrade}
                  </span>
                  <span style={{
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.82rem',
                    background: marksNum >= 35 ? '#ECFDF5' : '#FEF2F2',
                    color: marksNum >= 35 ? '#047857' : '#B91C1C'
                  }}>
                    {marksNum >= 35 ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              </div>
            )}
          </div>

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
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  <span>Saving to MySQL...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>{isEdit ? 'Update Record' : 'Save Record'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
