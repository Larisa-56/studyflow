// Фокус-таймер: старт, пауза, сброс, пресеты минут.
// Полностью локальный — состояние не сохраняется на сервере.
(function () {
    "use strict";

    const DEFAULT_MINUTES = 25;

    document.addEventListener("DOMContentLoaded", function () {
        const display = document.getElementById("timerDisplay");
        const status = document.getElementById("timerStatus");
        const startBtn = document.getElementById("startBtn");
        const pauseBtn = document.getElementById("pauseBtn");
        const resetBtn = document.getElementById("resetBtn");
        const presetButtons = Array.from(document.querySelectorAll(".preset"));
        if (!display || !startBtn || !pauseBtn || !resetBtn) return;

        let totalSeconds = DEFAULT_MINUTES * 60;
        let remaining = totalSeconds;
        let intervalId = null;
        let isRunning = false;

        function formatTime(sec) {
            const m = Math.floor(sec / 60);
            const s = sec % 60;
            return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
        }

        function render() {
            display.textContent = formatTime(remaining);
        }

        function setRunning(running) {
            isRunning = running;
            startBtn.disabled = running;
            pauseBtn.disabled = !running;
        }

        function setStatus(text) {
            if (status) status.textContent = text;
        }

        function stopInterval() {
            if (intervalId !== null) {
                clearInterval(intervalId);
                intervalId = null;
            }
        }

        function tick() {
            remaining -= 1;
            if (remaining <= 0) {
                remaining = 0;
                render();
                stopInterval();
                setRunning(false);
                setStatus("Время вышло — сделай перерыв ☕");
                return;
            }
            render();
        }

        function start() {
            if (isRunning) return;
            if (remaining <= 0) remaining = totalSeconds;
            setRunning(true);
            setStatus("Работаем…");
            intervalId = setInterval(tick, 1000);
        }

        function pause() {
            if (!isRunning) return;
            stopInterval();
            setRunning(false);
            setStatus("Пауза");
        }

        function reset() {
            stopInterval();
            remaining = totalSeconds;
            render();
            setRunning(false);
            setStatus("Готов к работе");
        }

        function setMinutes(minutes) {
            totalSeconds = minutes * 60;
            remaining = totalSeconds;
            render();
            stopInterval();
            setRunning(false);
            setStatus("Готов к работе: " + minutes + " мин");
            presetButtons.forEach(function (btn) {
                const m = Number(btn.dataset.minutes);
                btn.classList.toggle("is-active", m === minutes);
            });
        }

        startBtn.addEventListener("click", start);
        pauseBtn.addEventListener("click", pause);
        resetBtn.addEventListener("click", reset);

        presetButtons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                const m = Number(btn.dataset.minutes);
                if (!isNaN(m) && m > 0) setMinutes(m);
            });
        });

        render();
    });
})();