let tasks = [];
let taskIdCounter = 1;
let currentEditingTaskId = null;
let currentEditingColumnId = null;

const taskCountBadge = document.getElementById('task-count');
const priorityFilter = document.getElementById('priority-filter');
const clearDoneBtn = document.getElementById('clear-done-btn');

const todoList = document.getElementById('todo-list');
const inProgressList = document.getElementById('in-progress-list');
const doneList = document.getElementById('done-list');

const addTodoBtnBtn = document.getElementById('add-todo-btn');
const addProgressBtn = document.getElementById('add-progress-btn');
const addDoneBtn = document.getElementById('add-done-btn');

const taskModal = document.getElementById('task-modal');
const modalOverlay = document.getElementById('modal-overlay');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const taskPrioritySelect = document.getElementById('task-priority');
const taskDateInput = document.getElementById('task-date');
const saveTaskBtn = document.getElementById('save-task');
const cancelTaskBtn = document.getElementById('cancel-task');
const modalTitle = document.getElementById('modal-title');

function createTaskCard(taskObj) {
  const li = document.createElement('li');
  li.setAttribute('data-id', taskObj.id);
  li.classList.add('task-card');

  const taskContent = document.createElement('div');
  taskContent.classList.add('task-content');

  const titleSpan = document.createElement('span');
  titleSpan.classList.add('task-title');
  titleSpan.textContent = taskObj.title;
  titleSpan.setAttribute('data-task-id', taskObj.id);
  titleSpan.setAttribute('data-editable', 'true');
  taskContent.appendChild(titleSpan);

  if (taskObj.description && taskObj.description.trim()) {
    const descP = document.createElement('p');
    descP.classList.add('task-desc');
    descP.textContent = taskObj.description;
    taskContent.appendChild(descP);
  }

  li.appendChild(taskContent);

  const metadataDiv = document.createElement('div');
  metadataDiv.classList.add('task-metadata');

  const priorityBadge = document.createElement('span');
  priorityBadge.classList.add('priority-badge', `priority-${taskObj.priority}`);
  priorityBadge.textContent = taskObj.priority.charAt(0).toUpperCase() + taskObj.priority.slice(1);
  metadataDiv.appendChild(priorityBadge);

  if (taskObj.dueDate) {
    const dateSpan = document.createElement('span');
    dateSpan.classList.add('task-date');
    dateSpan.textContent = '📅 ' + formatDate(taskObj.dueDate);
    metadataDiv.appendChild(dateSpan);
  }

  li.appendChild(metadataDiv);

  const actionsDiv = document.createElement('div');
  actionsDiv.classList.add('task-actions');

  const editBtn = document.createElement('button');
  editBtn.classList.add('btn-action', 'edit-btn');
  editBtn.textContent = '✏️ Edit';
  editBtn.setAttribute('data-action', 'edit');
  editBtn.setAttribute('data-id', taskObj.id);
  actionsDiv.appendChild(editBtn);

  const deleteBtn = document.createElement('button');
  deleteBtn.classList.add('btn-action', 'delete-btn');
  deleteBtn.textContent = '🗑️ Delete';
  deleteBtn.setAttribute('data-action', 'delete');
  deleteBtn.setAttribute('data-id', taskObj.id);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(actionsDiv);
  return li;
}

function addTask(columnId, taskObj) {
  if (!taskObj.id) taskObj.id = taskIdCounter++;
  taskObj.columnId = columnId;
  tasks.push(taskObj);

  const listElement = getListElement(columnId);
  const card = createTaskCard(taskObj);
  listElement.appendChild(card);
  updateTaskCounter();
}

function deleteTask(taskId) {
  const cardElement = document.querySelector(`[data-id="${taskId}"]`);
  if (!cardElement) return;

  cardElement.classList.add('fade-out');
  cardElement.addEventListener('animationend', () => {
    tasks = tasks.filter(task => task.id !== taskId);
    cardElement.remove();
    updateTaskCounter();
  }, { once: true });
}

function editTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  currentEditingTaskId = taskId;
  currentEditingColumnId = task.columnId;

  taskTitleInput.value = task.title;
  taskDescInput.value = task.description || '';
  taskPrioritySelect.value = task.priority;
  taskDateInput.value = task.dueDate || '';

  modalTitle.textContent = 'Edit Task';
  showModal();
}

function updateTask(taskId, updatedData) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  Object.assign(task, updatedData);

  const cardElement = document.querySelector(`[data-id="${taskId}"]`);
  if (!cardElement) return;

  const newCard = createTaskCard(task);
  cardElement.replaceWith(newCard);
  updateTaskCounter();
}

function showModal() {
  taskModal.removeAttribute('hidden');
  modalOverlay.removeAttribute('hidden');
  taskTitleInput.focus();
}

function hideModal() {
  taskModal.setAttribute('hidden', '');
  modalOverlay.setAttribute('hidden', '');
  resetModalForm();
  currentEditingTaskId = null;
  currentEditingColumnId = null;
}

function resetModalForm() {
  taskTitleInput.value = '';
  taskDescInput.value = '';
  taskPrioritySelect.value = 'medium';
  taskDateInput.value = '';
  modalTitle.textContent = 'Add New Task';
}

function saveTask() {
  const title = taskTitleInput.value.trim();
  if (!title) {
    alert('Please enter a task title');
    return;
  }

  const taskData = {
    title: title,
    description: taskDescInput.value.trim(),
    priority: taskPrioritySelect.value,
    dueDate: taskDateInput.value,
  };

  if (currentEditingTaskId !== null) {
    updateTask(currentEditingTaskId, taskData);
  } else {
    const columnId = currentEditingColumnId || 'todo';
    addTask(columnId, taskData);
  }

  hideModal();
}

function attachListenerToList(listElement) {
  listElement.addEventListener('click', function(event) {
    const action = event.target.getAttribute('data-action');
    const idStr = event.target.getAttribute('data-id');
    if (!action || !idStr) return;

    const taskId = parseInt(idStr, 10);
    if (action === 'delete') deleteTask(taskId);
    else if (action === 'edit') editTask(taskId);
  });
}

function attachInlineEditing() {
  document.addEventListener('dblclick', function(event) {
    const taskId = parseInt(event.target.getAttribute('data-task-id') || event.target.closest('li').getAttribute('data-id'), 10);
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (event.target.classList.contains('task-title')) {
      const titleSpan = event.target;
      const input = document.createElement('input');
      input.type = 'text';
      input.classList.add('inline-edit-input');
      input.value = task.title;

      titleSpan.replaceWith(input);
      input.focus();
      input.select();

      function commitEdit() {
        const newTitle = input.value.trim();
        if (newTitle && newTitle !== task.title) {
          updateTask(taskId, { title: newTitle });
        } else {
          const newSpan = document.createElement('span');
          newSpan.classList.add('task-title');
          newSpan.textContent = task.title;
          newSpan.setAttribute('data-task-id', taskId);
          newSpan.setAttribute('data-editable', 'true');
          input.replaceWith(newSpan);
        }
      }

      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') commitEdit();
        else if (e.key === 'Escape') {
          const newSpan = document.createElement('span');
          newSpan.classList.add('task-title');
          newSpan.textContent = task.title;
          newSpan.setAttribute('data-task-id', taskId);
          newSpan.setAttribute('data-editable', 'true');
          input.replaceWith(newSpan);
        }
      });

      input.addEventListener('blur', commitEdit);
    } else if (event.target.classList.contains('task-desc')) {
      // Edit description
      const descP = event.target;
      const textarea = document.createElement('textarea');
      textarea.classList.add('inline-edit-input');
      textarea.value = task.description || '';

      descP.replaceWith(textarea);
      textarea.focus();
      textarea.select();

      function commitEdit() {
        const newDesc = textarea.value.trim();
        if (newDesc !== (task.description || '')) {
          updateTask(taskId, { description: newDesc });
        } else {
          const newP = document.createElement('p');
          newP.classList.add('task-desc');
          newP.textContent = task.description || '';
          textarea.replaceWith(newP);
        }
      }

      textarea.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) commitEdit();
        else if (e.key === 'Escape') {
          const newP = document.createElement('p');
          newP.classList.add('task-desc');
          newP.textContent = task.description || '';
          textarea.replaceWith(newP);
        }
      });

      textarea.addEventListener('blur', commitEdit);
    }
  });
}

function filterByPriority(priority) {
  const allCards = document.querySelectorAll('.task-card');
  allCards.forEach(card => {
    if (!priority) {
      card.classList.remove('is-hidden');
    } else {
      const badge = card.querySelector('.priority-badge');
      const cardPriority = badge ? badge.textContent.toLowerCase() : '';
      card.classList.toggle('is-hidden', cardPriority !== priority.toLowerCase());
    }
  });
}

function clearDoneTasks() {
  const doneCards = document.querySelectorAll('#done-list .task-card');
  if (doneCards.length === 0) {
    alert('No tasks in Done column');
    return;
  }

  if (!confirm(`Clear ${doneCards.length} done task(s)?`)) return;

  doneCards.forEach((card, index) => {
    setTimeout(() => {
      const taskId = parseInt(card.getAttribute('data-id'), 10);
      deleteTask(taskId);
    }, index * 100);
  });
}

function updateTaskCounter() {
  taskCountBadge.textContent = tasks.length;
}

function getListElement(columnId) {
  switch (columnId) {
    case 'todo': return todoList;
    case 'in-progress': return inProgressList;
    case 'done': return doneList;
    default: return null;
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

document.addEventListener('DOMContentLoaded', function() {
  attachListenerToList(todoList);
  attachListenerToList(inProgressList);
  attachListenerToList(doneList);
  attachInlineEditing();

  saveTaskBtn.addEventListener('click', saveTask);
  cancelTaskBtn.addEventListener('click', hideModal);
  modalOverlay.addEventListener('click', hideModal);

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !taskModal.hasAttribute('hidden')) hideModal();
  });

  addTodoBtnBtn.addEventListener('click', function() {
    currentEditingTaskId = null;
    currentEditingColumnId = 'todo';
    resetModalForm();
    modalTitle.textContent = 'Add New Task';
    showModal();
  });

  addProgressBtn.addEventListener('click', function() {
    currentEditingTaskId = null;
    currentEditingColumnId = 'in-progress';
    resetModalForm();
    modalTitle.textContent = 'Add New Task';
    showModal();
  });

  addDoneBtn.addEventListener('click', function() {
    currentEditingTaskId = null;
    currentEditingColumnId = 'done';
    resetModalForm();
    modalTitle.textContent = 'Add New Task';
    showModal();
  });

  priorityFilter.addEventListener('change', function(e) {
    filterByPriority(e.target.value);
  });

  clearDoneBtn.addEventListener('click', clearDoneTasks);

  taskTitleInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') saveTask();
  });
});