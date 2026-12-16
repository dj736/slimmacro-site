(function () {
    const filename = location.pathname.split("/").pop() || "index.html";
    const pageMatch = filename.match(/^(privacy|terms|support)-(nl|en)\.html$/);
    const currentPage = pageMatch ? pageMatch[1] : "index";

    const params = new URLSearchParams(location.search);
    const savedLanguage = localStorage.getItem("slimmacro-language");

    let currentLang = currentPage === "index"
        ? (params.get("lang") || savedLanguage || "nl")
        : pageMatch[2];

    currentLang = currentLang === "en" ? "en" : "nl";

    const translations = {
        nl: {
            title: "SlimMacro",
            subtitle: "Houd je voeding bij. Bereik je doelen.",
            privacy: "Privacyverklaring",
            terms: "Gebruiksvoorwaarden",
            support: "Support"
        },
        en: {
            title: "SlimMacro",
            subtitle: "Track your nutrition. Reach your goals.",
            privacy: "Privacy Policy",
            terms: "Terms of Use",
            support: "Support"
        }
    };

    const activeClasses = ["bg-gray-800", "text-white"];
    const inactiveClasses = [
        "text-gray-600",
        "dark:text-gray-400",
        "hover:bg-gray-100"
    ];

    function updateLanguageButtons() {
        document.querySelectorAll("a[href]").forEach(link => {
            const href = link.getAttribute("href") || "";
            let targetLang = null;

            const indexMatch = href.match(/^index\.html\?lang=(nl|en)$/);
            const pageLangMatch = href.match(
                /^(privacy|terms|support)-(nl|en)\.html$/
            );

            if (indexMatch && currentPage === "index") {
                targetLang = indexMatch[1];
            } else if (
                pageLangMatch &&
                pageLangMatch[1] === currentPage
            ) {
                targetLang = pageLangMatch[2];
            }

            if (targetLang) {
                link.classList.remove(...activeClasses, ...inactiveClasses);

                if (targetLang === currentLang) {
                    link.classList.add(...activeClasses);
                } else {
                    link.classList.add(...inactiveClasses);
                }
            }
        });
    }

    function updatePage(animate = false) {
        document.documentElement.lang = currentLang;
        localStorage.setItem("slimmacro-language", currentLang);

        if (currentPage !== "index") {
            updateLanguageButtons();
            return;
        }

        const content = document.querySelector(".prose");

        if (animate && content) {
            content.style.opacity = "0";
        }

        const text = translations[currentLang];

        const heading = document.querySelector("h1");
        const subtitle = document.querySelector(".prose p");

        if (heading) heading.textContent = text.title;
        if (subtitle) subtitle.textContent = text.subtitle;

        document.querySelectorAll("a[href]").forEach(link => {
            const href = link.getAttribute("href") || "";
            const match = href.match(
                /^(privacy|terms|support)-(nl|en)\.html$/
            );

            if (match) {
                const page = match[1];
                link.href = `${page}-${currentLang}.html`;
                link.textContent = text[page];
            }
        });

        updateLanguageButtons();

        if (animate && content) {
            requestAnimationFrame(() => {
                content.style.opacity = "1";
            });
        }
    }

    const content = document.querySelector(".prose");

    if (content) {
        content.style.transition = "opacity 180ms ease-in-out";
        content.style.opacity = "1";
    }

    updatePage();

    if (currentPage === "index") {
        document.querySelectorAll("a[href*='?lang=']").forEach(link => {
            link.addEventListener("click", event => {
                const url = new URL(link.href);
                const targetLang = url.searchParams.get("lang");

                if (!targetLang || targetLang === currentLang) {
                    return;
                }

                event.preventDefault();

                currentLang = targetLang === "en" ? "en" : "nl";

                history.replaceState(
                    null,
                    "",
                    `index.html?lang=${currentLang}`
                );

                updatePage(true);
            });
        });
    }


    // Light / Dark mode
    let currentTheme = localStorage.getItem("slimmacro-theme") || "light";

    function applyTheme() {
        document.documentElement.classList.toggle("dark", currentTheme === "dark");
        document.documentElement.style.colorScheme = currentTheme;

        const button = document.getElementById("theme-toggle");
        if (button) {
            button.textContent = currentTheme === "dark" ? "☀ Light" : "☾ Dark";
            button.setAttribute(
                "aria-label",
                currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            );
        }
    }

    const languageContainer = document.querySelector(".flex.items-center.gap-1.text-sm");

    if (languageContainer) {
        const themeButton = document.createElement("button");
        themeButton.id = "theme-toggle";
        themeButton.type = "button";
        themeButton.className = "px-2 py-1 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors";
        themeButton.addEventListener("click", function () {
            currentTheme = currentTheme === "dark" ? "light" : "dark";
            localStorage.setItem("slimmacro-theme", currentTheme);
            applyTheme();
        });

        languageContainer.appendChild(themeButton);
    }

    applyTheme();

    document.body.style.transition = "background-color 200ms ease, color 200ms ease";

    // Terugknoppen altijd naar de homepage
    document.querySelectorAll("a[href]").forEach(link => {
        if (/Terug|Back/.test(link.textContent.trim())) {
            link.href = `index.html?lang=${currentLang}`;
            link.removeAttribute("x-on:click");
            link.removeAttribute("x-data");
        }
    });
})();
