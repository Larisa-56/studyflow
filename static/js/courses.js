// Курсы: развернуть/свернуть все уроки.
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const expandBtn = document.getElementById("expandAll");
        const collapseBtn = document.getElementById("collapseAll");
        const courseList = document.getElementById("courseList");
        if (!courseList) return;

        function setAll(open) {
            courseList.querySelectorAll("details.lesson").forEach(function (d) {
                d.open = open;
            });
        }

        if (expandBtn) {
            expandBtn.addEventListener("click", function () {
                setAll(true);
            });
        }

        if (collapseBtn) {
            collapseBtn.addEventListener("click", function () {
                setAll(false);
            });
        }
    });
})();