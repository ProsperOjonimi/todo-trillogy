import type { TaskObjects } from "./interfaces.js";
import { app } from "./view.js";

const taskInput = document.querySelector(".input-task") as HTMLInputElement;
const addButton = document.querySelector(".btn-add") as HTMLButtonElement;
const taskCount = document.querySelector("#task-count") as HTMLSpanElement;

let tasksStored: TaskObjects[] = JSON.parse(
  localStorage.getItem("task") || "[]"
);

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
  const checkBtns = document.querySelectorAll<HTMLButtonElement>(".task-check");
  checkBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = Number(btn.dataset.id);
      tasksStored[id]!.done = !tasksStored[id]!.done;
      localStorage.setItem("task", JSON.stringify(tasksStored));
      save();
      render();
    });
  });

  const deleteBtns = document.querySelectorAll<HTMLButtonElement>(".btn-delete");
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
  if (!inputedTask) return alert("Please input a task");
  tasksStored.push({ taskName: inputedTask, done: false });
  localStorage.setItem("task", JSON.stringify(tasksStored));
  save();
  render();
  taskInput.value = "";
  taskInput.focus();
});

taskInput.addEventListener("keydown", function (e: KeyboardEvent) {
  if (e.key === "Enter") addButton.click();
});

render();
