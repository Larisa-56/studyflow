"""Содержание учебных курсов «Умный помощник для учебы» (временные данные)."""

COURSES = [
    {
        "slug": "vscode",
        "title": "VS Code",
        "icon": "💻",
        "description": "Редактор, в котором удобно писать код: установка, горячие клавиши, расширения.",
        "lessons": [
            {
                "title": "Установка и первый запуск",
                "summary": "Скачиваем VS Code и открываем первую папку.",
                "points": [
                    "Скачайте установщик с code.visualstudio.com",
                    "При установке отметьте «Добавить в PATH»",
                    "Откройте папку проекта через File → Open Folder",
                ],
            },
            {
                "title": "Горячие клавиши",
                "summary": "Базовый набор, который экономит время.",
                "points": [
                    "Ctrl+P — быстрый переход к файлу",
                    "Ctrl+Shift+P — палитра команд",
                    "Ctrl+/ — закомментировать строку",
                ],
            },
            {
                "title": "Расширения",
                "summary": "Ставим Python и Live Server.",
                "points": [
                    "Откройте панель расширений (Ctrl+Shift+X)",
                    "Найдите Python от Microsoft и установите",
                    "Для HTML удобно расширение Live Server",
                ],
            },
        ],
    },
    {
        "slug": "python",
        "title": "Основы Python",
        "icon": "🐍",
        "description": "Переменные, условия, циклы и функции — минимум для старта.",
        "lessons": [
            {
                "title": "Переменные и типы",
                "summary": "Как хранить данные в переменных.",
                "points": [
                    "x = 10 — целое число",
                    "name = \"Аня\" — строка",
                    "is_ready = True — логический тип",
                ],
            },
            {
                "title": "Условия и циклы",
                "summary": "if/else и for/while.",
                "points": [
                    "if score > 80: print(\"Отлично\")",
                    "for i in range(5): print(i)",
                    "while not done: ...",
                ],
            },
            {
                "title": "Функции",
                "summary": "Сворачиваем повторяющийся код в функцию.",
                "points": [
                    "def greet(name): return f\"Привет, {name}!\"",
                    "Функции вызываются по имени: greet(\"Аня\")",
                    "Параметры можно задавать по умолчанию",
                ],
            },
        ],
    },
    {
        "slug": "html-css",
        "title": "HTML/CSS",
        "icon": "🎨",
        "description": "Основа вёрстки: теги, стили и адаптив.",
        "lessons": [
            {
                "title": "Структура HTML-документа",
                "summary": "doctype, html, head, body.",
                "points": [
                    "<!DOCTYPE html> — начало документа",
                    "<head> — метаданные, заголовок вкладки",
                    "<body> — видимое содержимое",
                ],
            },
            {
                "title": "Теги и атрибуты",
                "summary": "Ссылки, картинки, списки.",
                "points": [
                    "<a href=\"...\"> — ссылка",
                    "<img src=\"...\" alt=\"...\"> — картинка",
                    "<ul><li> — маркированный список",
                ],
            },
            {
                "title": "Селекторы и Flexbox",
                "summary": "Как стилизовать блоки и выстраивать их в ряд.",
                "points": [
                    "CSS подключается через <link rel=\"stylesheet\">",
                    ".class { color: red; } — селектор по классу",
                    "display: flex — выстраивает элементы в ряд",
                ],
            },
        ],
    },
    {
        "slug": "git",
        "title": "Git",
        "icon": "🌿",
        "description": "Контроль версий: коммиты, ветки, GitHub.",
        "lessons": [
            {
                "title": "git init и первый коммит",
                "summary": "Создаём репозиторий и фиксируем изменения.",
                "points": [
                    "git init — создать репозиторий",
                    "git add . — добавить файлы в индекс",
                    "git commit -m \"первый коммит\" — зафиксировать",
                ],
            },
            {
                "title": "Ветки",
                "summary": "Работаем параллельно над фичами.",
                "points": [
                    "git branch feature — создать ветку",
                    "git checkout feature — переключиться",
                    "git merge feature — слить с текущей",
                ],
            },
            {
                "title": "GitHub и push",
                "summary": "Отправляем код в облако.",
                "points": [
                    "Создайте пустой репозиторий на github.com",
                    "git remote add origin <url>",
                    "git push -u origin main",
                ],
            },
        ],
    },
]


ACHIEVEMENTS = [
    {
        "key": "first_lesson",
        "event": "lesson",
        "title": "Первый шаг",
        "icon": "📘",
        "description": (
            "Заверши свой первый урок. На странице курсов у каждого урока "
            "появится кнопка «Завершить урок» — нажми её на любом."
        ),
        "reward_xp": 15,
    },
    {
        "key": "first_task",
        "event": "task",
        "title": "Дело сделано",
        "icon": "✅",
        "description": (
            "Доведи первую задачу до колонки «Готово» на канбан-доске. "
            "Перетащи карточку или нажми кнопку «→» нужное число раз."
        ),
        "reward_xp": 20,
    },
    {
        "key": "focus_session",
        "event": "focus",
        "title": "В потоке",
        "icon": "⏱️",
        "description": (
            "Проведи одну полную сессию фокуса: открой таймер, нажми «Старт» "
            "и дождись, когда время выйдет до 00:00."
        ),
        "reward_xp": 25,
    },
]