const STORAGE_KEY = "taskflow_tasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

let currentFilter = "all";
let editingTaskId = null;

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");
const filters = document.getElementById("filters");
const clearCompleted = document.getElementById("clearCompleted");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");
const remainingText = document.getElementById("remainingText");
const today = document.getElementById("today");


function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


function updateDate() {
    const currentDate = new Date();

    today.textContent = currentDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function getFilteredTasks() {

    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}


function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const active = total - completed;

    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;

    remainingText.textContent =
        `${active} ${active === 1 ? "task" : "tasks"} remaining`;
}


function createTaskElement(task) {

    const listItem = document.createElement("li");

    listItem.className = "todo-item";

    if (task.completed) {
        listItem.classList.add("completed");
    }

    listItem.dataset.id = task.id;


    const checkButton = document.createElement("button");

    checkButton.className = "check-btn";

    checkButton.type = "button";

    checkButton.dataset.action = "toggle";

    checkButton.setAttribute(
        "aria-label",
        task.completed ? "Mark task active" : "Mark task completed"
    );


    if (editingTaskId === task.id) {

        const editInput = document.createElement("input");

        editInput.className = "edit-input";

        editInput.type = "text";

        editInput.value = task.text;

        editInput.maxLength = 100;

        editInput.dataset.action = "edit-input";

        listItem.appendChild(checkButton);

        listItem.appendChild(editInput);

        setTimeout(() => {
            editInput.focus();
            editInput.select();
        }, 0);

        return listItem;
    }


    const taskText = document.createElement("span");

    taskText.className = "todo-text";

    taskText.textContent = task.text;


    const actions = document.createElement("div");

    actions.className = "actions";


    const editButton = document.createElement("button");

    editButton.className = "action-btn";

    editButton.type = "button";

    editButton.textContent = "✎";

    editButton.title = "Edit task";

    editButton.dataset.action = "edit";


    const deleteButton = document.createElement("button");

    deleteButton.className = "action-btn delete";

    deleteButton.type = "button";

    deleteButton.textContent = "×";

    deleteButton.title = "Delete task";

    deleteButton.dataset.action = "delete";


    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    listItem.appendChild(checkButton);

    listItem.appendChild(taskText);

    listItem.appendChild(actions);


    return listItem;
}


function renderTasks() {

    todoList.innerHTML = "";

    const visibleTasks = getFilteredTasks();


    visibleTasks.forEach(task => {

        const taskElement = createTaskElement(task);

        todoList.appendChild(taskElement);

    });


    emptyState.style.display =
        visibleTasks.length === 0 ? "block" : "none";


    updateStats();
}


todoForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = todoInput.value.trim();


    if (text === "") {

        todoInput.focus();

        return;
    }


    const newTask = {

        id: Date.now(),

        text: text,

        completed: false

    };


    tasks.unshift(newTask);

    saveTasks();

    todoInput.value = "";

    currentFilter = "all";

    document.querySelectorAll(".filter").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );

    });


    renderTasks();

    todoInput.focus();
});


filters.addEventListener("click", function(event) {

    const clickedButton = event.target.closest(".filter");

    if (!clickedButton) {
        return;
    }


    currentFilter = clickedButton.dataset.filter;


    document.querySelectorAll(".filter").forEach(button => {

        button.classList.toggle(
            "active",
            button === clickedButton
        );

    });


    editingTaskId = null;

    renderTasks();
});


todoList.addEventListener("click", function(event) {

    const taskItem = event.target.closest(".todo-item");

    const actionButton = event.target.closest("[data-action]");


    if (!taskItem || !actionButton) {
        return;
    }


    const taskId = Number(taskItem.dataset.id);

    const task = tasks.find(item => item.id === taskId);


    if (!task) {
        return;
    }


    const action = actionButton.dataset.action;


    if (action === "toggle") {

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

    }


    if (action === "edit") {

        editingTaskId = taskId;

        renderTasks();

    }


    if (action === "delete") {

        tasks = tasks.filter(item => item.id !== taskId);

        editingTaskId = null;

        saveTasks();

        renderTasks();

    }

});


todoList.addEventListener("keydown", function(event) {

    if (!event.target.classList.contains("edit-input")) {
        return;
    }


    const taskItem = event.target.closest(".todo-item");

    const taskId = Number(taskItem.dataset.id);

    const task = tasks.find(item => item.id === taskId);


    if (!task) {
        return;
    }


    if (event.key === "Enter") {

        const updatedText = event.target.value.trim();


        if (updatedText !== "") {

            task.text = updatedText;

            saveTasks();

        }


        editingTaskId = null;

        renderTasks();

    }


    if (event.key === "Escape") {

        editingTaskId = null;

        renderTasks();

    }

});


todoList.addEventListener("focusout", function(event) {

    if (!event.target.classList.contains("edit-input")) {
        return;
    }


    const taskItem = event.target.closest(".todo-item");

    const taskId = Number(taskItem.dataset.id);

    const task = tasks.find(item => item.id === taskId);


    if (!task) {
        return;
    }


    const updatedText = event.target.value.trim();


    if (updatedText !== "") {

        task.text = updatedText;

        saveTasks();

    }


    editingTaskId = null;

    renderTasks();

});


clearCompleted.addEventListener("click", function() {

    tasks = tasks.filter(task => !task.completed);

    editingTaskId = null;

    saveTasks();

    renderTasks();

});


updateDate();

renderTasks();