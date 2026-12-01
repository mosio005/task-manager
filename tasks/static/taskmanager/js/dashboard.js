document.addEventListener("DOMContentLoaded", () => {
  const taskList = document.getElementById("task-list");
  const taskListMessage = document.getElementById("task-list-message");

  const searchInput = document.getElementById("task-search-input");
  const clearSearchButton = document.getElementById("clear-search-button");

  const priorityFilter = document.getElementById("priority-filter");
  const expirationFilter = document.getElementById("expiration-filter");
  const orderingFilter = document.getElementById("ordering-filter");

  const statusFilters = document.querySelectorAll(".status-filter");
  const clearFiltersButton = document.getElementById("clear-filters-button");
  const activeFilters = document.getElementById("active-filters");

  const refreshButton = document.getElementById("refresh-tasks-button");

  const createTaskSection = document.getElementById("create-task-section");
  const toggleCreateTaskButton = document.getElementById(
    "toggle-create-task-button",
  );
  const cancelCreateTaskButton = document.getElementById(
    "cancel-create-task-button",
  );
  const cancelCreateTaskButtonBottom = document.getElementById(
    "cancel-create-task-button-bottom",
  );

  const createTaskForm = document.getElementById("create-task-form");
  const createTaskMessage = document.getElementById("create-task-message");
  const createTaskButton = document.getElementById("create-task-button");

  let searchTimeout = null;

  // -----------------------------
  // Messages
  // -----------------------------

  function showMessage(element, message, type = "error") {
    element.textContent = message;
    element.className = `message ${type}`;
  }

  function clearMessage(element) {
    element.textContent = "";
    element.className = "message";
  }

  function formatErrors(data) {
    if (typeof data === "string") {
      return data;
    }

    if (!data || typeof data !== "object") {
      return "Something went wrong.";
    }

    return Object.entries(data)
      .map(([field, errors]) => {
        const errorText = Array.isArray(errors)
          ? errors.join(", ")
          : String(errors);

        return `${field}: ${errorText}`;
      })
      .join("\n");
  }

  // -----------------------------
  // Create Task Panel
  // -----------------------------

  function openCreateTaskForm() {
    createTaskSection.classList.remove("hidden");

    createTaskSection.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    document.getElementById("task-title").focus();
  }

  function closeCreateTaskForm() {
    createTaskSection.classList.add("hidden");
    createTaskForm.reset();
    clearMessage(createTaskMessage);
  }

  toggleCreateTaskButton.addEventListener("click", () => {
    if (createTaskSection.classList.contains("hidden")) {
      openCreateTaskForm();
    } else {
      closeCreateTaskForm();
    }
  });

  cancelCreateTaskButton.addEventListener("click", closeCreateTaskForm);
  cancelCreateTaskButtonBottom.addEventListener("click", closeCreateTaskForm);

  // -----------------------------
  // Filters and Search
  // -----------------------------

  function getSelectedStatuses() {
    return Array.from(statusFilters)
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => checkbox.value);
  }

  function buildQueryParams() {
    const params = new URLSearchParams();

    const search = searchInput.value.trim();
    const statuses = getSelectedStatuses();
    const priority = priorityFilter.value;
    const expiration = expirationFilter.value;
    const ordering = orderingFilter.value;

    if (search) {
      params.append("search", search);
    }

    if (statuses.length > 0) {
      params.append("status", statuses.join(","));
    }

    if (priority) {
      params.append("priority", priority);
    }

    if (expiration !== "") {
      params.append("is_expired", expiration);
    }

    if (ordering) {
      params.append("ordering", ordering);
    }

    return params;
  }

  function renderActiveFilters() {
    activeFilters.innerHTML = "";

    const statuses = getSelectedStatuses();
    const priority = priorityFilter.value;
    const expiration = expirationFilter.value;
    const search = searchInput.value.trim();

    const filters = [];

    statuses.forEach((status) => {
      filters.push({
        label: status.replace("_", " "),
        type: "status",
        value: status,
      });
    });

    if (priority) {
      filters.push({
        label: `Priority: ${priority}`,
        type: "priority",
      });
    }

    if (expiration !== "") {
      filters.push({
        label: expiration === "true" ? "Expired" : "Not expired",
        type: "expiration",
      });
    }

    if (search) {
      filters.push({
        label: `Search: ${search}`,
        type: "search",
      });
    }

    filters.forEach((filter) => {
      const chip = document.createElement("span");
      chip.className = "filter-chip";

      const label = document.createElement("span");
      label.textContent = filter.label;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.textContent = "×";
      removeButton.setAttribute("aria-label", "Remove filter");

      removeButton.addEventListener("click", () => {
        if (filter.type === "status") {
          const checkbox = Array.from(statusFilters).find(
            (item) => item.value === filter.value,
          );

          if (checkbox) {
            checkbox.checked = false;
          }
        }

        if (filter.type === "priority") {
          priorityFilter.value = "";
        }

        if (filter.type === "expiration") {
          expirationFilter.value = "";
        }

        if (filter.type === "search") {
          searchInput.value = "";
        }

        loadTasks();
      });

      chip.append(label, removeButton);
      activeFilters.appendChild(chip);
    });
  }

  function clearAllFilters() {
    statusFilters.forEach((checkbox) => {
      checkbox.checked = false;
    });

    priorityFilter.value = "";
    expirationFilter.value = "";
    searchInput.value = "";

    loadTasks();
  }

  statusFilters.forEach((checkbox) => {
    checkbox.addEventListener("change", loadTasks);
  });

  priorityFilter.addEventListener("change", loadTasks);
  expirationFilter.addEventListener("change", loadTasks);
  orderingFilter.addEventListener("change", loadTasks);

  clearFiltersButton.addEventListener("click", clearAllFilters);

  clearSearchButton.addEventListener("click", () => {
    searchInput.value = "";
    loadTasks();
  });

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(() => {
      loadTasks();
    }, 400);
  });

  // -----------------------------
  // Task Helpers
  // -----------------------------

  function formatDate(dateValue) {
    if (!dateValue) {
      return "No due date";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString();
  }

  function getStatusLabel(status) {
    const labels = {
      todo: "To do",
      in_progress: "In progress",
      done: "Completed",
    };

    return labels[status] || status;
  }

  // -----------------------------
  // Render Tasks
  // -----------------------------

  function renderTasks(tasks) {
    taskList.innerHTML = "";

    if (!tasks || tasks.length === 0) {
      const emptyState = document.createElement("div");
      emptyState.className = "empty-state";

      const icon = document.createElement("div");
      icon.className = "empty-state-icon";
      icon.textContent = "✦";

      const title = document.createElement("h3");
      title.textContent = "No tasks found";

      const description = document.createElement("p");
      description.textContent =
        "Try changing your filters or create a new task.";

      emptyState.append(icon, title, description);
      taskList.appendChild(emptyState);

      return;
    }

    tasks.forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";

      const top = document.createElement("div");
      top.className = "task-card-top";

      const title = document.createElement("h3");
      title.textContent = task.title;

      const status = document.createElement("span");
      status.className = `task-status status-${task.status}`;
      status.textContent = getStatusLabel(task.status);

      top.append(title, status);

      const description = document.createElement("p");
      description.className = "task-description";
      description.textContent = task.description || "No description provided.";

      const meta = document.createElement("div");
      meta.className = "task-meta";

      const priority = document.createElement("span");
      priority.className = `task-priority priority-${task.priority}`;
      priority.textContent = `Priority: ${task.priority}`;

      const dueDate = document.createElement("span");
      dueDate.className = "task-due-date";
      dueDate.textContent = `Due: ${formatDate(task.due_date)}`;

      meta.append(priority, dueDate);

      const link = document.createElement("a");
      link.className = "task-detail-link";
      link.href = `/api/tasks/detail/${task.id}/`;
      link.textContent = "View details →";

      card.append(top, description, meta, link);
      taskList.appendChild(card);
    });
  }

  // -----------------------------
  // Load Tasks
  // -----------------------------

  async function loadTasks() {
    clearMessage(taskListMessage);

    taskList.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p>Loading tasks...</p>
            </div>
        `;

    renderActiveFilters();

    try {
      const params = buildQueryParams();
      const queryString = params.toString();

      const endpoint = queryString
        ? `/api/tasks/tasks/?${queryString}`
        : "/api/tasks/tasks/";

      const response = await apiFetch(endpoint);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(formatErrors(data));
      }

      const tasks = Array.isArray(data) ? data : data.results || [];

      renderTasks(tasks);
    } catch (error) {
      taskList.innerHTML = "";
      showMessage(taskListMessage, error.message);
    }
  }

  // -----------------------------
  // Create Task
  // -----------------------------

  createTaskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    clearMessage(createTaskMessage);

    createTaskButton.disabled = true;
    createTaskButton.textContent = "Creating...";

    const taskData = {
      title: document.getElementById("task-title").value.trim(),
      description: document.getElementById("task-description").value.trim(),
      priority: document.getElementById("task-priority").value,
      due_date: document.getElementById("task-due-date").value || null,
    };

    try {
      const response = await apiFetch("/api/tasks/tasks/", {
        method: "POST",
        body: JSON.stringify(taskData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(formatErrors(data));
      }

      showMessage(createTaskMessage, "Task created successfully.", "success");

      createTaskForm.reset();

      await loadTasks();

      setTimeout(() => {
        closeCreateTaskForm();
      }, 700);
    } catch (error) {
      showMessage(createTaskMessage, error.message);
    } finally {
      createTaskButton.disabled = false;
      createTaskButton.textContent = "Create Task";
    }
  });

  // -----------------------------
  // Refresh
  // -----------------------------

  refreshButton.addEventListener("click", loadTasks);

  // Initial Load
  loadTasks();
});
