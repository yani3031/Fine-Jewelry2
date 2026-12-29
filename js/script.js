document.addEventListener("DOMContentLoaded", function () {
    const menuLinks = document.querySelectorAll(".nav-links a");

    // "custom-jewelry.html" -> "custom-jewelry"; "/" и "" -> "index".
    // Работает и с .html, и с "чистыми" адресами без расширения.
    function pageName(pathname) {
        const name = decodeURIComponent(pathname).split("/").pop().toLowerCase().replace(/\.html?$/, "");
        return name || "index";
    }

    const SERVICE_PAGES = ["custom-jewelry", "engagement-ring", "jewelry-manufacturing"];

    // Ключ активного пункта меню в виде "страница" или "страница#якорь".
    function getActiveKey() {
        const page = pageName(window.location.pathname);
        const hash = window.location.hash;

        if (SERVICE_PAGES.includes(page)) return "index#services";
        if (page === "index" && (hash === "#services" || hash === "#about")) return "index" + hash;
        return page; // index, contact, gallery
    }

    // Тот же ключ, но для ссылки из меню.
    function getLinkKey(link) {
        const url = new URL(link.getAttribute("href"), window.location.href);
        const page = pageName(url.pathname);
        return page === "index" && (url.hash === "#services" || url.hash === "#about")
            ? "index" + url.hash
            : page;
    }

    function updateActiveLink() {
        const activeKey = getActiveKey();

        menuLinks.forEach(function (link) {
            if (getLinkKey(link) === activeKey) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            } else {
                link.classList.remove("active");
                link.removeAttribute("aria-current");
            }
        });
    }

    updateActiveLink();

    // Бургер-меню (мобильная версия)
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");
    function setMenu(open) {
        if (!toggle) return;
        nav.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
    }
    if (toggle) {
        toggle.addEventListener("click", function () {
            setMenu(toggle.getAttribute("aria-expanded") !== "true");
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") setMenu(false);
        });
    }

    // Ободок по клику: остаётся на выбранном пункте и после перехода
    function setRing(key) {
        menuLinks.forEach(function (link) {
            link.classList.toggle("ring", getLinkKey(link) === key);
        });
    }
    menuLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            const key = getLinkKey(link);
            setRing(key);
            setMenu(false);
            try { sessionStorage.setItem("fj:ring", key); } catch (e) {}
        });
    });
    try {
        const saved = sessionStorage.getItem("fj:ring");
        if (saved && saved === getActiveKey()) setRing(saved);
    } catch (e) {}
    // Переход по якорям внутри главной (#services / #about) не перезагружает страницу.
    window.addEventListener("hashchange", updateActiveLink);

    // Запоминаем, с какой страницы сайта пришли (в рамках вкладки).
    // history.length тут не подходит: у новой вкладки в истории уже есть пустая страница,
    // и "назад" уводит в about:blank.
    const here = window.location.pathname + window.location.search;
    let previous = "";
    try {
        const current = sessionStorage.getItem("fj:current");
        if (current !== here) {
            sessionStorage.setItem("fj:previous", current || "");
            sessionStorage.setItem("fj:current", here);
        }
        previous = sessionStorage.getItem("fj:previous") || "";
    } catch (e) {
        // sessionStorage недоступен — просто ведём на главную
    }

    // Кнопка возвращает на предыдущую страницу сайта; при прямом открытии — на главную.
    document.querySelectorAll(".js-back-button").forEach(function (button) {
        button.addEventListener("click", function () {
            if (previous && previous !== here && window.history.length > 1) {
                window.history.back();
            } else {
                window.location.href = "index.html";
            }
        });
    });
});
