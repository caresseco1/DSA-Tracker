// ===== STATE =====
const STORE_KEY = 'dsa_tracker_v3';
let questions = [];
let editId = null;
let formVisible = true;

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  initTheme();
  setDefaultDate();
  render();
  // collapse form if questions exist
  if (questions.length > 0) {
    collapseForm();
  }
});

// ===== STORAGE =====
function loadFromStorage() {
  try {
    questions = JSON.parse(localStorage.getItem(STORE_KEY)) || [];
  } catch (e) {
    questions = [];
  }
}

function saveToStorage() {
  localStorage.setItem(STORE_KEY, JSON.stringify(questions));
}

// ===== THEME =====
function initTheme() {
  const saved = localStorage.getItem('dsa_theme') || 'dark';
  applyTheme(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('dsa_theme', next);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('theme-icon');
  icon.className = theme === 'dark' ? 'ti ti-sun' : 'ti ti-moon';
}

// ===== DATE UTILS =====
function today() {
  return new Date().toISOString().split('T')[0];
}

function setDefaultDate() {
  document.getElementById('f-date').value = today();
}

function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

function fmtDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function nextRevDays(conf) {
  const map = { 1: 2, 2: 3, 3: 5, 4: 7, 5: 10 };
  return map[parseInt(conf)] || 5;
}

function diffDays(dateStr) {
  const t = new Date(today() + 'T00:00:00');
  const d = new Date(dateStr + 'T00:00:00');
  return Math.round((d - t) / 86400000);
}

// ===== FORM =====
function toggleForm() {
  formVisible ? collapseForm() : expandForm();
}

function collapseForm() {
  formVisible = false;
  document.getElementById('form-body').style.display = 'none';
  document.getElementById('form-chevron').className = 'ti ti-chevron-down';
}

function expandForm() {
  formVisible = true;
  document.getElementById('form-body').style.display = 'block';
  document.getElementById('form-chevron').className = 'ti ti-chevron-up';
}

function saveQuestion() {
  const name = document.getElementById('f-name').value.trim();
  if (!name) { showToast('⚠ Please enter a question name'); return; }

  const conf = parseInt(document.getElementById('f-conf').value);
  const lastRevised = document.getElementById('f-date').value || today();
  const nextRev = addDays(lastRevised, nextRevDays(conf));

  const rawTags = document.getElementById('f-tags').value;
  const tags = rawTags.split(',').map(t => t.trim()).filter(Boolean);

  const q = {
    id: editId || Date.now().toString(),
    name,
    platform: document.getElementById('f-platform').value,
    difficulty: document.getElementById('f-difficulty').value,
    tags,
    conf,
    tc: document.getElementById('f-tc').value.trim(),
    sc: document.getElementById('f-sc').value.trim(),
    approach: document.getElementById('f-approach').value.trim(),
    mistakes: document.getElementById('f-mistakes').value.trim(),
    link: document.getElementById('f-link').value.trim(),
    lastRevised,
    nextRev,
    createdAt: editId
      ? (questions.find(x => x.id === editId) || {}).createdAt || Date.now()
      : Date.now()
  };

  if (editId) {
    questions = questions.map(x => x.id === editId ? q : x);
    showToast('✓ Question updated');
  } else {
    questions.push(q);
    showToast('✓ Question added');
  }

  saveToStorage();
  cancelEdit();
  render();
}

function cancelEdit() {
  editId = null;
  clearForm();
  document.getElementById('save-btn-txt').textContent = 'Save question';
  document.getElementById('cancel-btn').style.display = 'none';
  document.getElementById('form-heading').innerHTML = '<i class="ti ti-plus"></i> Add question';
}

function clearForm() {
  document.getElementById('f-name').value = '';
  document.getElementById('f-platform').value = 'LeetCode';
  document.getElementById('f-difficulty').value = '';
  document.getElementById('f-conf').value = '3';
  document.getElementById('f-tags').value = '';
  document.getElementById('f-tc').value = '';
  document.getElementById('f-sc').value = '';
  document.getElementById('f-date').value = today();
  document.getElementById('f-approach').value = '';
  document.getElementById('f-mistakes').value = '';
  document.getElementById('f-link').value = '';
}

// ===== QUESTION ACTIONS =====
function editQuestion(id) {
  const q = questions.find(x => x.id === id);
  if (!q) return;
  editId = id;

  document.getElementById('f-name').value = q.name;
  document.getElementById('f-platform').value = q.platform;
  document.getElementById('f-difficulty').value = q.difficulty || '';
  document.getElementById('f-conf').value = q.conf;
  document.getElementById('f-tags').value = (q.tags || []).join(', ');
  document.getElementById('f-tc').value = q.tc || '';
  document.getElementById('f-sc').value = q.sc || '';
  document.getElementById('f-date').value = q.lastRevised || today();
  document.getElementById('f-approach').value = q.approach || '';
  document.getElementById('f-mistakes').value = q.mistakes || '';
  document.getElementById('f-link').value = q.link || '';

  document.getElementById('save-btn-txt').textContent = 'Update question';
  document.getElementById('cancel-btn').style.display = 'flex';
  document.getElementById('form-heading').innerHTML = '<i class="ti ti-edit"></i> Edit question';

  expandForm();
  document.getElementById('form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  closeModal();
}

function deleteQuestion(id) {
  const q = questions.find(x => x.id === id);
  if (!q) return;
  if (!confirm(`Delete "${q.name}"? This cannot be undone.`)) return;
  questions = questions.filter(x => x.id !== id);
  saveToStorage();
  render();
  showToast('✓ Question deleted');
  closeModal();
}

function markRevised(id) {
  const q = questions.find(x => x.id === id);
  if (!q) return;
  q.lastRevised = today();
  q.nextRev = addDays(today(), nextRevDays(q.conf));
  saveToStorage();
  render();
  showToast('✓ Marked as revised today');
}

// ===== RENDER =====
function getAllTags() {
  const s = new Set();
  questions.forEach(q => (q.tags || []).forEach(t => t && s.add(t)));
  return [...s].sort();
}

function updateTagFilter() {
  const sel = document.getElementById('f-filter-tag');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All topics</option>';
  getAllTags().forEach(t => {
    const o = document.createElement('option');
    o.value = t; o.textContent = t;
    if (t === cur) o.selected = true;
    sel.appendChild(o);
  });
}

function getFiltered() {
  const search = document.getElementById('search').value.toLowerCase();
  const fc = document.getElementById('f-filter-conf').value;
  const fp = document.getElementById('f-filter-plat').value;
  const ft = document.getElementById('f-filter-tag').value;
  const fd = document.getElementById('f-filter-diff').value;

  return questions.filter(q => {
    if (search && !q.name.toLowerCase().includes(search) &&
        !(q.tags || []).some(t => t.toLowerCase().includes(search))) return false;
    if (fc && String(q.conf) !== fc) return false;
    if (fp && q.platform !== fp) return false;
    if (ft && !(q.tags || []).includes(ft)) return false;
    if (fd && q.difficulty !== fd) return false;
    return true;
  });
}

function getSorted(list) {
  const sort = document.getElementById('f-sort').value;
  return [...list].sort((a, b) => {
    if (sort === 'newest') return b.createdAt - a.createdAt;
    if (sort === 'next-rev') return (a.nextRev || '9999').localeCompare(b.nextRev || '9999');
    if (sort === 'conf-asc') return a.conf - b.conf;
    if (sort === 'conf-desc') return b.conf - a.conf;
    if (sort === 'name') return a.name.localeCompare(b.name);
    return 0;
  });
}

function renderStats() {
  const total = questions.length;
  const weak = questions.filter(q => parseInt(q.conf) <= 2).length;
  const strong = questions.filter(q => parseInt(q.conf) >= 4).length;
  const due = questions.filter(q => q.nextRev && q.nextRev <= today()).length;

  const tagCount = {};
  questions.filter(q => parseInt(q.conf) <= 2).forEach(q => {
    (q.tags || []).forEach(tag => {
      if (tag) tagCount[tag] = (tagCount[tag] || 0) + 1;
    });
  });
  const weakTopic = Object.entries(tagCount).sort((a, b) => b[1] - a[1])[0];

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total solved</div>
      <div class="stat-val accent">${total}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Weak (≤ 2)</div>
      <div class="stat-val red">${weak}</div>
      ${weakTopic ? `<div class="stat-sub">↑ ${weakTopic[0]}</div>` : ''}
    </div>
    <div class="stat-card">
      <div class="stat-label">Strong (≥ 4)</div>
      <div class="stat-val green">${strong}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Due today</div>
      <div class="stat-val amber">${due}</div>
    </div>
  `;
}

function confBadge(conf) {
  conf = parseInt(conf);
  const stars = '★'.repeat(conf) + '☆'.repeat(5 - conf);
  return `<span class="badge badge-conf-${conf}">${stars}</span>`;
}

function platformBadge(platform) {
  const cls = { LeetCode: 'badge-leet', GFG: 'badge-gfg', Codeforces: 'badge-cf' }[platform] || 'badge-platform';
  return `<span class="badge ${cls}">${platform}</span>`;
}

function difficultyBadge(difficulty) {
  if (!difficulty) return '—';
  const cls = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[difficulty] || 'badge-platform';
  return `<span class="badge ${cls}">${difficulty}</span>`;
}

function revisionCell(q) {
  if (!q.nextRev) return '<span style="color:var(--text3)">—</span>';
  const diff = diffDays(q.nextRev);
  if (diff <= 0) {
    return `<span class="badge badge-revise"><i class="ti ti-alert-circle"></i> Revise now</span>`;
  }
  return `<span style="font-size:12px;color:var(--text2)">${fmtDate(q.nextRev)}<br><span style="font-size:10px;color:var(--text3)">in ${diff}d</span></span>`;
}

function rowClass(conf) {
  conf = parseInt(conf);
  if (conf <= 2) return 'row-weak';
  if (conf === 3) return 'row-medium';
  return 'row-strong';
}

function render() {
  updateTagFilter();
  renderStats();

  const filtered = getFiltered();
  const sorted = getSorted(filtered);

  document.getElementById('count-badge').textContent = `${filtered.length} / ${questions.length}`;

  const tbody = document.getElementById('tbody');
  const empty = document.getElementById('empty-state');

  if (!sorted.length) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  tbody.innerHTML = sorted.map(q => {
    const tags = (q.tags || []).filter(Boolean)
      .map(t => `<span class="tag">${t}</span>`).join('');

    return `<tr class="${rowClass(q.conf)}">
      <td>
        <span class="q-name" onclick="showDetail('${q.id}')" title="${q.name}">${q.name}</span>
      </td>
      <td>${platformBadge(q.platform)}</td>
      <td><div class="tags-cell">${tags || '<span style="color:var(--text3)">—</span>'}</div></td>
      <td>${difficultyBadge(q.difficulty)}</td>
      <td>${confBadge(q.conf)}</td>
      <td style="font-size:12px;color:var(--text2)">${fmtDate(q.lastRevised)}</td>
      <td>${revisionCell(q)}</td>
      <td>
        <div class="actions-cell">
          <button class="icon-btn mark" onclick="markRevised('${q.id}')" title="Mark revised today">
            <i class="ti ti-check"></i>
          </button>
          <button class="icon-btn edit" onclick="editQuestion('${q.id}')" title="Edit">
            <i class="ti ti-edit"></i>
          </button>
          <button class="icon-btn del" onclick="deleteQuestion('${q.id}')" title="Delete">
            <i class="ti ti-trash"></i>
          </button>
          ${q.link ? `<button class="icon-btn link" onclick="window.open('${q.link}','_blank')" title="Open problem">
            <i class="ti ti-external-link"></i>
          </button>` : ''}
          <button class="icon-btn" onclick="showDetail('${q.id}')" title="View notes" style="color:var(--text3)">
            <i class="ti ti-notes"></i>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

// ===== DETAIL MODAL =====
let currentDetailId = null;

function showDetail(id) {
  const q = questions.find(x => x.id === id);
  if (!q) return;
  currentDetailId = id;

  document.getElementById('modal-title').textContent = q.name;

  const stars = Array.from({ length: 5 }, (_, i) =>
    `<span class="${i < q.conf ? 'star-fill' : 'star-empty'}">★</span>`
  ).join('');

  const complexities = [
    q.tc ? `Time: <code class="modal-code">${q.tc}</code>` : null,
    q.sc ? `Space: <code class="modal-code">${q.sc}</code>` : null
  ].filter(Boolean).join('  ');

  document.getElementById('modal-body').innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;align-items:center">
      ${platformBadge(q.platform)}
      ${q.difficulty ? difficultyBadge(q.difficulty) : ''}
      <span class="stars" aria-label="Confidence ${q.conf} of 5">${stars}</span>
      ${q.link ? `<a href="${q.link}" target="_blank" style="font-size:12px;color:var(--accent);text-decoration:none;display:flex;align-items:center;gap:4px"><i class="ti ti-external-link"></i>Open problem</a>` : ''}
    </div>

    ${(q.tags || []).length ? `
    <div class="modal-section">
      <div class="modal-label">Topics</div>
      <div class="tags-cell">${(q.tags).map(t => `<span class="tag">${t}</span>`).join('')}</div>
    </div>` : ''}

    ${complexities ? `
    <div class="modal-section">
      <div class="modal-label">Complexity</div>
      <div class="modal-value">${complexities}</div>
    </div>` : ''}

    <div class="modal-section" style="display:flex;gap:24px">
      <div>
        <div class="modal-label">Last revised</div>
        <div class="modal-value">${fmtDate(q.lastRevised)}</div>
      </div>
      <div>
        <div class="modal-label">Next revision</div>
        <div class="modal-value">${fmtDate(q.nextRev)}</div>
      </div>
    </div>

    ${q.approach ? `
    <div class="modal-section">
      <div class="modal-label">Approach / Key idea</div>
      <div class="modal-value">${q.approach.replace(/\n/g, '<br>')}</div>
    </div>` : ''}

    ${q.mistakes ? `
    <div class="modal-section mistake-box">
      <div class="modal-label"><i class="ti ti-alert-triangle" style="font-size:12px"></i> Mistake notes</div>
      <div class="modal-value">${q.mistakes.replace(/\n/g, '<br>')}</div>
    </div>` : `
    <div class="modal-section" style="color:var(--text3);font-size:12px">No mistake notes recorded.</div>`}
  `;

  document.getElementById('modal-edit-btn').onclick = () => editQuestion(id);
  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}

// ESC to close modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ===== EXPORT / IMPORT =====
function exportData() {
  const data = { version: 3, exported: new Date().toISOString(), questions };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `dsa_tracker_${today()}.json`;
  a.click();
  showToast('✓ Exported successfully');
}

function importClick() {
  document.getElementById('import-input').click();
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const imported = Array.isArray(data) ? data : (data.questions || []);
      if (!imported.length) { showToast('⚠ No questions found in file'); return; }
      if (!confirm(`Import ${imported.length} questions? This will MERGE with existing data.`)) return;
      const existingIds = new Set(questions.map(q => q.id));
      const newOnes = imported.filter(q => !existingIds.has(q.id));
      questions = [...questions, ...newOnes];
      saveToStorage();
      render();
      showToast(`✓ Imported ${newOnes.length} new questions`);
    } catch (err) {
      showToast('⚠ Invalid JSON file');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
