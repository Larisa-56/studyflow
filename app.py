"""
Умный помощник для учебы — учебный проект на Flask.

ВАЖНО: все данные (канбан, питомец, достижения) хранятся в памяти процесса.
После перезапуска сервера они исчезают. Сохранение в SQLite
запланировано на следующем этапе.
"""
from datetime import datetime

from flask import Flask, render_template, jsonify, request

import content

app = Flask(__name__)

# --- Временное состояние в памяти (исчезает после перезапуска) ---
_kanban = {"todo": [], "doing": [], "done": []}
_kanban_next_id = 1

_pet = {
    "name": "Кодик",
    "level": 1,
    "xp": 0,
    "xp_needed": 100,
    "mood": "немного скучает",
}

_achievements = {
    ach["key"]: {"unlocked": False, "unlocked_at": None}
    for ach in content.ACHIEVEMENTS
}

ACHIEVEMENT_EVENTS = {ach["event"]: ach["key"] for ach in content.ACHIEVEMENTS}


def _update_pet_mood():
    ratio = _pet["xp"] / _pet["xp_needed"] if _pet["xp_needed"] else 0.0
    if ratio >= 0.8:
        _pet["mood"] = "сияет от счастья"
    elif ratio >= 0.4:
        _pet["mood"] = "доволен"
    else:
        _pet["mood"] = "немного скучает"


def _award_pet_xp(amount):
    """Начислить Кодику XP. Возвращает True, если уровень повысился."""
    _pet["xp"] += amount
    leveled_up = False
    while _pet["xp"] >= _pet["xp_needed"]:
        _pet["xp"] -= _pet["xp_needed"]
        _pet["level"] += 1
        _pet["xp_needed"] = int(_pet["xp_needed"] * 1.5)
        leveled_up = True
    _update_pet_mood()
    return leveled_up


_update_pet_mood()


# --- Страницы ---
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/courses")
def courses():
    return render_template("courses.html", courses=content.COURSES)


@app.route("/kanban")
def kanban_view():
    return render_template("kanban.html")


@app.route("/timer")
def timer_view():
    return render_template("timer.html")


@app.route("/pet")
def pet_view():
    return render_template("pet.html")


@app.route("/achievements")
def achievements_view():
    return render_template("achievements.html")


# --- API: канбан ---
@app.get("/api/kanban")
def api_kanban_list():
    return jsonify(_kanban)


@app.post("/api/kanban")
def api_kanban_add():
    global _kanban_next_id
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Название не может быть пустым"}), 400
    if len(title) > 200:
        return jsonify({"error": "Слишком длинное название (макс. 200 символов)"}), 400

    task = {"id": _kanban_next_id, "title": title, "column": "todo"}
    _kanban_next_id += 1
    _kanban["todo"].append(task)
    return jsonify(task), 201


@app.post("/api/kanban/<int:task_id>/move")
def api_kanban_move(task_id):
    data = request.get_json(silent=True) or {}
    target = data.get("column")
    if target not in ("todo", "doing", "done"):
        return jsonify({"error": "Неверная колонка"}), 400

    for col in _kanban.values():
        for i, t in enumerate(col):
            if t["id"] == task_id:
                task = col.pop(i)
                task["column"] = target
                _kanban[target].append(task)
                return jsonify(task)

    return jsonify({"error": "Задача не найдена"}), 404


@app.delete("/api/kanban/<int:task_id>")
def api_kanban_delete(task_id):
    for col in _kanban.values():
        for i, t in enumerate(col):
            if t["id"] == task_id:
                col.pop(i)
                return jsonify({"ok": True})
    return jsonify({"error": "Задача не найдена"}), 404


# --- API: питомец ---
@app.get("/api/pet")
def api_pet_get():
    _update_pet_mood()
    return jsonify(_pet)


@app.post("/api/pet/award")
def api_pet_award():
    data = request.get_json(silent=True) or {}
    try:
        amount = int(data.get("xp", 10))
    except (TypeError, ValueError):
        return jsonify({"error": "XP должно быть числом"}), 400
    if amount < 1 or amount > 100:
        return jsonify({"error": "XP должно быть от 1 до 100"}), 400

    leveled_up = _award_pet_xp(amount)
    return jsonify({"pet": _pet, "leveled_up": leveled_up})


# --- API: достижения ---
@app.get("/api/achievements")
def api_achievements_list():
    result = []
    for ach in content.ACHIEVEMENTS:
        state = _achievements.get(ach["key"], {})
        result.append({
            "key": ach["key"],
            "title": ach["title"],
            "icon": ach["icon"],
            "description": ach["description"],
            "reward_xp": ach["reward_xp"],
            "unlocked": bool(state.get("unlocked", False)),
            "unlocked_at": state.get("unlocked_at"),
        })
    return jsonify(result)


@app.post("/api/achievements/trigger")
def api_achievements_trigger():
    data = request.get_json(silent=True) or {}
    event = data.get("event")
    if not isinstance(event, str) or event not in ACHIEVEMENT_EVENTS:
        return jsonify({"error": "Неизвестное событие"}), 400

    key = ACHIEVEMENT_EVENTS[event]
    state = _achievements[key]

    # Достижение уже открыто — повторное завершение не даёт опыт.
    if state["unlocked"]:
        return jsonify({
            "already": True,
            "unlocked": None,
            "xp_awarded": 0,
            "pet": _pet,
        })

    meta = next((a for a in content.ACHIEVEMENTS if a["key"] == key), None)
    if meta is None:
        return jsonify({"error": "Достижение не найдено"}), 500

    state["unlocked"] = True
    state["unlocked_at"] = datetime.utcnow().isoformat(timespec="seconds") + "Z"

    xp = int(meta.get("reward_xp", 0))
    leveled_up = _award_pet_xp(xp) if xp > 0 else False

    return jsonify({
        "already": False,
        "unlocked": key,
        "xp_awarded": xp,
        "leveled_up": leveled_up,
        "pet": _pet,
    })


# --- Локальный запуск ---
if __name__ == "__main__":
    # debug по умолчанию выключен
    app.run(host="127.0.0.1", port=5000, debug=False)