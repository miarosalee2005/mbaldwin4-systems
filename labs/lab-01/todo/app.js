// ==========================================
// To-Do List Application Logic (Lab 1)
// ==========================================

// Initial sample tasks shown only when the user first opens the app
const DEFAULT_TODOS = [
  { id: 1, text: "Explore the Lab 1 instructions", completed: true },
  { id: 2, text: "Build the to-do list web app", completed: true },
  { id: 3, text: "Test adding, completing, and deleting tasks", completed: false }
];

// Load tasks from localStorage, or use default sample tasks on first launch
let todos = JSON.parse(localStorage.getItem("lab1_todos")) || DEFAULT_TODOS;
let currentFilter = "all"; // Options: 'all', 'active', 'completed'

// DOM Elements
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const filterButtons = document.querySelectorAll(".filter-btn");
const itemsLeftSpan = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

const countAll = document.getElementById("count-all");
const countActive = document.getElementById("count-active");
const countCompleted = document.getElementById("count-completed");

// Save current todos array to localStorage
function saveTodos() {
  localStorage.setItem("lab1_todos", JSON.stringify(todos));
}

// Render the to-do list and update counters based on current state
function render() {
  // 1. Calculate counts
  const totalCount = todos.length;
  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;

  countAll.textContent = totalCount;
  countActive.textContent = activeCount;
  countCompleted.textContent = completedCount;
  itemsLeftSpan.textContent = `${activeCount} task${activeCount === 1 ? "" : "s"} left`;

  // 2. Filter tasks according to active filter
  let filteredTodos = todos;
  if (currentFilter === "active") {
    filteredTodos = todos.filter(t => !t.completed);
  } else if (currentFilter === "completed") {
    filteredTodos = todos.filter(t => t.completed);
  }

  // 3. Clear existing list items
  todoList.innerHTML = "";

  // 4. Handle empty state display
  if (filteredTodos.length === 0) {
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
  }

  // 5. Build and append list items
  filteredTodos.forEach(todo => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.completed ? "completed" : ""}`;
    li.dataset.id = todo.id;

    // Checkbox and task text container
    const contentDiv = document.createElement("div");
    contentDiv.className = "todo-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `Mark "${todo.text}" as ${todo.completed ? "active" : "completed"}`);

    const textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = todo.text;

    contentDiv.appendChild(checkbox);
    contentDiv.appendChild(textSpan);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = "&times;";
    deleteBtn.title = "Delete task";
    deleteBtn.setAttribute("aria-label", `Delete task "${todo.text}"`);

    li.appendChild(contentDiv);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });
}

// Add a new task
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const newTodo = {
    id: Date.now(),
    text: trimmed,
    completed: false
  };

  todos.unshift(newTodo);
  saveTodos();
  render();
}

// Toggle completion status of a task
function toggleTodo(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, completed: !todo.completed };
    }
    return todo;
  });
  saveTodos();
  render();
}

// Delete a task by ID
function deleteTodo(id) {
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  render();
}

// Clear all completed tasks
function clearCompleted() {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  render();
}

// --- Event Listeners ---

// Form submission (Add Task)
todoForm.addEventListener("submit", event => {
  event.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

// Click delegation on the task list (Toggle Complete & Delete)
todoList.addEventListener("click", event => {
  const itemElement = event.target.closest(".todo-item");
  if (!itemElement) return;

  const id = Number(itemElement.dataset.id);

  if (event.target.classList.contains("delete-btn")) {
    deleteTodo(id);
  } else if (
    event.target.classList.contains("todo-checkbox") || 
    event.target.classList.contains("todo-content") ||
    event.target.classList.contains("todo-text")
  ) {
    toggleTodo(id);
  }
});

// Filter button clicks (All / Active / Completed)
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Clear Completed button click
clearCompletedBtn.addEventListener("click", () => {
  clearCompleted();
});

// Initial render on page load
render();
