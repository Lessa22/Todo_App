let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let currentFilter = 'all';

const priorityLabel = { high: 'Urgente', medium: 'Normale', low: 'Basse' };

function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateStats() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pending = total - done;
  document.getElementById('count-total').textContent   = total;
  document.getElementById('count-done').textContent    = done;
  document.getElementById('count-pending').textContent = pending;
}

function render() {
  const list = document.getElementById('task-list');

  const filtered = tasks.filter(t => {
    if (currentFilter === 'all')     return true;
    if (currentFilter === 'done')    return t.done;
    if (currentFilter === 'pending') return !t.done;
  });

  if (filtered.length === 0) {
    list.innerHTML = `
      <li class="empty-state">
        <div class="icon">✓</div>
        <p>${currentFilter === 'done' ? 'Aucune tâche terminée' : 'Aucune tâche — ajoutez-en une !'}</p>
      </li>`;
    updateStats();
    return;
  }

  list.innerHTML = filtered.map(t => `
    <li class="task-item ${t.done ? 'done' : ''}" id="item-${t.id}">
      <label class="check-wrap">
        <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTask(${t.id})"/>
        <div class="checkmark">
          <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
            <path d="M1 5L4.5 8.5L11 1.5" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </label>
      <span class="task-text">${escapeHtml(t.text)}</span>
      <span class="priority ${t.priority}">${priorityLabel[t.priority]}</span>
      <button class="btn-del" onclick="deleteTask(${t.id})" title="Supprimer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </li>
  `).join('');

  updateStats();
}

function escapeHtml(str) {
  return str
    .replaceAll('&',  '&amp;')
    .replaceAll('<',  '&lt;')
    .replaceAll('>',  '&gt;')
    .replaceAll('"',  '&quot;');
}

function addTask() {
  const input = document.getElementById('task-input');
  const text  = input.value.trim();
  if (!text) { input.focus(); return; }

  const priority = document.getElementById('priority-select').value;
  tasks.unshift({ id: Date.now(), text, done: false, priority });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}

function deleteTask(id) {
  const item = document.getElementById('item-' + id);
  if (item) {
    item.style.transition = 'opacity 0.2s, transform 0.2s';
    item.style.opacity    = '0';
    item.style.transform  = 'translateX(16px)';
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }, 200);
  }
}

function clearDone() {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
}

function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

// Raccourci clavier entrer
document.getElementById('task-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Initialisation
render();