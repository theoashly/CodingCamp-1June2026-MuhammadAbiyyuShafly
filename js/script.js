let todos = JSON.parse(localStorage.getItem('todos')) || [];
let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [];
let username = localStorage.getItem('username') || 'Guest';
let timerInterval;
let durationInSeconds = 25 * 60; 
let isRunning = false;

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initUsername();
    renderTodos();
    renderLinks();
    updateTimerDisplay();
    document.getElementById('btn-start').addEventListener('click', startTimer);
    document.getElementById('btn-stop').addEventListener('click', stopTimer);
    document.getElementById('btn-reset').addEventListener('click', resetTimer);
    document.getElementById('btn-set-timer').addEventListener('click', changeDuration);
    document.getElementById('btn-add-todo').addEventListener('click', addTodo);
    document.getElementById('btn-add-link').addEventListener('click', addLink);
});

function initClock() {
    const updateClock = () => {
        const now = new Date();
        document.getElementById('clock').textContent = now.toLocaleTimeString('id-ID');
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('date').textContent = now.toLocaleDateString('en-US', options);
        const hours = now.getHours();
        let greeting = "Good Night";
        if (hours >= 5 && hours < 12) greeting = "Good Morning";
        else if (hours >= 12 && hours < 17) greeting = "Good Afternoon";
        else if (hours >= 17 && hours < 21) greeting = "Good Evening";
        document.getElementById('greeting').childNodes[0].textContent = `${greeting}, `;
    };
    setInterval(updateClock, 1000);
    updateClock();
}

function initUsername() {
    const nameSpan = document.getElementById('user-name');
    nameSpan.textContent = username;
    nameSpan.addEventListener('blur', () => {
        let newName = nameSpan.textContent.trim() || 'Guest';
        localStorage.setItem('username', newName);
        nameSpan.textContent = newName;
    });
}

function updateTimerDisplay() {
    const minutes = Math.floor(durationInSeconds / 60).toString().padStart(2, '0');
    const seconds = (durationInSeconds % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').textContent = `${minutes}:${seconds}`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timerInterval = setInterval(() => {
        if (durationInSeconds > 0) {
            durationInSeconds--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            alert("Time's up! Take a break.");
            resetTimer();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    isRunning = false;
}

function resetTimer() {
    stopTimer();
    const customMins = parseInt(document.getElementById('pomodoro-duration').value) || 25;
    durationInSeconds = customMins * 60;
    updateTimerDisplay();
}

function changeDuration() {
    const customMins = parseInt(document.getElementById('pomodoro-duration').value);
    if (customMins > 0 && customMins <= 60) {
        durationInSeconds = customMins * 60;
        updateTimerDisplay();
    }
}

function renderTodos() {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = '';
    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span class="${todo.done ? 'completed' : ''}" onclick="toggleTodo(${index})">${todo.text}</span>
            <div>
                <button onclick="editTodo(${index})">Edit</button>
                <button onclick="deleteTodo(${index})" style="background-color: var(--accent-color)">X</button>
            </div>
        `;
        todoList.appendChild(li);
    });
    localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
    const input = document.getElementById('todo-input');
    const text = input.value.trim();
    if (!text) return;
    const isDuplicate = todos.some(todo => todo.text.toLowerCase() === text.toLowerCase());
    if (isDuplicate) {
        alert("Task already exists!");
        return;
    }
    todos.push({ text, done: false });
    input.value = '';
    renderTodos();
}

function toggleTodo(index) {
    todos[index].done = !todos[index].done;
    renderTodos();
}

function editTodo(index) {
    const newText = prompt("Edit your task:", todos[index].text);
    if (newText !== null && newText.trim() !== "") {
        const isDuplicate = todos.some((todo, i) => i !== index && todo.text.toLowerCase() === newText.trim().toLowerCase());
        if (isDuplicate) {
            alert("This task already exists!");
            return;
        }
        todos[index].text = newText.trim();
        renderTodos();
    }
}

function deleteTodo(index) {
    todos.splice(index, 1);
    renderTodos();
}

function renderLinks() {
    const container = document.getElementById('links-container');
    container.innerHTML = '';
    quickLinks.forEach((link) => {
        const a = document.createElement('a');
        a.href = link.url;
        a.target = '_blank';
        a.className = 'link-btn';
        a.textContent = link.name;
        container.appendChild(a);
    });
    localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
}

function addLink() {
    const nameInput = document.getElementById('link-name');
    const urlInput = document.getElementById('link-url');
    const name = nameInput.value.trim();
    let url = urlInput.value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
    }
    quickLinks.push({ name, url });
    nameInput.value = '';
    urlInput.value = '';
    renderLinks();
}