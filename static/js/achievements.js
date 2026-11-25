// Достижения: рендер списка + хуки на таймер, канбан и кнопки уроков.
// Скрипт подключается на всех страницах через base.html.
(function () {
    "use strict";

    // ------------------------------------------------------------------
    // Отправка события разблокировки на сервер.
    // Сервер сам решает, выдавать ли опыт: если достижение уже открыто,
    // вернёт { already: true, xp_awarded: 0 }.
    // ------------------------------------------------------------------
    function trigger(eventName) {
        return fetch("/api/achievements/trigger", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: eventName }),
        })
            .then(function (r) {
                return r.json().then(function (body) {
                    return { ok: r.ok, body: body };
                });
            })
            .catch(function () {
                return { ok: false, body: null };
            });
    }

    // ------------------------------------------------------------------
    // Рендер страницы /achievements.
    // ------------------------------------------------------------------
    function renderList(container, achievements) {
        container.innerHTML = "";

        if (!achievements.length) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "Пока нет достижений для отображения.";
            container.appendChild(empty);
            return;
        }

        achievements.forEach(function (ach) {
            const card = document.createElement("article");
            card.className = "achievement-card" + (ach.unlocked ? "" : " is-locked");

            const badge = document.createElement("div");
            badge.className = "achievement-badge";
            badge.setAttribute("aria-hidden", "true");
            badge.textContent = ach.unlocked ? ach.icon : "🔒";

            const body = document.createElement("div");
            body.className = "achievement-body";

            const title = document.createElement("h2");
            title.className = "achievement-title";
            title.textContent = ach.title;

            const desc = document.createElement("p");
            desc.className = "achievement-desc";
            desc.textContent = ach.description;

            const meta = document.createElement("div");
            meta.className = "achievement-meta";

            const status = document.createElement("span");
            status.className =
                "achievement-status " + (ach.unlocked ? "unlocked" : "locked");
            status.textContent = ach.unlocked ? "Открыто" : "Закрыто";

            const xp = document.createElement("span");
            xp.className = "achievement-xp";
            xp.textContent = "+" + ach.reward_xp + " XP";

            meta.appendChild(status);
            meta.appendChild(xp);

            if (ach.unlocked && ach.unlocked_at) {
                const date = document.createElement("span");
                date.className = "achievement-date";
                date.textContent = "· " + ach.unlocked_at;
                meta.appendChild(date);
            }

            body.appendChild(title);
            body.appendChild(desc);
            body.appendChild(meta);

            card.appendChild(badge);
            card.appendChild(body);
            container.appendChild(card);
        });
    }

    function loadAchievementsPage(container) {
        fetch("/api/achievements")
            .then(function (r) {
                if (!r.ok) throw new Error("Не удалось загрузить достижения");
                return r.json();
            })
            .then(function (data) {
                renderList(container, data);
            })
            .catch(function (err) {
                container.innerHTML = "";
                const p = document.createElement("p");
                p.className = "form-error";
                p.textContent = err.message;
                container.appendChild(p);
            });
    }

    // ------------------------------------------------------------------
    // Внедрение кнопок «Завершить урок» в карточки уроков (страница /courses).
    // Кнопка добавляется только если на странице есть details.lesson.
    // ------------------------------------------------------------------
    function injectLessonButtons(alreadyUnlocked) {
        const lessons = document.querySelectorAll("details.lesson");
        if (!lessons.length) return;

        lessons.forEach(function (details) {
            if (details.querySelector(".lesson-complete-btn")) return;
            const body = details.querySelector(".lesson-body");
            if (!body) return;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-secondary lesson-complete-btn";
            btn.style.marginTop = "10px";

            if (alreadyUnlocked) {
                btn.textContent = "✓ Достижение «Первый шаг» уже получено";
                btn.disabled = true;
            } else {
                btn.textContent = "✓ Завершить урок";
                btn.addEventListener("click", function () {
                    btn.disabled = true;
                    btn.textContent = "✓ Урок отмечен";
                    trigger("lesson").then(function (result) {
                        if (result.ok && result.body && result.body.already) {
                            // Достижение уже было открыто ранее — не дублируем опыт.
                            return;
                        }
                        // Первое завершение: помечаем остальные уроки как уже полученные.
                        document
                            .querySelectorAll(".lesson-complete-btn")
                            .forEach(function (other) {
                                other.disabled = true;
                                if (other !== btn) {
                                    other.textContent =
                                        "✓ Достижение «Первый шаг» уже получено";
                                }
                            });
                    });
                });
            }

            body.appendChild(btn);
        });
    }

    // ------------------------------------------------------------------
    // Таймер: ждём, когда #timerStatus станет «Время вышло…».
    // ------------------------------------------------------------------
    function setupTimerHook(alreadyUnlocked) {
        const statusEl = document.getElementById("timerStatus");
        if (!statusEl || alreadyUnlocked) return;

        let fired = false;
        const observer = new MutationObserver(function () {
            if (fired) return;
            const text = (statusEl.textContent || "").toLowerCase();
            if (text.indexOf("время вышло") !== -1) {
                fired = true;
                trigger("focus");
            }
        });

        observer.observe(statusEl, {
            childList: true,
            characterData: true,
            subtree: true,
        });
    }

    // ------------------------------------------------------------------
    // Канбан: ждём появления первой карточки в колонке «Готово».
    // ------------------------------------------------------------------
    function setupKanbanHook(alreadyUnlocked) {
        const doneList = document.querySelector('[data-list="done"]');
        if (!doneList || alreadyUnlocked) return;

        let fired = false;

        function check() {
            if (fired) return;
            if (doneList.children.length > 0) {
                fired = true;
                trigger("task");
            }
        }

        const observer = new MutationObserver(check);
        observer.observe(doneList, { childList: true });

        // Если карточки уже отрисованы на момент установки хука.
        check();
    }

    // ------------------------------------------------------------------
    // Общая инициализация на любой странице.
    // ------------------------------------------------------------------
    document.addEventListener("DOMContentLoaded", function () {
        const listContainer = document.getElementById("achievementList");

        // Всегда загружаем состояние, чтобы знать, что уже открыто.
        fetch("/api/achievements")
            .then(function (r) {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            })
            .then(function (list) {
                if (listContainer) {
                    renderList(listContainer, list);
                }
                const unlocked = {};
                list.forEach(function (ach) {
                    if (ach.unlocked) unlocked[ach.key] = true;
                });
                injectLessonButtons(Boolean(unlocked["first_lesson"]));
                setupTimerHook(Boolean(unlocked["focus_session"]));
                setupKanbanHook(Boolean(unlocked["first_task"]));
            })
            .catch(function () {
                // Если API недоступен, всё равно вставляем кнопки и хуки —
                // сервер сам защитит от повторной выдачи опыта.
                if (listContainer) {
                    listContainer.innerHTML = "";
                    const p = document.createElement("p");
                    p.className = "form-error";
                    p.textContent = "Не удалось загрузить достижения.";
                    listContainer.appendChild(p);
                }
                injectLessonButtons(false);
                setupTimerHook(false);
                setupKanbanHook(false);
            });
    });
})();