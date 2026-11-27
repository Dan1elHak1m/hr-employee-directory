(() => {
  'use strict';

  /* ------------------------------------------------------------------
     HR Employee Directory
     CRUD demo: Create, Read (search, filter, sort, paginate), Update, Delete.
     Data is saved in the browser (localStorage). No server needed.
  ------------------------------------------------------------------ */

  const STORAGE_KEY = 'hr-employee-directory-v1';
  const PAGE_SIZE = 8;
  const DEPARTMENTS = ['Human Resources', 'Information Technology', 'Finance', 'Operations', 'Marketing', 'Sales'];
  const STATUSES = ['Active', 'On Leave', 'Probation'];

  // Fictional sample data
  const SEED = [
    { id: 'EMP-001', name: 'Aisyah Rahman', email: 'aisyah.rahman@example.com', phone: '012-345 0101', department: 'Human Resources', position: 'HR Manager', status: 'Active', joined: '2019-02-11' },
    { id: 'EMP-002', name: 'Wei Jian Tan', email: 'weijian.tan@example.com', phone: '012-345 0102', department: 'Information Technology', position: 'Systems Administrator', status: 'Active', joined: '2020-06-01' },
    { id: 'EMP-003', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '012-345 0103', department: 'Finance', position: 'Senior Accountant', status: 'Active', joined: '2018-09-17' },
    { id: 'EMP-004', name: 'Haziq Danish', email: 'haziq.danish@example.com', phone: '012-345 0104', department: 'Information Technology', position: 'Front-End Developer', status: 'Probation', joined: '2026-09-01' },
    { id: 'EMP-005', name: 'Farah Nabilah', email: 'farah.nabilah@example.com', phone: '012-345 0105', department: 'Human Resources', position: 'Recruitment Executive', status: 'Active', joined: '2022-01-24' },
    { id: 'EMP-006', name: 'Arjun Menon', email: 'arjun.menon@example.com', phone: '012-345 0106', department: 'Operations', position: 'Operations Lead', status: 'On Leave', joined: '2017-05-08' },
    { id: 'EMP-007', name: 'Chloe Wong', email: 'chloe.wong@example.com', phone: '012-345 0107', department: 'Marketing', position: 'Content Strategist', status: 'Active', joined: '2021-11-15' },
    { id: 'EMP-008', name: 'Imran Hakeem', email: 'imran.hakeem@example.com', phone: '012-345 0108', department: 'Sales', position: 'Account Executive', status: 'Active', joined: '2023-03-06' },
    { id: 'EMP-009', name: 'Sarah Lee', email: 'sarah.lee@example.com', phone: '012-345 0109', department: 'Finance', position: 'Payroll Officer', status: 'Active', joined: '2020-08-24' },
    { id: 'EMP-010', name: 'Khairul Anwar', email: 'khairul.anwar@example.com', phone: '012-345 0110', department: 'Information Technology', position: 'IT Support Analyst', status: 'Active', joined: '2024-02-19' },
    { id: 'EMP-011', name: 'Jasmine Ong', email: 'jasmine.ong@example.com', phone: '012-345 0111', department: 'Marketing', position: 'Digital Marketing Executive', status: 'On Leave', joined: '2022-07-04' },
    { id: 'EMP-012', name: 'Rahul Kumar', email: 'rahul.kumar@example.com', phone: '012-345 0112', department: 'Operations', position: 'Logistics Coordinator', status: 'Probation', joined: '2026-10-12' }
  ];

  /* ---------- State ---------- */
  const state = {
    employees: loadEmployees(),
    search: '',
    dept: '',
    status: '',
    sortKey: 'name',
    sortDir: 'asc',
    page: 1,
    editingId: null,
    pendingConfirm: null
  };

  /* ---------- Element shortcuts ---------- */
  const $ = (id) => document.getElementById(id);
  const el = {
    rows: $('rows'), empty: $('empty'), table: $('table'),
    search: $('search'), filterDept: $('filterDept'), filterStatus: $('filterStatus'),
    addBtn: $('addBtn'), exportBtn: $('exportBtn'), resetBtn: $('resetBtn'),
    prevBtn: $('prevBtn'), nextBtn: $('nextBtn'), pagerInfo: $('pagerInfo'),
    statTotal: $('statTotal'), statActive: $('statActive'), statLeave: $('statLeave'), statDepts: $('statDepts'),
    formDialog: $('formDialog'), form: $('empForm'), formTitle: $('formTitle'),
    closeForm: $('closeForm'), cancelForm: $('cancelForm'),
    fName: $('fName'), fEmail: $('fEmail'), fPhone: $('fPhone'), fDept: $('fDept'),
    fPosition: $('fPosition'), fStatus: $('fStatus'), fJoined: $('fJoined'),
    confirmDialog: $('confirmDialog'), confirmTitle: $('confirmTitle'), confirmText: $('confirmText'),
    confirmOk: $('confirmOk'), confirmCancel: $('confirmCancel'),
    toast: $('toast')
  };

  /* ---------- Storage ---------- */
  function loadEmployees() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) { /* storage blocked or corrupted: fall back to sample data */ }
    return SEED.map((e) => ({ ...e }));
  }

  function saveEmployees() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.employees));
    } catch (e) { /* storage not available: data stays in memory for this visit */ }
  }

  /* ---------- Helpers ---------- */
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function initials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function todayISO() {
    const t = new Date();
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }

  function nextId() {
    const max = state.employees.reduce((m, e) => {
      const n = parseInt(String(e.id).replace(/\D/g, ''), 10);
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    return 'EMP-' + String(max + 1).padStart(3, '0');
  }

  function statusClass(status) {
    if (status === 'Active') return 'badge-active';
    if (status === 'On Leave') return 'badge-leave';
    return 'badge-probation';
  }

  let toastTimer;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  /* ---------- Filtering, sorting, paging ---------- */
  function visibleEmployees() {
    const q = state.search.trim().toLowerCase();
    const list = state.employees.filter((e) => {
      if (state.dept && e.department !== state.dept) return false;
      if (state.status && e.status !== state.status) return false;
      if (!q) return true;
      return [e.name, e.email, e.id, e.position, e.department].some((v) => String(v).toLowerCase().includes(q));
    });

    const key = state.sortKey;
    const dir = state.sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true, sensitivity: 'base' }) * dir);
    return list;
  }

  /* ---------- Rendering ---------- */
  function renderStats() {
    const all = state.employees;
    el.statTotal.textContent = all.length;
    el.statActive.textContent = all.filter((e) => e.status === 'Active').length;
    el.statLeave.textContent = all.filter((e) => e.status === 'On Leave').length;
    el.statDepts.textContent = new Set(all.map((e) => e.department)).size;
  }

  function renderRows() {
    const list = visibleEmployees();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = list.slice(start, start + PAGE_SIZE);

    el.rows.innerHTML = pageItems.map((e) => `
      <tr data-id="${esc(e.id)}">
        <td class="cell-person" data-label="Employee">
          <div class="person">
            <span class="avatar" aria-hidden="true">${esc(initials(e.name))}</span>
            <div>
              <div class="person-name">${esc(e.name)}</div>
              <div class="person-email">${esc(e.email)}</div>
            </div>
          </div>
        </td>
        <td class="mono" data-label="ID">${esc(e.id)}</td>
        <td data-label="Department">${esc(e.department)}</td>
        <td data-label="Position">${esc(e.position)}</td>
        <td data-label="Status"><span class="badge ${statusClass(e.status)}">${esc(e.status)}</span></td>
        <td class="mono" data-label="Joined">${esc(formatDate(e.joined))}</td>
        <td class="col-actions" data-label="Actions">
          <button class="link-btn" type="button" data-action="edit" aria-label="Edit ${esc(e.name)}">Edit</button>
          <button class="link-btn danger" type="button" data-action="delete" aria-label="Delete ${esc(e.name)}">Delete</button>
        </td>
      </tr>`).join('');

    const hasRows = list.length > 0;
    el.empty.hidden = hasRows;
    el.table.hidden = !hasRows;

    const from = hasRows ? start + 1 : 0;
    const to = Math.min(start + PAGE_SIZE, list.length);
    el.pagerInfo.textContent = hasRows
      ? `Showing ${from}–${to} of ${list.length} employee${list.length === 1 ? '' : 's'}`
      : 'No results';
    el.prevBtn.disabled = state.page <= 1;
    el.nextBtn.disabled = state.page >= totalPages;

    document.querySelectorAll('thead th').forEach((th) => {
      const btn = th.querySelector('[data-sort]');
      if (!btn) return;
      th.setAttribute('aria-sort', btn.dataset.sort === state.sortKey ? (state.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }

  function render() {
    renderStats();
    renderRows();
  }

  function fillSelect(select, values, firstLabel) {
    const head = firstLabel ? `<option value="">${esc(firstLabel)}</option>` : '';
    select.innerHTML = head + values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  }

  /* ---------- Form (create + update) ---------- */
  const FIELDS = ['fName', 'fEmail', 'fPhone', 'fDept', 'fPosition', 'fStatus', 'fJoined'];

  function clearErrors() {
    FIELDS.forEach((f) => {
      el[f].removeAttribute('aria-invalid');
      $('err-' + f).textContent = '';
    });
  }

  function setError(field, message) {
    el[field].setAttribute('aria-invalid', 'true');
    $('err-' + field).textContent = message;
  }

  function openForm(id) {
    clearErrors();
    state.editingId = id || null;
    el.fJoined.max = todayISO();

    if (id) {
      const e = state.employees.find((x) => x.id === id);
      if (!e) return;
      el.formTitle.textContent = 'Edit employee ' + e.id;
      el.fName.value = e.name;
      el.fEmail.value = e.email;
      el.fPhone.value = e.phone || '';
      el.fDept.value = e.department;
      el.fPosition.value = e.position;
      el.fStatus.value = e.status;
      el.fJoined.value = e.joined;
    } else {
      el.formTitle.textContent = 'Add employee';
      el.form.reset();
      el.fDept.value = DEPARTMENTS[0];
      el.fStatus.value = STATUSES[0];
      el.fJoined.value = todayISO();
    }
    el.formDialog.showModal();
    el.fName.focus();
  }

  function closeForm() {
    el.formDialog.close();
  }

  function validate() {
    clearErrors();
    let firstBad = null;
    const fail = (field, msg) => { setError(field, msg); if (!firstBad) firstBad = field; };

    const name = el.fName.value.trim();
    const email = el.fEmail.value.trim();
    const phone = el.fPhone.value.trim();
    const position = el.fPosition.value.trim();
    const joined = el.fJoined.value;

    if (name.length < 2) fail('fName', 'Enter the full name (at least 2 characters).');

    if (!email) fail('fEmail', 'Email is required.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('fEmail', 'Enter a valid email address.');
    else if (state.employees.some((e) => e.id !== state.editingId && e.email.toLowerCase() === email.toLowerCase())) {
      fail('fEmail', 'This email is already used by another employee.');
    }

    if (phone && !/^\+?[\d\s-]{7,16}$/.test(phone)) fail('fPhone', 'Use digits, spaces or dashes (7 to 16 characters).');
    if (!el.fDept.value) fail('fDept', 'Choose a department.');
    if (position.length < 2) fail('fPosition', 'Enter the job position.');
    if (!el.fStatus.value) fail('fStatus', 'Choose a status.');

    if (!joined) fail('fJoined', 'Select the date joined.');
    else if (joined > todayISO()) fail('fJoined', 'Date joined cannot be in the future.');

    if (firstBad) { el[firstBad].focus(); return null; }
    return { name, email, phone, department: el.fDept.value, position, status: el.fStatus.value, joined };
  }

  function submitForm(event) {
    event.preventDefault();
    const data = validate();
    if (!data) return;

    if (state.editingId) {
      const i = state.employees.findIndex((e) => e.id === state.editingId);
      if (i > -1) state.employees[i] = { ...state.employees[i], ...data };
      toast('Employee updated');
    } else {
      state.employees.push({ id: nextId(), ...data });
      state.sortKey = 'id';
      state.sortDir = 'desc';
      state.page = 1;
      toast('Employee added');
    }
    saveEmployees();
    closeForm();
    render();
  }

  /* ---------- Confirm dialog (delete + reset) ---------- */
  function askConfirm(title, text, okLabel, onOk) {
    el.confirmTitle.textContent = title;
    el.confirmText.textContent = text;
    el.confirmOk.textContent = okLabel;
    state.pendingConfirm = onOk;
    el.confirmDialog.showModal();
    el.confirmCancel.focus();
  }

  function deleteEmployee(id) {
    const e = state.employees.find((x) => x.id === id);
    if (!e) return;
    askConfirm('Delete employee?', `${e.name} (${e.id}) will be removed from the directory.`, 'Delete', () => {
      state.employees = state.employees.filter((x) => x.id !== id);
      saveEmployees();
      render();
      toast('Employee deleted');
    });
  }

  function resetDemo() {
    askConfirm('Reset demo data?', 'All changes will be removed and the original 12 sample employees will be restored.', 'Reset', () => {
      state.employees = SEED.map((e) => ({ ...e }));
      state.search = ''; state.dept = ''; state.status = '';
      state.sortKey = 'name'; state.sortDir = 'asc'; state.page = 1;
      el.search.value = ''; el.filterDept.value = ''; el.filterStatus.value = '';
      saveEmployees();
      render();
      toast('Demo data restored');
    });
  }

  /* ---------- CSV export ---------- */
  function csvCell(value, protect) {
    let v = String(value ?? '');
    if (protect && /^[=+\-@]/.test(v)) v = "'" + v; // stop spreadsheet formula injection
    return '"' + v.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    const list = visibleEmployees();
    if (!list.length) { toast('Nothing to export'); return; }
    const header = ['ID', 'Name', 'Email', 'Phone', 'Department', 'Position', 'Status', 'Joined'];
    const lines = [header.map((h) => csvCell(h)).join(',')];
    list.forEach((e) => {
      lines.push([
        csvCell(e.id), csvCell(e.name, true), csvCell(e.email, true), csvCell(e.phone),
        csvCell(e.department), csvCell(e.position, true), csvCell(e.status), csvCell(e.joined)
      ].join(','));
    });
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees-' + todayISO() + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Exported ${list.length} record${list.length === 1 ? '' : 's'}`);
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    el.addBtn.addEventListener('click', () => openForm());
    el.form.addEventListener('submit', submitForm);
    el.closeForm.addEventListener('click', closeForm);
    el.cancelForm.addEventListener('click', closeForm);
    el.exportBtn.addEventListener('click', exportCsv);
    el.resetBtn.addEventListener('click', resetDemo);

    // click on the dark backdrop closes a dialog
    [el.formDialog, el.confirmDialog].forEach((d) => {
      d.addEventListener('click', (ev) => { if (ev.target === d) d.close(); });
    });

    el.confirmCancel.addEventListener('click', () => { state.pendingConfirm = null; el.confirmDialog.close(); });
    el.confirmOk.addEventListener('click', () => {
      const action = state.pendingConfirm;
      state.pendingConfirm = null;
      el.confirmDialog.close();
      if (action) action();
    });

    el.search.addEventListener('input', () => { state.search = el.search.value; state.page = 1; renderRows(); });
    el.filterDept.addEventListener('change', () => { state.dept = el.filterDept.value; state.page = 1; renderRows(); });
    el.filterStatus.addEventListener('change', () => { state.status = el.filterStatus.value; state.page = 1; renderRows(); });

    el.prevBtn.addEventListener('click', () => { state.page = Math.max(1, state.page - 1); renderRows(); });
    el.nextBtn.addEventListener('click', () => { state.page += 1; renderRows(); });

    document.querySelector('thead').addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-sort]');
      if (!btn) return;
      const key = btn.dataset.sort;
      if (state.sortKey === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = key; state.sortDir = 'asc'; }
      state.page = 1;
      renderRows();
    });

    el.rows.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.closest('tr').dataset.id;
      if (btn.dataset.action === 'edit') openForm(id);
      if (btn.dataset.action === 'delete') deleteEmployee(id);
    });

    // press "/" to jump to search (unless already typing somewhere)
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      ev.preventDefault();
      el.search.focus();
    });
  }

  /* ---------- Start ---------- */
  fillSelect(el.filterDept, DEPARTMENTS, 'All departments');
  fillSelect(el.filterStatus, STATUSES, 'All statuses');
  fillSelect(el.fDept, DEPARTMENTS);
  fillSelect(el.fStatus, STATUSES);
  bindEvents();
  render();
})();
