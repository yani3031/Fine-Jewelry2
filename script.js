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
    // Переход по якорям внутри главной (#services / #about) не перезагружает страницу.
    window.addEventListener("hashchange", updateActiveLink);

    // Помечаем каждую запись истории номером: 0 — первая страница сайта в этой вкладке.
    // Одного history.length мало: назад можно уйти в пустую страницу новой вкладки.
    let depth = 0;

    function rememberDepth() {
        if (window.history.state && typeof window.history.state.fjDepth === "number") {
            depth = window.history.state.fjDepth;
        } else {
            let last = -1;
            try {
                const saved = sessionStorage.getItem("fj:depth");
                if (saved !== null) last = Number(saved);
            } catch (e) {
                // sessionStorage недоступен — просто ведём на главную
            }
            depth = last + 1;
            window.history.replaceState({ fjDepth: depth }, "");
        }
        try {
            sessionStorage.setItem("fj:depth", String(depth));
        } catch (e) {}
    }

    rememberDepth();
    window.addEventListener("hashchange", rememberDepth);
    window.addEventListener("pageshow", rememberDepth);

    // Кнопка возвращает на предыдущую страницу сайта; при прямом открытии — на главную.
    document.querySelectorAll(".js-back-button").forEach(function (button) {
        button.addEventListener("click", function () {
            if (depth > 0) {
                window.history.back();
            } else {
                window.location.href = "index.html";
            }
        });
    });

    // Картинки, которые ещё не являются ссылками, открывают страницу 404.
    document.querySelectorAll("main img, section img").forEach(function (img) {
        if (img.closest("a")) return;
        img.style.cursor = "pointer";
        img.addEventListener("click", function () { window.location.href = "404.html"; });
    });
});
