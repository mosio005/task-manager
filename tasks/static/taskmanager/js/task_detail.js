// ========================================
// Task Detail
// ========================================

const TASK_ID = JSON.parse(document.getElementById("task-id").textContent);

const CURRENT_USER_ID = sessionStorage.getItem("user_id");

// ========================================
// DOM Elements
// ========================================

// Task elements
const taskLoading = document.getElementById("task-loading");
const taskContent = document.getElementById("task-content");
const taskMessage = document.getElementById("task-message");

const detailTitle = document.getElementById("detail-title");
const detailDescription = document.getElementById("detail-description");
const detailStatus = document.getElementById("detail-status");
const detailPriority = document.getElementById("detail-priority");
const detailDueDate = document.getElementById("detail-due-date");
const detailCreatedAt = document.getElementById("detail-created-at");

const editTaskButton = document.getElementById("edit-task-button");
const deleteTaskButton = document.getElementById("delete-task-button");

// Edit form elements
const editTaskSection = document.getElementById("edit-task-section");
const editTaskForm = document.getElementById("edit-task-form");

const editTitle = document.getElementById("edit-title");
const editDescription = document.getElementById("edit-description");
const editStatus = document.getElementById("edit-status");
const editPriority = document.getElementById("edit-priority");
const editDueDate = document.getElementById("edit-due-date");

const cancelEditButton = document.getElementById("cancel-edit-button");

// Comment elements
const createCommentForm = document.getElementById("create-comment-form");
const commentText = document.getElementById("comment-text");
const commentMessage = document.getElementById("comment-message");
const commentsList = document.getElementById("comments-list");

// History elements
const historyLoading = document.getElementById("history-loading");
const historyMessage = document.getElementById("history-message");
const historyList = document.getElementById("history-list");

// ========================================
// Helper Functions
// ========================================

function showMessage(element, message, type = "error") {
  element.textContent = message;
  element.className = `message ${type}`;
}

function clearMessage(element) {
  element.textContent = "";
  element.className = "message";
}

async function getResponseData(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}

// ========================================
// Load Task
// ========================================

async function loadTask() {
  taskLoading.hidden = false;
  taskContent.hidden = true;
  clearMessage(taskMessage);

  try {
    const response = await apiFetch(`/api/tasks/tasks/${TASK_ID}/`);
    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || "Failed to load task.");
    }

    displayTask(data);

    taskContent.hidden = false;
  } catch (error) {
    showMessage(taskMessage, error.message);
  } finally {
    taskLoading.hidden = true;
  }
}

// ========================================
// Display Task
// ========================================

function displayTask(task) {
  detailTitle.textContent = task.title;
  detailDescription.textContent = task.description || "No description";

  detailStatus.textContent = `Status: ${task.status}`;
  detailPriority.textContent = `Priority: ${task.priority}`;

  detailDueDate.textContent = task.due_date
    ? `Due Date: ${task.due_date}`
    : "No due date";

  detailCreatedAt.textContent = `Created At: ${new Date(task.created_at).toLocaleString()}`;

  fillEditForm(task);

  // Completed tasks cannot be edited
  const isDone = task.status === "done";

  editTaskButton.hidden = isDone;
  deleteTaskButton.hidden = isDone;
}

// ========================================
// Fill Edit Form
// ========================================

function fillEditForm(task) {
  editTitle.value = task.title;
  editDescription.value = task.description || "";
  editStatus.value = task.status;
  editPriority.value = task.priority;
  editDueDate.value = task.due_date || "";
}

// ========================================
// Edit Task
// ========================================

editTaskButton.addEventListener("click", () => {
  editTaskSection.hidden = false;
});

cancelEditButton.addEventListener("click", () => {
  editTaskSection.hidden = true;
});

editTaskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    title: editTitle.value,
    description: editDescription.value,
    status: editStatus.value,
    priority: editPriority.value,
    due_date: editDueDate.value || null,
  };

  try {
    const response = await apiFetch(`/api/tasks/tasks/${TASK_ID}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || JSON.stringify(data));
    }

    showMessage(taskMessage, "Task updated successfully.", "success");

    editTaskSection.hidden = true;

    await loadTask();
    await loadTaskHistory();
  } catch (error) {
    showMessage(taskMessage, error.message);
  }
});

// ========================================
// Delete Task
// ========================================

deleteTaskButton.addEventListener("click", async () => {
  const confirmed = confirm("Are you sure you want to delete this task?");

  if (!confirmed) {
    return;
  }

  try {
    const response = await apiFetch(`/api/tasks/tasks/${TASK_ID}/`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await getResponseData(response);

      throw new Error(data.detail || "Failed to delete task.");
    }

    alert("Task deleted successfully.");

    window.location.href = "/api/tasks/";
  } catch (error) {
    showMessage(taskMessage, error.message);
  }
});

// ========================================
// Load Comments
// ========================================

async function loadComments() {
  commentsList.textContent = "Loading comments...";

  try {
    const response = await apiFetch("/api/tasks/comments/");

    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || "Failed to load comments.");
    }

    renderComments(data);
  } catch (error) {
    commentsList.textContent = error.message;
  }
}

// ========================================
// Render Comments
// ========================================

function renderComments(comments) {
  commentsList.innerHTML = "";

  if (!comments.length) {
    commentsList.textContent = "No comments yet.";
    return;
  }

  comments.forEach((comment) => {
    const commentCard = document.createElement("div");
    commentCard.className = "comment-card";

    const commentTextElement = document.createElement("p");
    commentTextElement.textContent = comment.text;

    const commentDate = document.createElement("small");
    commentDate.textContent = new Date(comment.created_at).toLocaleString();

    commentCard.append(commentTextElement, commentDate);

    const isOwner =
      CURRENT_USER_ID !== null &&
      String(comment.user) === String(CURRENT_USER_ID);

    if (isOwner) {
      const editButton = document.createElement("button");
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        editComment(comment);
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        deleteComment(comment.id);
      });

      commentCard.append(editButton, deleteButton);
    }

    commentsList.appendChild(commentCard);
  });
}

// ========================================
// Create Comment
// ========================================

createCommentForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearMessage(commentMessage);

  const payload = {
    task_id: TASK_ID,
    text: commentText.value,
  };

  try {
    const response = await apiFetch("/api/tasks/comments/", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || JSON.stringify(data));
    }

    commentText.value = "";

    showMessage(commentMessage, "Comment added successfully.", "success");

    await loadComments();
  } catch (error) {
    showMessage(commentMessage, error.message);
  }
});

// ========================================
// Edit Comment
// ========================================

async function editComment(comment) {
  const newText = prompt("Edit your comment:", comment.text);

  if (newText === null || !newText.trim()) {
    return;
  }

  try {
    const response = await apiFetch(`/api/tasks/comments/${comment.id}/`, {
      method: "PATCH",
      body: JSON.stringify({
        text: newText.trim(),
      }),
    });

    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || "Failed to edit comment.");
    }

    await loadComments();
  } catch (error) {
    showMessage(commentMessage, error.message);
  }
}

// ========================================
// Delete Comment
// ========================================

async function deleteComment(commentId) {
  const confirmed = confirm("Are you sure you want to delete this comment?");

  if (!confirmed) {
    return;
  }

  try {
    const response = await apiFetch(`/api/tasks/comments/${commentId}/`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await getResponseData(response);

      throw new Error(data.detail || "Failed to delete comment.");
    }

    await loadComments();
  } catch (error) {
    showMessage(commentMessage, error.message);
  }
}

// ========================================
// Task Status History
// ========================================

async function loadTaskHistory() {
  historyLoading.hidden = false;
  historyList.innerHTML = "";
  clearMessage(historyMessage);

  try {
    const response = await apiFetch(
      `/api/tasks/tasks/${TASK_ID}/task_status_history/`,
    );

    const data = await getResponseData(response);

    if (!response.ok) {
      throw new Error(data.detail || "Failed to load task history.");
    }

    renderTaskHistory(data);
  } catch (error) {
    showMessage(historyMessage, error.message);
  } finally {
    historyLoading.hidden = true;
  }
}

// ========================================
// Render Task Status History
// ========================================

function renderTaskHistory(history) {
  historyList.innerHTML = "";

  if (!history.length) {
    historyList.textContent = "No status history available.";
    return;
  }

  history.forEach((item) => {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";

    const transition = document.createElement("p");

    transition.textContent = `${item.old_status} → ${item.new_status}`;

    const user = document.createElement("small");

    user.textContent = `Changed by: ${item.user_name}`;

    const date = document.createElement("small");

    date.textContent = new Date(item.changed_at).toLocaleString();

    historyItem.append(transition, user, date);

    historyList.appendChild(historyItem);
  });
}

// ========================================
// Initial Calls
// ========================================

loadTask();
loadComments();
loadTaskHistory();
