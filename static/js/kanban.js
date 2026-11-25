// Канбан: загрузка, добавление, перемещение, удаление задач.
// Данные живут только в памяти сервера — пропадают после перезапуска.
(function () {
    "use strict";

    const COLUMNS = ["todo", "doing", "done"];

    document.addEventListener("DOMContentLoaded", function () {
        const form = document.getElementById("addTaskForm");
        const input = document.getElementById("taskTitle");
        const errorEl = document.getElementById("formError");
        const board = document.getElementById("kanbanBoard");
        if (!form || !board) return;

        const lists = {
            todo: board.querySelector('[data-list="todo"]'),
            doing: board.querySelector('[data-list="doing"]'),
            done: board.querySelector('[data-list="done"]'),
        };
        const counts = {
            todo: board.querySelector('[data-count="todo"]'),
            doing: board.querySelector('[data-count="doing"]'),
            done: board.querySelector('[data-count="done"]'),
        };

        let draggedId = null;

        function showError(message) {
            if (!errorEl) return;
            errorEl.textContent = message;
            errorEl.hidden = false;
        }

        function clearError() {
            if (!errorEl) return;
            errorEl.textContent = "";
            errorEl.hidden = true;
        }

        function updateCounts() {
            COLUMNS.forEach(function (col) {
                if (counts[col] && lists[col]) {
                    counts[col].textContent = String(lists[col].children.length);
                }
            });
        }

        function makeCard(task) {
            const li = document.createElement("li");
            li.className = "task-card";
            li.draggable = true;
            li.dataset.id = task.id;
            li.dataset.column = task.column;

            const title = document.createElement("div");
            title.className = "task-title";
            title.textContent = task.title;

            const actions = document.createElement("div");
            actions.className = "task-actions";

            // Кнопка «влево»
            if (task.column !== "todo") {
                const left = document.createElement("button");
                left.type = "button";
                left.textContent = "←";
                left.title = "Переместить влево";
                left.addEventListener("click", function () {
                    const idx = COLUMNS.indexOf(task.column);
                    if (idx > 0) moveTask(task.id, COLUMNS[idx - 1]);
                });
                actions.appendChild(left);
            }

            // Кнопка «вправо»
            if (task.column !== "done") {
                const right = document.createElement("button");
                right.type = "button";
                right.textContent = "→";
                right.title = "Переместить вправо";
                right.addEventListener("click", function () {
                    const idx = COLUMNS.indexOf(task.column);
                    if (idx < COLUMNS.length - 1) moveTask(task.id, COLUMNS[idx + 1]);
                });
                actions.appendChild(right);
            }

            // Удалить
            const del = document.createElement("button");
            del.type = "button";
            del.className = "delete-btn";
            del.textContent = "✕";
            del.title = "Удалить задачу";
            del.addEventListener("click", function () {
                deleteTask(task.id);
            });
            actions.appendChild(del);

            // Drag & drop
            li.addEventListener("dragstart", function (e) {
                draggedId = task.id;
                li.classList.add("dragging");
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(task.id));
                }
            });

            li.addEventListener("dragend", function () {
                draggedId = null;
                li.classList.remove("dragging");
            });

            li.appendChild(title);
            li.appendChild(actions);
            return li;
        }

        function renderBoard(data) {
            COLUMNS.forEach(function (col) {
                const list = lists[col];
                if (!list) return;
                list.innerHTML = "";
                (data[col] || []).forEach(function (task) {
                    // Убедимся, что поле column совпадает с колонкой
                    const t = Object.assign({}, task, { column: col });
                    list.appendChild(makeCard(t));
                });
            });
            updateCounts();
        }

        function fetchBoard() {
            clearError();
            fetch("/api/kanban")
                .then(function (r) {
                    if (!r.ok) throw new Error("Не удалось загрузить задачи");
                    return r.json();
                })
                .then(renderBoard)
                .catch(function (err) {
                    showError(err.message);
                });
        }

        function moveTask(id, column) {
            clearError();
            fetch("/api/kanban/" + id + "/move", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ column: column }),
            })
                .then(function (r) {
                    if (!r.ok) throw new Error("Не удалось переместить задачу");
                    return r.json();
                })
                .then(fetchBoard)
                .catch(function (err) {
                    showError(err.message);
                });
        }

        function deleteTask(id) {
            clearError();
            fetch("/api/kanban/" + id, { method: "DELETE" })
                .then(function (r) {
                    if (!r.ok) throw new Error("Не удалось удалить задачу");
                    return r.json();
                })
                .then(fetchBoard)
                .catch(function (err) {
                    showError(err.message);
                });
        }

        // Добавление задачи
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            clearError();
            const title = (input.value || "").trim();
            if (!title) {
                showError("Введите название задачи");
                return;
            }
            fetch("/api/kanban", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title }),
            })
                .then(function (r) {
                    return r.json().then(function (body) {
                        if (!r.ok) throw new Error(body.error || "Не удалось добавить задачу");
                        return body;
                    });
                })
                .then(function () {
                    input.value = "";
                    input.focus();
                    return fetchBoard();
                })
                .catch(function (err) {
                    showError(err.message);
                });
        });

        // Дроп-зоны на колонках
        COLUMNS.forEach(function (col) {
            const list = lists[col];
            if (!list) return;

            list.addEventListener("dragover", function (e) {
                e.preventDefault();
                if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                list.classList.add("drag-over");
            });

            list.addEventListener("dragleave", function () {
                list.classList.remove("drag-over");
            });

            list.addEventListener("drop", function (e) {
                e.preventDefault();
                list.classList.remove("drag-over");
                let id = draggedId;
                if (id === null && e.dataTransfer) {
                    const raw = e.dataTransfer.getData("text/plain");
                    if (raw) id = Number(raw);
                }
                if (id === null || id === undefined || isNaN(id)) return;
                const card = list.querySelector('.task-card[data-id="' + id + '"]');
                const currentColumn = card ? card.dataset.column : null;
                if (currentColumn === col) return;
                moveTask(id, col);
            });
        });

        fetchBoard();
    });
})();