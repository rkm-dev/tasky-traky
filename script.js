// Task Manager Application
class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
    this.theme = this.loadTheme();
    this.init();
  }

  // Initialize the application
  init() {
    this.applyTheme();
    this.renderTasks();
    this.updateStats();
    this.attachEventListeners();
  }

  // Load tasks from Local Storage
  loadTasks() {
    const tasks = localStorage.getItem('tasks');
    return tasks ? JSON.parse(tasks) : [];
  }

  // Save tasks to Local Storage
  saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  // Load theme from Local Storage
  loadTheme() {
    return localStorage.getItem('theme') || 'light';
  }

  // Save theme to Local Storage
  saveTheme() {
    localStorage.setItem('theme', this.theme);
  }

  // Apply theme to body
  applyTheme() {
    document.body.className = this.theme === 'dark' ? 'dark-mode' : 'light-mode';
  }

  // Toggle theme
  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.saveTheme();
    this.applyTheme();
  }

  // Create a new task
  createTask(description) {
    if (!description.trim()) return;

    const task = {
      id: Date.now().toString(),
      description: description.trim(),
      completed: false,
      createdAt: Date.now()
    };

    this.tasks.push(task);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
  }

  // Toggle task completion
  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.renderTasks();
      this.updateStats();
    }
  }

  // Delete a task
  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.renderTasks();
    this.updateStats();
  }

  // Edit a task
  editTask(id, newDescription) {
    const task = this.tasks.find(t => t.id === id);
    if (task && newDescription.trim()) {
      task.description = newDescription.trim();
      this.saveTasks();
      this.renderTasks();
    }
  }

  // Get pending tasks
  getPendingTasks() {
    return this.tasks.filter(t => !t.completed);
  }

  // Get completed tasks
  getCompletedTasks() {
    return this.tasks.filter(t => t.completed);
  }

  // Calculate completion percentage
  getCompletionPercentage() {
    if (this.tasks.length === 0) return 0;
    return Math.round((this.getCompletedTasks().length / this.tasks.length) * 100);
  }

  // Update statistics
  updateStats() {
    const total = this.tasks.length;
    const completed = this.getCompletedTasks().length;
    const pending = this.getPendingTasks().length;
    const percentage = this.getCompletionPercentage();

    // Update stat cards
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;

    // Update progress circle
    this.updateProgressCircle(percentage);

    // Update progress bar
    const progressBar = document.getElementById('progressBar');
    progressBar.style.width = percentage + '%';

    // Update progress description
    document.getElementById('progressDescription').textContent = 
      `${percentage}% of all tasks completed`;

    // Update task counts
    document.getElementById('pendingCount').textContent = `(${pending})`;
    document.getElementById('completedCount').textContent = `(${completed})`;
  }

  // Update progress circle
  updateProgressCircle(percentage) {
    const circle = document.getElementById('progressCircle');
    const radius = 85;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    
    circle.style.strokeDashoffset = offset;
    document.getElementById('progressPercentage').textContent = percentage + '%';
  }

  // Render tasks
  renderTasks() {
    const pendingList = document.getElementById('pendingTaskList');
    const completedList = document.getElementById('completedTaskList');
    const pendingTasks = this.getPendingTasks();
    const completedTasks = this.getCompletedTasks();

    // Render pending tasks
    if (pendingTasks.length === 0) {
      pendingList.innerHTML = '<p class="empty-state">No pending tasks. Great job!</p>';
    } else {
      pendingList.innerHTML = pendingTasks
        .map(task => this.createTaskHTML(task))
        .join('');
    }

    // Render completed tasks
    if (completedTasks.length === 0) {
      completedList.innerHTML = '<p class="empty-state">No completed tasks yet.</p>';
    } else {
      completedList.innerHTML = completedTasks
        .map(task => this.createTaskHTML(task))
        .join('');
    }
  }

  // Create task HTML
  createTaskHTML(task) {
    return `
      <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <input 
          type="checkbox" 
          class="task-checkbox" 
          ${task.completed ? 'checked' : ''}
          data-action="toggle"
        >
        <div class="task-content">
          <span class="task-description">${this.escapeHtml(task.description)}</span>
        </div>
        <div class="task-actions">
          <button class="task-button edit" data-action="edit" title="Edit task">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="task-button delete" data-action="delete" title="Delete task">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  // Escape HTML to prevent XSS
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Enable edit mode for a task
  enableEditMode(taskElement, taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    const contentDiv = taskElement.querySelector('.task-content');
    const actionsDiv = taskElement.querySelector('.task-actions');

    contentDiv.innerHTML = `
      <input 
        type="text" 
        class="task-input-edit" 
        value="${this.escapeHtml(task.description)}"
        data-task-id="${taskId}"
      >
    `;

    actionsDiv.innerHTML = `
      <button class="task-button save" data-action="save" title="Save">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </button>
      <button class="task-button delete" data-action="cancel" title="Cancel">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    const input = contentDiv.querySelector('.task-input-edit');
    input.focus();
    input.select();

    // Handle Enter key
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.editTask(taskId, input.value);
      }
    });

    // Handle Escape key
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.renderTasks();
      }
    });
  }

  // Attach event listeners
  attachEventListeners() {
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', () => this.toggleTheme());

    // Task form
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');

    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.createTask(taskInput.value);
      taskInput.value = '';
    });

    // Task list actions (using event delegation)
    const pendingList = document.getElementById('pendingTaskList');
    const completedList = document.getElementById('completedTaskList');

    [pendingList, completedList].forEach(list => {
      list.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const taskItem = target.closest('.task-item');
        const taskId = taskItem.dataset.id;
        const action = target.dataset.action;

        switch (action) {
          case 'toggle':
            this.toggleTask(taskId);
            break;
          case 'edit':
            this.enableEditMode(taskItem, taskId);
            break;
          case 'delete':
            this.deleteTask(taskId);
            break;
          case 'save':
            const input = taskItem.querySelector('.task-input-edit');
            this.editTask(taskId, input.value);
            break;
          case 'cancel':
            this.renderTasks();
            break;
        }
      });
    });
  }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TaskManager();
});
