import { app } from "./view.js";
const taskInput = document.querySelector(".input-task");
const addButton = document.querySelector(".btn-add");
const taskCount = document.querySelector("#task-count");
let tasksStored = JSON.parse(localStorage.getItem("task") || "[]");
function save() {
    tasksStored = JSON.parse(localStorage.getItem("task") || "[]");
}
function updateCount() {
    const active = tasksStored.filter((t) => !t.done).length;
    taskCount.textContent = `${active} ${active === 1 ? "item" : "items"} left`;
}
function render() {
    app.renderAllTasks(tasksStored);
    updateCount();
    bindEvents();
}
function bindEvents() {
    const checkBtns = document.querySelectorAll(".task-check");
    checkBtns.forEach((btn) => {
        btn.addEventListener("click", function () {
            const id = Number(btn.dataset.id);
            tasksStored[id].done = !tasksStored[id].done;
            localStorage.setItem("task", JSON.stringify(tasksStored));
            save();
            render();
        });
    });
    const deleteBtns = document.querySelectorAll(".btn-delete");
    deleteBtns.forEach((btn) => {
        btn.addEventListener("click", function () {
            const id = Number(btn.dataset.id);
            tasksStored.splice(id, 1);
            localStorage.setItem("task", JSON.stringify(tasksStored));
            save();
            render();
        });
    });
}
addButton.addEventListener("click", function () {
    const inputedTask = taskInput.value.trim();
    if (!inputedTask)
        return alert("Please input a task");
    tasksStored.push({ taskName: inputedTask, done: false });
    localStorage.setItem("task", JSON.stringify(tasksStored));
    save();
    render();
    taskInput.value = "";
    taskInput.focus();
});
taskInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter")
        addButton.click();
});
render();
//# sourceMappingURL=controller.js.map