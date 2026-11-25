// Питомец Кодик: загрузка состояния и начисление XP.
// Данные хранятся в памяти сервера — обнуляются после перезапуска.
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const nameEl = document.getElementById("petName");
        const moodEl = document.getElementById("petMood");
        const levelEl = document.getElementById("petLevel");
        const xpText = document.getElementById("petXpText");
        const xpBar = document.getElementById("xpBar");
        const xpFill = document.getElementById("xpBarFill");
        const avatar = document.getElementById("petAvatar");
        const awardMessage = document.getElementById("awardMessage");
        const awardButtons = Array.from(document.querySelectorAll(".award-buttons button"));
        if (!nameEl || !levelEl || !xpText || !xpBar || !xpFill) return;

        function avatarForLevel(level) {
            if (level >= 5) return "🦊";
            if (level >= 4) return "🐼";
            if (level >= 3) return "🐧";
            if (level >= 2) return "🐤";
            return "🐣";
        }

        function render(pet) {
            nameEl.textContent = pet.name;
            if (moodEl) moodEl.textContent = pet.mood;
            levelEl.textContent = String(pet.level);
            xpText.textContent = pet.xp + " / " + pet.xp_needed;

            const pct = pet.xp_needed > 0
                ? Math.min(100, Math.round((pet.xp / pet.xp_needed) * 100))
                : 0;
            xpFill.style.width = pct + "%";
            xpBar.setAttribute("aria-valuenow", String(pct));
            xpBar.setAttribute("aria-valuemax", "100");

            if (avatar) avatar.textContent = avatarForLevel(pet.level);
        }

        function showMessage(text) {
            if (!awardMessage) return;
            awardMessage.textContent = text;
            awardMessage.hidden = false;
        }

        function loadPet() {
            fetch("/api/pet")
                .then(function (r) {
                    if (!r.ok) throw new Error("Не удалось загрузить питомца");
                    return r.json();
                })
                .then(render)
                .catch(function (err) {
                    showMessage(err.message);
                });
        }

        awardButtons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                const amount = Number(btn.dataset.xp) || 10;
                btn.disabled = true;
                fetch("/api/pet/award", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ xp: amount }),
                })
                    .then(function (r) {
                        return r.json().then(function (body) {
                            if (!r.ok) throw new Error(body.error || "Не удалось начислить XP");
                            return body;
                        });
                    })
                    .then(function (data) {
                        render(data.pet);
                        if (data.leveled_up) {
                            showMessage("🎉 Новый уровень! Кодик доволен.");
                        } else {
                            showMessage("+" + amount + " XP. Кодик благодарит за учёбу!");
                        }
                    })
                    .catch(function (err) {
                        showMessage(err.message);
                    })
                    .finally(function () {
                        btn.disabled = false;
                    });
            });
        });

        loadPet();
    });
})();