// Select elements
const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('theme-toggle');

const totalCountEl = document.getElementById('total-count');
const activeCountEl = document.getElementById('active-count');
const completedCountEl = document.getElementById('completed-count');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let dragStartIndex = null;

// Theme initialization
if(localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️ Light Mode';
}

// Toggle dark mode
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if(document.body.classList.contains('dark-mode')) {
        themeToggle.textContent = '☀️ Light Mode';
        localStorage.setItem('theme', 'dark');
    } else {
        themeToggle.textContent = '🌙 Dark Mode';
        localStorage.setItem('theme', 'light');
    }
});

// Render tasks
function renderTasks(filter = 'all') {
    todoList.innerHTML = '';
    let total = 0, active = 0, completed = 0;

    todos.forEach((todo, index) => {
        if(filter === 'active' && todo.completed) return;
        if(filter === 'completed' && !todo.completed) return;

        total++;
        if(todo.completed) completed++; else active++;

        const li = document.createElement('li');
        li.textContent = todo.text;
        li.setAttribute('draggable', true);
        li.classList.add('added');
        if(todo.completed) li.classList.add('completed');

        // Complete task
        li.addEventListener('click', (e) => {
            if(e.target.tagName === 'BUTTON') return;
            todos[index].completed = !todos[index].completed;
            saveAndRender(filter);
        });

        // Drag-and-drop
        li.addEventListener('dragstart', () => {
            dragStartIndex = index;
            li.classList.add('dragging');
        });
        li.addEventListener('dragend', () => li.classList.remove('dragging'));
        li.addEventListener('dragover', e => e.preventDefault());
        li.addEventListener('drop', () => {
            const dragEndIndex = index;
            moveTask(dragStartIndex, dragEndIndex);
            saveAndRender(filter);
        });

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.className = 'delete-btn';
        editBtn.style.backgroundColor = '#38a169';
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const newText = prompt('Edit task:', todo.text);
            if(newText !== null && newText.trim() !== '') {
                todos[index].text = newText.trim();
                saveAndRender(filter);
            }
        });

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            todos.splice(index, 1);
            saveAndRender(filter);
        });

        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
    });

    // Update counters
    totalCountEl.textContent = `Total: ${todos.length}`;
    activeCountEl.textContent = `Active: ${todos.filter(t => !t.completed).length}`;
    completedCountEl.textContent = `Completed: ${todos.filter(t => t.completed).length}`;
}

// Move task
function moveTask(fromIndex, toIndex) {
    const [movedTask] = todos.splice(fromIndex, 1);
    todos.splice(toIndex, 0, movedTask);
}

// Save and render
function saveAndRender(filter='all') {
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTasks(filter);
}

// Add task
addBtn.addEventListener('click', () => {
    const taskText = input.value.trim();
    if(taskText === '') return alert('Please enter a task!');
    todos.push({ text: taskText, completed: false });
    input.value = '';
    saveAndRender(getActiveFilter());
});

// Enter key
input.addEventListener('keypress', (e) => { if(e.key === 'Enter') addBtn.click(); });

// Filters
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks(btn.dataset.filter);
    });
});

// Get active filter
function getActiveFilter() {
    const activeBtn = document.querySelector('.filter-btn.active');
    return activeBtn ? activeBtn.dataset.filter : 'all';
}

// Initial render
renderTasks(getActiveFilter());
