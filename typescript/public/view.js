class Tasks {
    constructor(tasksContainer) {
        this.tasksContainer = tasksContainer;
    }
    renderAllTasks(tasksArr) {
        this.tasksContainer.innerHTML = "";
        if (tasksArr.length === 0) {
            this.tasksContainer.innerHTML =
                '<p class="empty-state">No tasks yet. Add one above.</p>';
            return;
        }
        tasksArr.forEach((t, i) => {
            const html = `
        <div class="task ${t.done ? "task--done" : ""}">
          <button class="task-check" data-id=${i} aria-label="${t.done ? "Mark as undone" : "Mark as done"}">
            <span class="check-box">${t.done ? '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L6 11L13 4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""}</span>
          </button>
          <p class="task-text">${t.taskName}</p>
          <button class="btn btn-delete" data-id=${i} aria-label="Delete task">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M12 4v9a1 1 0 01-1 1H5a1 1 0 01-1-1V4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6 7v5M10 7v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      `;
            this.tasksContainer.insertAdjacentHTML("afterbegin", html);
        });
    }
}
export const tasksList = document.querySelector(".task-list");
export const app = new Tasks(tasksList);
//# sourceMappingURL=view.js.map