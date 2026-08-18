/**
 * Todo App Dashboard Logic
 * Uses localStorage for data persistence
 */

const STORAGE_KEY = 'todo_dashboard_tasks_v1';

// Seed Initial Data if empty
const INITIAL_DEMO_TASKS = [
  {
    id: 'task_' + (Date.now() - 300000),
    title: 'Complete Q3 Project Proposal',
    description: 'Finalize the project scope, timelines, and resource allocations for team review.',
    category: 'Work',
    priority: 'high',
    dueDate: getFormattedDateOffset(1), // Tomorrow
    completed: false,
    createdAt: Date.now() - 300000
  },
  {
    id: 'task_' + (Date.now() - 200000),
    title: 'Weekly Grocery Shopping',
    description: 'Buy fresh vegetables, fruits, oats, and dairy products.',
    category: 'Shopping',
    priority: 'medium',
    dueDate: getFormattedDateOffset(0), // Today
    completed: false,
    createdAt: Date.now() - 200000
  },
  {
    id: 'task_' + (Date.now() - 100000),
    title: 'Annual Health Checkup',
    description: 'Doctor appointment at City Hospital at 10:00 AM.',
    category: 'Health',
    priority: 'low',
    dueDate: getFormattedDateOffset(5), // 5 days later
    completed: true,
    createdAt: Date.now() - 100000
  },
  {
    id: 'task_' + Date.now(),
    title: 'Review Monthly Budget',
    description: 'Audit personal credit card expenses and update savings targets.',
    category: 'Finance',
    priority: 'high',
    dueDate: getFormattedDateOffset(-2), // Overdue
    completed: false,
    createdAt: Date.now()
  }
];

// Helper to format date offset (days from today) in YYYY-MM-DD format
function getFormattedDateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// State Management
let tasks = [];

// DOM Elements
const taskListEl = document.getElementById('taskList');
const emptyStateEl = document.getElementById('emptyState');
const tasksCountSummaryEl = document.getElementById('tasksCountSummary');
const currentDateDisplayEl = document.getElementById('currentDateDisplay');

// Stats Elements
const statTotalEl = document.getElementById('statTotal');
const statPendingEl = document.getElementById('statPending');
const statCompletedEl = document.getElementById('statCompleted');
const statRateEl = document.getElementById('statRate');
const progressBarFillEl = document.getElementById('progressBarFill');

// Toolbar Elements
const searchInputEl = document.getElementById('searchInput');
const statusFilterEl = document.getElementById('statusFilter');
const categoryFilterEl = document.getElementById('categoryFilter');
const priorityFilterEl = document.getElementById('priorityFilter');
const sortByEl = document.getElementById('sortBy');
const clearCompletedBtnEl = document.getElementById('clearCompletedBtn');

// Modal Elements
const taskModalEl = document.getElementById('taskModal');
const openAddModalBtnEl = document.getElementById('openAddModalBtn');
const closeModalBtnEl = document.getElementById('closeModalBtn');
const cancelModalBtnEl = document.getElementById('cancelModalBtn');
const emptyStateAddBtnEl = document.getElementById('emptyStateAddBtn');

// Form Elements
const taskFormEl = document.getElementById('taskForm');
const modalTitleEl = document.getElementById('modalTitle');
const taskIdEl = document.getElementById('taskId');
const taskTitleEl = document.getElementById('taskTitle');
const taskDescriptionEl = document.getElementById('taskDescription');
const taskCategoryEl = document.getElementById('taskCategory');
const taskPriorityEl = document.getElementById('taskPriority');
const taskDueDateEl = document.getElementById('taskDueDate');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  displayCurrentDate();
  loadTasks();
  setupEventListeners();
  render();
});

// Display Today's Date in Header
function displayCurrentDate() {
  const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
  currentDateDisplayEl.textContent = new Date().toLocaleDateString('en-US', options);
}

// Storage Operations
function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      tasks = JSON.parse(data);
    } else {
      tasks = [...INITIAL_DEMO_TASKS];
      saveTasks();
    }
  } catch (err) {
    console.error('Error loading tasks from localStorage:', err);
    tasks = [...INITIAL_DEMO_TASKS];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Error saving tasks to localStorage:', err);
  }
}

// Event Listeners Setup
function setupEventListeners() {
  // Modal toggle
  openAddModalBtnEl.addEventListener('click', () => openModal());
  emptyStateAddBtnEl.addEventListener('click', () => openModal());
  closeModalBtnEl.addEventListener('click', closeModal);
  cancelModalBtnEl.addEventListener('click', closeModal);

  // Close modal on backdrop click
  taskModalEl.addEventListener('click', (e) => {
    if (e.target === taskModalEl) {
      closeModal();
    }
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && taskModalEl.style.display !== 'none') {
      closeModal();
    }
  });

  // Form Submit
  taskFormEl.addEventListener('submit', handleFormSubmit);

  // Filters & Search & Sort
  searchInputEl.addEventListener('input', render);
  statusFilterEl.addEventListener('change', render);
  categoryFilterEl.addEventListener('change', render);
  priorityFilterEl.addEventListener('change', render);
  sortByEl.addEventListener('change', render);

  // Clear Completed
  clearCompletedBtnEl.addEventListener('click', handleClearCompleted);
}

// Modal Handlers
function openModal(taskToEdit = null) {
  if (taskToEdit) {
    modalTitleEl.textContent = 'Edit Task';
    taskIdEl.value = taskToEdit.id;
    taskTitleEl.value = taskToEdit.title;
    taskDescriptionEl.value = taskToEdit.description || '';
    taskCategoryEl.value = taskToEdit.category || 'Work';
    taskPriorityEl.value = taskToEdit.priority || 'medium';
    taskDueDateEl.value = taskToEdit.dueDate || '';
  } else {
    modalTitleEl.textContent = 'Add New Task';
    taskFormEl.reset();
    taskIdEl.value = '';
    taskPriorityEl.value = 'medium';
    taskCategoryEl.value = 'Work';
    taskDueDateEl.value = getFormattedDateOffset(0);
  }

  taskModalEl.style.display = 'flex';
  taskTitleEl.focus();
}

function closeModal() {
  taskModalEl.style.display = 'none';
  taskFormEl.reset();
  taskIdEl.value = '';
}

// Create or Update Task
function handleFormSubmit(e) {
  e.preventDefault();

  const title = taskTitleEl.value.trim();
  if (!title) return;

  const id = taskIdEl.value;
  const description = taskDescriptionEl.value.trim();
  const category = taskCategoryEl.value;
  const priority = taskPriorityEl.value;
  const dueDate = taskDueDateEl.value;

  if (id) {
    // Edit existing task
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        title,
        description,
        category,
        priority,
        dueDate
      };
    }
  } else {
    // Add new task
    const newTask = {
      id: 'task_' + Date.now(),
      title,
      description,
      category,
      priority,
      dueDate,
      completed: false,
      createdAt: Date.now()
    };
    tasks.unshift(newTask);
  }

  saveTasks();
  closeModal();
  render();
}

// Task Item Actions
function toggleTaskCompletion(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  if (confirm('Are you sure you want to delete this task?')) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
  }
}

function handleClearCompleted() {
  const completedCount = tasks.filter(t => t.completed).length;
  if (completedCount === 0) return;

  if (confirm(`Are you sure you want to remove all ${completedCount} completed task(s)?`)) {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
  }
}

// Filter and Sort Tasks
function getFilteredAndSortedTasks() {
  const query = searchInputEl.value.toLowerCase().trim();
  const statusFilter = statusFilterEl.value;
  const categoryFilter = categoryFilterEl.value;
  const priorityFilter = priorityFilterEl.value;
  const sortBy = sortByEl.value;

  let result = tasks.filter(task => {
    // Search match
    const matchesSearch = task.title.toLowerCase().includes(query) ||
                          (task.description && task.description.toLowerCase().includes(query));

    // Status filter
    const matchesStatus = statusFilter === 'all' ? true :
                          statusFilter === 'completed' ? task.completed :
                          !task.completed;

    // Category filter
    const matchesCategory = categoryFilter === 'all' ? true :
                            task.category === categoryFilter;

    // Priority filter
    const matchesPriority = priorityFilter === 'all' ? true :
                            task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  // Sort result
  result.sort((a, b) => {
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    } else if (sortBy === 'priority') {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    } else if (sortBy === 'createdAt') {
      return b.createdAt - a.createdAt;
    }
    return 0;
  });

  return result;
}

// Update Stats Cards
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  statTotalEl.textContent = total;
  statPendingEl.textContent = pending;
  statCompletedEl.textContent = completed;
  statRateEl.textContent = `${rate}%`;
  progressBarFillEl.style.width = `${rate}%`;

  // Disable clear completed button if no completed tasks
  clearCompletedBtnEl.style.opacity = completed > 0 ? '1' : '0.5';
  clearCompletedBtnEl.style.cursor = completed > 0 ? 'pointer' : 'default';
}

// Main Render Function
function render() {
  updateStats();

  const filteredTasks = getFilteredAndSortedTasks();

  // Summary counter text
  tasksCountSummaryEl.textContent = `Showing ${filteredTasks.length} of ${tasks.length} task${tasks.length === 1 ? '' : 's'}`;

  // Toggle list vs empty state
  if (filteredTasks.length === 0) {
    taskListEl.innerHTML = '';
    emptyStateEl.style.display = 'block';
  } else {
    emptyStateEl.style.display = 'none';
    renderTaskList(filteredTasks);
  }
}

// Render Task List Elements
function renderTaskList(filteredTasks) {
  const todayStr = getFormattedDateOffset(0);

  taskListEl.innerHTML = filteredTasks.map(task => {
    const isCompleted = task.completed;
    const categoryClass = getCategoryBadgeClass(task.category);
    const priorityClass = `badge-priority-${task.priority}`;
    
    // Check if task is overdue (pending and due date before today)
    const isOverdue = !isCompleted && task.dueDate && task.dueDate < todayStr;
    const formattedDueDate = task.dueDate ? formatDateForDisplay(task.dueDate) : 'No due date';

    return `
      <li class="task-item ${isCompleted ? 'completed' : ''}" data-id="${task.id}">
        <div class="task-checkbox-wrapper">
          <input 
            type="checkbox" 
            class="task-checkbox" 
            ${isCompleted ? 'checked' : ''} 
            onchange="toggleTaskCompletion('${task.id}')"
          />
        </div>
        <div class="task-content">
          <div class="task-title-row">
            <span class="task-title">${escapeHtml(task.title)}</span>
          </div>
          ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
          <div class="task-meta">
            <span class="badge ${categoryClass}">${escapeHtml(task.category || 'General')}</span>
            <span class="badge ${priorityClass}">${task.priority}</span>
            <span class="due-date-text ${isOverdue ? 'overdue' : ''}">
              📅 ${formattedDueDate} ${isOverdue ? '(Overdue)' : ''}
            </span>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn-icon" title="Edit Task" onclick="handleEditTask('${task.id}')">✏️</button>
          <button class="btn-icon btn-icon-danger" title="Delete Task" onclick="handleDeleteTask('${task.id}')">🗑️</button>
        </div>
      </li>
    `;
  }).join('');
}

// Helper Functions
function getCategoryBadgeClass(category) {
  switch ((category || '').toLowerCase()) {
    case 'work': return 'badge-work';
    case 'personal': return 'badge-personal';
    case 'health': return 'badge-health';
    case 'finance': return 'badge-finance';
    case 'shopping': return 'badge-shopping';
    default: return 'badge-category';
  }
}

function formatDateForDisplay(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m];
  });
}

// Global action wrappers for inline event handlers
window.toggleTaskCompletion = toggleTaskCompletion;
window.handleEditTask = (id) => {
  const task = tasks.find(t => t.id === id);
  if (task) openModal(task);
};
window.handleDeleteTask = (id) => deleteTask(id);
