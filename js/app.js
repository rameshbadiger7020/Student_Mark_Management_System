/**
 * Student Mark Management System - Vanilla JavaScript Frontend
 * Uses standard fetch() API, Bootstrap 5 UI, and RESTful communication.
 */

// Determine backend API Base URL (Supports Spring Boot static hosting, Live Server 5500, or LAN)
const getApiBaseUrl = () => {
  if (typeof window !== 'undefined' && (window.location.port === '8080' || window.location.port === '')) {
    return '/api/v1/marks';
  }
  const host = window.location.hostname || 'localhost';
  return `http://${host}:8080/api/v1/marks`;
};

const API_BASE_URL = getApiBaseUrl();

// Application State
let currentStudents = [];
let filteredStudents = [];
let selectedStudentIds = new Set();
let currentPage = 1;
const pageSize = 10;
let studentToDeleteId = null;

// Bootstrap Modal & Toast Instances
let studentModalInstance = null;
let deleteModalInstance = null;
let toastInstance = null;

// DOM Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Bootstrap components
  const studentModalEl = document.getElementById('studentModal');
  if (studentModalEl) {
    studentModalInstance = new bootstrap.Modal(studentModalEl);
  }

  const deleteModalEl = document.getElementById('deleteConfirmModal');
  if (deleteModalEl) {
    deleteModalInstance = new bootstrap.Modal(deleteModalEl);
  }

  const toastEl = document.getElementById('liveToast');
  if (toastEl) {
    toastInstance = new bootstrap.Toast(toastEl, { delay: 4000 });
  }

  // Set default exam date to today
  const today = new Date().toISOString().slice(0, 10);
  const addExamDate = document.getElementById('formExamDate');
  if (addExamDate) addExamDate.value = today;

  // Setup Event Listeners
  setupEventListeners();

  // Load Initial Student Data
  loadAllStudents();
});

// Setup DOM Event Listeners
function setupEventListeners() {
  // Add Form Submit
  const addForm = document.getElementById('addStudentForm');
  if (addForm) {
    addForm.addEventListener('submit', handleAddStudentSubmit);
  }

  // Live Grade Preview on typing marks
  const formMarksInput = document.getElementById('formMarks');
  if (formMarksInput) {
    formMarksInput.addEventListener('input', handleMarksInputPreview);
  }

  // Modal Form Submit (Edit or Add)
  const modalForm = document.getElementById('modalStudentForm');
  if (modalForm) {
    modalForm.addEventListener('submit', handleModalStudentSubmit);
  }

  // Live Search in Table
  const searchInput = document.getElementById('tableSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (!query) {
        filteredStudents = [...currentStudents];
      } else {
        filteredStudents = currentStudents.filter(s =>
          (s.studentName && s.studentName.toLowerCase().includes(query)) ||
          (s.subject && s.subject.toLowerCase().includes(query)) ||
          String(s.studentId).includes(query)
        );
      }
      currentPage = 1;
      renderTable();
    });
  }

  // Report Trigger 1: Threshold Report (?minMarks=)
  const btnReportThreshold = document.getElementById('btnReportThreshold');
  if (btnReportThreshold) {
    btnReportThreshold.addEventListener('click', handleThresholdReport);
  }

  // Report Trigger 2: Subject Report (?subject=)
  const btnReportSubject = document.getElementById('btnReportSubject');
  if (btnReportSubject) {
    btnReportSubject.addEventListener('click', handleSubjectReport);
  }

  // Report Trigger 3: Top Scorers (?limit=)
  const btnReportTop = document.getElementById('btnReportTop');
  if (btnReportTop) {
    btnReportTop.addEventListener('click', handleTopScorersReport);
  }

  // Reset / Clear Filters
  const btnResetFilters = document.getElementById('btnResetFilters');
  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', () => {
      document.getElementById('tableSearchInput').value = '';
      document.getElementById('reportSubjectSelect').value = '';
      document.getElementById('reportMinMarks').value = 75;
      filteredStudents = [...currentStudents];
      currentPage = 1;
      renderTable();
      showToast('Filters cleared. Showing all students.', 'info');
    });
  }

  // Select All Checkbox
  const selectAll = document.getElementById('selectAllCheckbox');
  if (selectAll) {
    selectAll.addEventListener('change', (e) => {
      const isChecked = e.target.checked;
      const checkboxes = document.querySelectorAll('.row-checkbox');
      selectedStudentIds.clear();

      checkboxes.forEach(cb => {
        cb.checked = isChecked;
        if (isChecked) {
          selectedStudentIds.add(Number(cb.dataset.id));
        }
      });
      updateDeleteSelectedButton();
    });
  }

  // Bulk Delete Selected
  const btnDeleteSelected = document.getElementById('btnDeleteSelected');
  if (btnDeleteSelected) {
    btnDeleteSelected.addEventListener('click', handleBulkDelete);
  }

  // Confirm Delete in Modal
  const btnConfirmDelete = document.getElementById('btnConfirmDelete');
  if (btnConfirmDelete) {
    btnConfirmDelete.addEventListener('click', confirmDeleteAction);
  }
}

// -------------------------------------------------------------
// REST API Communication (fetch() API)
// -------------------------------------------------------------

// 1. GET /api/v1/marks - Fetch All Student Records
async function loadAllStudents() {
  showTableLoading();
  try {
    const response = await fetch(API_BASE_URL);
    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }
    const data = await response.json();
    currentStudents = Array.isArray(data) ? data : [];
    currentStudents.sort((a, b) => (a.studentId || 0) - (b.studentId || 0));
    filteredStudents = [...currentStudents];
    currentPage = 1;
    selectedStudentIds.clear();
    updateDeleteSelectedButton();
    updateKPIs();
    renderTable();
  } catch (error) {
    console.error('Error fetching students:', error);
    showToast(`Failed to load student marks: ${error.message}`, 'danger');
    renderTableEmpty('Failed to connect to backend server. Ensure Spring Boot is running on port 8080.');
  }
}

// 2. POST /api/v1/marks - Create Record from Left Form
async function handleAddStudentSubmit(e) {
  e.preventDefault();
  const nameInput = document.getElementById('formStudentName');
  const subjectInput = document.getElementById('formSubject');
  const marksInput = document.getElementById('formMarks');
  const examDateInput = document.getElementById('formExamDate');

  const payload = {
    studentName: nameInput.value.trim(),
    subject: subjectInput.value.trim(),
    marks: Number(marksInput.value),
    examDate: examDateInput.value
  };

  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `HTTP error ${response.status}`);
    }

    const created = await response.json();
    showToast(`Student ${created.studentName} (ID #${created.studentId}) saved successfully!`, 'success');
    e.target.reset();
    document.getElementById('formLivePreview').classList.add('d-none');
    document.getElementById('formExamDate').value = new Date().toISOString().slice(0, 10);
    loadAllStudents();
  } catch (error) {
    console.error('Save student error:', error);
    showToast(`Error creating student: ${error.message}`, 'danger');
  }
}

// 3. PUT or POST via Modal Form
async function handleModalStudentSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('modalStudentId').value;
  const isEdit = Boolean(id);

  const payload = {
    studentName: document.getElementById('modalStudentName').value.trim(),
    subject: document.getElementById('modalSubject').value.trim(),
    marks: Number(document.getElementById('modalMarks').value),
    examDate: document.getElementById('modalExamDate').value
  };

  const url = isEdit ? `${API_BASE_URL}/${id}` : API_BASE_URL;
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `HTTP error ${response.status}`);
    }

    const result = await response.json();
    showToast(
      isEdit
        ? `Record #${result.studentId} (${result.studentName}) updated!`
        : `Student ${result.studentName} added!`,
      'success'
    );

    if (studentModalInstance) {
      studentModalInstance.hide();
    }
    loadAllStudents();
  } catch (error) {
    console.error('Modal submit error:', error);
    showToast(`Error saving record: ${error.message}`, 'danger');
  }
}

// 4. Report Query: GET /api/v1/marks/reports/threshold?minMarks=X
async function handleThresholdReport() {
  const minMarks = document.getElementById('reportMinMarks').value || 75;
  // Use clean URLSearchParams as instructed on Page 9
  const params = new URLSearchParams({ minMarks: minMarks });
  const url = `${API_BASE_URL}/reports/threshold?${params.toString()}`;

  showTableLoading();
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    filteredStudents = Array.isArray(data) ? data : [];
    currentPage = 1;
    renderTable();
    showToast(`Threshold report: Found ${filteredStudents.length} students with marks ≥ ${minMarks}`, 'info');
  } catch (err) {
    console.error('Threshold report error:', err);
    showToast(`Threshold query failed: ${err.message}`, 'danger');
  }
}

// 5. Report Query: GET /api/v1/marks/reports/subject?subject=X
async function handleSubjectReport() {
  const subject = document.getElementById('reportSubjectSelect').value;
  if (!subject) {
    showToast('Please select a subject to filter.', 'warning');
    return;
  }
  // Use clean URLSearchParams as instructed on Page 9
  const params = new URLSearchParams({ subject: subject });
  const url = `${API_BASE_URL}/reports/subject?${params.toString()}`;

  showTableLoading();
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    filteredStudents = Array.isArray(data) ? data : [];
    currentPage = 1;
    renderTable();
    showToast(`Subject report: ${filteredStudents.length} records found for "${subject}"`, 'info');
  } catch (err) {
    console.error('Subject report error:', err);
    showToast(`Subject query failed: ${err.message}`, 'danger');
  }
}

// 6. Report Query: GET /api/v1/marks/reports/top?limit=X
async function handleTopScorersReport() {
  const limit = document.getElementById('reportTopLimit').value || 5;
  // Use clean URLSearchParams as instructed on Page 9
  const params = new URLSearchParams({ limit: limit });
  const url = `${API_BASE_URL}/reports/top?${params.toString()}`;

  showTableLoading();
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    filteredStudents = Array.isArray(data) ? data : [];
    currentPage = 1;
    renderTable();
    showToast(`Top Scorers: Displaying Top ${filteredStudents.length} ranked students`, 'warning');
  } catch (err) {
    console.error('Top scorers report error:', err);
    showToast(`Top scorers query failed: ${err.message}`, 'danger');
  }
}

// 7. DELETE /api/v1/marks/{id}
function openDeleteModal(studentId, studentName) {
  studentToDeleteId = studentId;
  const msgEl = document.getElementById('deleteModalMessage');
  if (msgEl) {
    msgEl.innerHTML = `Are you sure you want to delete record <strong>#${studentId} (${escapeHtml(studentName)})</strong> from MySQL?`;
  }
  if (deleteModalInstance) {
    deleteModalInstance.show();
  }
}

async function confirmDeleteAction() {
  if (!studentToDeleteId) return;

  try {
    const response = await fetch(`${API_BASE_URL}/${studentToDeleteId}`, {
      method: 'DELETE'
    });

    // Page 8 Checklist: Handle 204 or check response.ok safely without calling json() blindly
    if (!response.ok) {
      throw new Error(`Failed to delete record. HTTP status: ${response.status}`);
    }

    showToast(`Record #${studentToDeleteId} deleted successfully.`, 'success');
    if (deleteModalInstance) deleteModalInstance.hide();
    studentToDeleteId = null;
    loadAllStudents();
  } catch (error) {
    console.error('Delete error:', error);
    showToast(`Delete failed: ${error.message}`, 'danger');
  }
}

// Bulk Delete Selected
async function handleBulkDelete() {
  if (selectedStudentIds.size === 0) return;
  if (!confirm(`Are you sure you want to delete ${selectedStudentIds.size} selected student records from MySQL?`)) {
    return;
  }

  const ids = Array.from(selectedStudentIds);
  let successCount = 0;

  for (const id of ids) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
      if (response.ok) successCount++;
    } catch (e) {
      console.error(e);
    }
  }

  showToast(`Successfully deleted ${successCount} record(s).`, 'success');
  selectedStudentIds.clear();
  loadAllStudents();
}

// -------------------------------------------------------------
// UI Rendering & Helper Functions
// -------------------------------------------------------------

function renderTable() {
  const tbody = document.getElementById('studentTableBody');
  if (!tbody) return;

  if (filteredStudents.length === 0) {
    renderTableEmpty('No matching student mark records found.');
    updatePagination(0);
    return;
  }

  const total = filteredStudents.length;
  const totalPages = Math.ceil(total / pageSize);
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = filteredStudents.slice(startIndex, startIndex + pageSize);

  let html = '';
  pageItems.forEach(s => {
    const marks = s.marks || 0;
    const isPass = marks >= 35;
    const isDistinction = marks >= 75;
    const grade = s.grade || computeGrade(marks);
    const isChecked = selectedStudentIds.has(s.studentId);

    html += `
      <tr>
        <td>
          <input type="checkbox" class="form-check-input row-checkbox" data-id="${s.studentId}" ${isChecked ? 'checked' : ''} onchange="handleRowCheckboxChange(this, ${s.studentId})">
        </td>
        <td class="fw-bold text-secondary">#${s.studentId}</td>
        <td>
          <span class="fw-semibold text-dark">${escapeHtml(s.studentName)}</span>
        </td>
        <td>
          <span class="badge bg-light text-dark border">${escapeHtml(s.subject)}</span>
        </td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold">${marks}</span>
            <div class="progress flex-grow-1" style="height: 6px;">
              <div class="progress-bar ${marks >= 75 ? 'bg-primary' : (marks >= 35 ? 'bg-success' : 'bg-danger')}" style="width: ${marks}%;"></div>
            </div>
          </div>
        </td>
        <td>
          <span class="badge ${getGradeBadgeClass(grade)}">${grade}</span>
        </td>
        <td class="text-secondary small">${s.examDate || 'N/A'}</td>
        <td>
          ${isDistinction ? '<span class="badge badge-distinction me-1">Distinction</span>' : ''}
          <span class="badge ${isPass ? 'badge-pass' : 'badge-fail'}">
            ${isPass ? '<i class="bi bi-check-circle me-1"></i>Pass' : '<i class="bi bi-x-circle me-1"></i>Fail'}
          </span>
        </td>
        <td class="text-center">
          <button class="btn btn-outline-primary btn-action" title="Edit" onclick="openEditModal(${s.studentId})">
            <i class="bi bi-pencil-fill"></i>
          </button>
          <button class="btn btn-outline-danger btn-action" title="Delete" onclick="openDeleteModal(${s.studentId}, '${escapeHtml(s.studentName)}')">
            <i class="bi bi-trash-fill"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  updatePagination(total);
}

function renderTableEmpty(message) {
  const tbody = document.getElementById('studentTableBody');
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-5 text-muted">
          <i class="bi bi-inbox fs-2 d-block mb-2 text-secondary"></i>
          ${escapeHtml(message)}
        </td>
      </tr>
    `;
  }
  const infoEl = document.getElementById('tableRecordInfo');
  if (infoEl) infoEl.innerText = 'Showing 0 out of 0 entries';
  const pagination = document.getElementById('paginationControls');
  if (pagination) pagination.innerHTML = '';
}

function showTableLoading() {
  const tbody = document.getElementById('studentTableBody');
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-4 text-muted">
          <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
          Querying student database...
        </td>
      </tr>
    `;
  }
}

// Pagination Controls
function updatePagination(total) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startEntry = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(currentPage * pageSize, total);

  const infoEl = document.getElementById('tableRecordInfo');
  if (infoEl) {
    infoEl.innerText = `Showing ${startEntry} to ${endEntry} of ${total} entries`;
  }

  const pagination = document.getElementById('paginationControls');
  if (!pagination) return;

  let html = `
    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
      <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Previous</a>
    </li>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <li class="page-item ${currentPage === i ? 'active' : ''}">
        <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
      </li>
    `;
  }

  html += `
    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
      <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Next</a>
    </li>
  `;

  pagination.innerHTML = html;
}

function changePage(page) {
  currentPage = page;
  renderTable();
}

// KPI / Metrics Updates
function updateKPIs() {
  const total = currentStudents.length;
  const totalEl = document.getElementById('kpiTotalStudents');
  if (totalEl) totalEl.innerText = total;

  if (total === 0) {
    document.getElementById('kpiAverageMarks').innerText = '0.0%';
    document.getElementById('kpiHighestScore').innerText = '0/100';
    document.getElementById('kpiPassRate').innerText = '0.0%';
    return;
  }

  const marksSum = currentStudents.reduce((acc, s) => acc + (s.marks || 0), 0);
  const avg = (marksSum / total).toFixed(1);
  const highest = Math.max(...currentStudents.map(s => s.marks || 0));
  const passCount = currentStudents.filter(s => (s.marks || 0) >= 35).length;
  const passRate = ((passCount / total) * 100).toFixed(1);

  document.getElementById('kpiAverageMarks').innerText = `${avg}%`;
  document.getElementById('kpiHighestScore').innerText = `${highest}/100`;
  document.getElementById('kpiPassRate').innerText = `${passRate}%`;
}

// Row Checkbox Selection
function handleRowCheckboxChange(cb, id) {
  if (cb.checked) {
    selectedStudentIds.add(id);
  } else {
    selectedStudentIds.delete(id);
  }
  updateDeleteSelectedButton();
}

function updateDeleteSelectedButton() {
  const btn = document.getElementById('btnDeleteSelected');
  if (btn) {
    btn.disabled = selectedStudentIds.size === 0;
    btn.innerHTML = `<i class="bi bi-dash-circle-fill me-1"></i> Delete Selected (${selectedStudentIds.size})`;
  }
}

// Modal Handlers
function openCreateModal() {
  document.getElementById('studentModalLabel').innerText = 'Add New Student';
  document.getElementById('modalStudentId').value = '';
  document.getElementById('modalStudentName').value = '';
  document.getElementById('modalSubject').value = 'Java';
  document.getElementById('modalMarks').value = '';
  document.getElementById('modalExamDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('modalSubmitBtn').innerHTML = '<i class="bi bi-plus-circle me-1"></i> Add Student';
}

function openEditModal(id) {
  const student = currentStudents.find(s => s.studentId === id);
  if (!student) return;

  document.getElementById('studentModalLabel').innerText = `Edit Student Record #${student.studentId}`;
  document.getElementById('modalStudentId').value = student.studentId;
  document.getElementById('modalStudentName').value = student.studentName || '';
  document.getElementById('modalSubject').value = student.subject || 'Java';
  document.getElementById('modalMarks').value = student.marks !== undefined ? student.marks : '';
  document.getElementById('modalExamDate').value = student.examDate || new Date().toISOString().slice(0, 10);
  document.getElementById('modalSubmitBtn').innerHTML = '<i class="bi bi-save me-1"></i> Update Student';

  if (studentModalInstance) {
    studentModalInstance.show();
  }
}

// Live Grade Preview in Left Form
function handleMarksInputPreview(e) {
  const val = e.target.value;
  const previewBox = document.getElementById('formLivePreview');
  const badge = document.getElementById('formPreviewBadge');

  if (val === '' || isNaN(val)) {
    previewBox.classList.add('d-none');
    return;
  }

  const marks = Number(val);
  const grade = computeGrade(marks);
  const isPass = marks >= 35;

  previewBox.classList.remove('d-none');
  badge.className = `badge ${isPass ? 'bg-success' : 'bg-danger'}`;
  badge.innerText = `Grade ${grade} | ${isPass ? 'PASS' : 'FAIL'}`;
}

// Grade calculation helper
function computeGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  if (score >= 50) return 'E';
  return 'F';
}

function getGradeBadgeClass(grade) {
  switch (grade) {
    case 'A': return 'bg-success text-white';
    case 'B': return 'bg-primary text-white';
    case 'C': return 'bg-info text-dark';
    case 'D': return 'bg-warning text-dark';
    case 'E': return 'bg-secondary text-white';
    default: return 'bg-danger text-white';
  }
}

// Toast notification helper
function showToast(message, type = 'success') {
  const toastEl = document.getElementById('liveToast');
  const msgEl = document.getElementById('toastMessage');
  if (!toastEl || !msgEl) return;

  toastEl.className = `toast align-items-center text-white border-0 shadow bg-${type}`;
  msgEl.innerText = message;

  if (toastInstance) {
    toastInstance.show();
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
