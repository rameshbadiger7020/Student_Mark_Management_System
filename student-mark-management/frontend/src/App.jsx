import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import MetricCards from './components/MetricCards';
import StudentTable from './components/StudentTable';
import StudentFormModal from './components/StudentFormModal';
import StudentDetailsModal from './components/StudentDetailsModal';
import ReportsView from './components/ReportsView';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import { markService } from './services/api';
import { Sparkles, Database, Plus } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);

  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewStudent, setViewStudent] = useState(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch all marks from backend API connected to MySQL
  const loadMarks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await markService.getAllMarks();
      setMarks(data || []);
    } catch (err) {
      console.error('Error fetching marks from backend:', err);
      addToast(
        err.response?.data?.message || 'Failed to connect to backend API. Please check server.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMarks();
  }, [loadMarks]);

  // Handle Add Student
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setCurrentStudent(null);
    setIsFormOpen(true);
  };

  // Handle Edit Student
  const handleEditStudent = (student) => {
    setIsEditMode(true);
    setCurrentStudent(student);
    setIsFormOpen(true);
  };

  // Handle View Student
  const handleViewStudent = (student) => {
    setViewStudent(student);
    setIsViewOpen(true);
  };

  // Handle Delete Student trigger
  const handleDeleteTrigger = (student) => {
    setStudentToDelete(student);
    setIsDeleteOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      setDeleting(true);
      await markService.deleteMark(studentToDelete.studentId);
      addToast(`Record for ${studentToDelete.studentName} deleted successfully.`, 'success');
      setIsDeleteOpen(false);
      setStudentToDelete(null);
      await loadMarks();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || 'Failed to delete student record.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Form Submit (Create or Update)
  const handleFormSubmit = async (formData) => {
    if (isEditMode && currentStudent) {
      const updated = await markService.updateMark(currentStudent.studentId, formData);
      addToast(`Student record for ${updated.studentName} updated successfully.`, 'success');
    } else {
      const created = await markService.createMark(formData);
      addToast(`Student record for ${created.studentName} created successfully.`, 'success');
    }
    await loadMarks();
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'add') {
            handleOpenAddModal();
          } else {
            setActiveTab(tab);
          }
        }}
        totalCount={marks.length}
      />

      <div className="main-wrapper">
        {/* Top Navbar */}
        <TopNavbar
          activeTab={activeTab}
          onOpenAddModal={handleOpenAddModal}
          onRefresh={loadMarks}
          loading={loading}
        />

        {/* Content Body */}
        <main className="content-area">
          {/* Dashboard View */}
          {activeTab === 'dashboard' && (
            <>
              <MetricCards marks={marks} />
              <ReportsView allMarks={marks} />
              <StudentTable
                marks={marks}
                onViewStudent={handleViewStudent}
                onEditStudent={handleEditStudent}
                onDeleteStudent={handleDeleteTrigger}
                onOpenAddModal={handleOpenAddModal}
              />
            </>
          )}

          {/* Student Marks View */}
          {activeTab === 'students' && (
            <>
              <MetricCards marks={marks} />
              <StudentTable
                marks={marks}
                onViewStudent={handleViewStudent}
                onEditStudent={handleEditStudent}
                onDeleteStudent={handleDeleteTrigger}
                onOpenAddModal={handleOpenAddModal}
              />
            </>
          )}

          {/* Reports & Analytics View */}
          {activeTab === 'reports' && (
            <>
              <MetricCards marks={marks} />
              <ReportsView allMarks={marks} />
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Form Modal */}
      <StudentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={currentStudent}
        isEdit={isEditMode}
      />

      {/* Details View Modal */}
      <StudentDetailsModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        student={viewStudent}
        onEdit={(student) => {
          setIsViewOpen(false);
          handleEditStudent(student);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete the record for "${studentToDelete?.studentName}" (ID #${studentToDelete?.studentId}) from MySQL? This action cannot be undone.`}
        confirmText="Confirm Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        loading={deleting}
      />

      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
