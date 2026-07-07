/*
 * AngolaTrans Viagens - JavaScript vanilla.
 * Integrações:
 * - Google Analytics: insira o ID em googleAnalyticsId no ficheiro js/config.js.
 * - Meta Pixel: insira o ID em metaPixelId no ficheiro js/config.js.
 * - Google Maps JavaScript API: insira a chave em googleMapsApiKey no ficheiro js/config.js.
 */
window.ANGOLATRANS_CONFIG = Object.assign({
    googleAnalyticsId: "",
    metaPixelId: "",
    googleMapsApiKey: ""
}, window.ANGOLATRANS_CONFIG || {});

(function () {
    "use strict";

    const config = window.ANGOLATRANS_CONFIG;

    function qs(selector, scope = document) {
        return scope.querySelector(selector);
    }

    function qsa(selector, scope = document) {
        return Array.from(scope.querySelectorAll(selector));
    }

    function setupCurrentPage() {
        const current = location.pathname.split("/").pop() || "index.html";
        qsa(".nav__link").forEach((link) => {
            const href = link.getAttribute("href");
            if (href === current || (current === "" && href === "index.html")) {
                link.setAttribute("aria-current", "page");
            }
        });
    }

    function setupMenu() {
        const button = qs(".header__mobile-toggle");
        const menu = qs("#menu-principal");
        if (!button || !menu) return;

        function closeMenu() {
            menu.classList.remove("nav__list--open");
            button.setAttribute("aria-expanded", "false");
            button.setAttribute("aria-label", "Abrir menu");
        }

        button.addEventListener("click", () => {
            const isOpen = menu.classList.toggle("nav__list--open");
            button.setAttribute("aria-expanded", String(isOpen));
            button.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
        });

        qsa(".nav__link", menu).forEach((link) => link.addEventListener("click", closeMenu));
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });
    }

    function setupTheme() {
        const button = qs(".theme-toggle");
        if (!button) return;
        const stored = localStorage.getItem("angolatrans-theme");
        if (stored === "dark") document.documentElement.setAttribute("data-theme", "dark");
        button.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "☀" : "☾";

        button.addEventListener("click", () => {
            const dark = document.documentElement.getAttribute("data-theme") === "dark";
            if (dark) {
                document.documentElement.removeAttribute("data-theme");
                localStorage.setItem("angolatrans-theme", "light");
                button.textContent = "☾";
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("angolatrans-theme", "dark");
                button.textContent = "☀";
            }
        });
    }

    function setupBackToTop() {
        const button = qs(".back-to-top");
        if (!button) return;
        const toggle = () => button.classList.toggle("is-visible", window.scrollY > 420);
        window.addEventListener("scroll", toggle, { passive: true });
        toggle();
        button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    function ensureErrorNode(field) {
        const id = field.id || field.name || Math.random().toString(36).slice(2);
        field.id = field.id || id;
        let node = document.getElementById(`${id}-error`);
        if (!node) {
            node = document.createElement("span");
            node.id = `${id}-error`;
            node.className = "field-error";
            field.insertAdjacentElement("afterend", node);
        }
        return node;
    }

    function validateField(field) {
        const value = field.value.trim();
        let message = "";
        if (field.required && !value) {
            message = "Este campo é obrigatório.";
        } else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            message = "Introduza um e-mail válido.";
        } else if (field.type === "tel" && value && !/^\+?244\s?9\d{2}\s?\d{3}\s?\d{3}$/.test(value)) {
            message = "Use um número angolano válido, ex: +244 927 524 657.";
        } else if ((field.tagName === "TEXTAREA" || field.name === "mensagem") && value && value.length < 10) {
            message = "Escreva pelo menos 10 caracteres.";
        } else if ((field.name === "nome" || field.name === "rota") && value && value.length < 2) {
            message = "Preencha com pelo menos 2 caracteres.";
        } else if (field.type === "date" && value) {
            const selected = new Date(value + "T00:00:00");
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (selected > today) message = "A data não pode ser futura.";
        }

        const errorNode = ensureErrorNode(field);
        if (message) {
            field.setAttribute("aria-invalid", "true");
            field.setAttribute("aria-describedby", errorNode.id);
            errorNode.textContent = message;
            return false;
        }
        field.removeAttribute("aria-invalid");
        errorNode.textContent = "";
        return true;
    }

    function setupForms() {
        qsa("form").forEach((form) => {
            form.setAttribute("novalidate", "novalidate");
            const fields = qsa("input, select, textarea", form);
            fields.forEach((field) => {
                field.addEventListener("blur", () => validateField(field));
                field.addEventListener("input", () => {
                    if (field.getAttribute("aria-invalid") === "true") validateField(field);
                });
            });

            form.addEventListener("submit", (event) => {
                event.preventDefault();
                const results = fields.map(validateField);
                const valid = results.every(Boolean);
                let status = qs(".form-status", form);
                if (!status) {
                    status = document.createElement("p");
                    status.className = "form-status";
                    status.setAttribute("role", "status");
                    form.appendChild(status);
                }
                if (!valid) {
                    status.textContent = "Revise os campos assinalados antes de enviar.";
                    const firstInvalid = qs('[aria-invalid="true"]', form);
                    if (firstInvalid) firstInvalid.focus();
                    return;
                }
                status.textContent = "Dados validados. Integre aqui o serviço de envio quando o backend estiver disponível.";
                form.reset();
            });
        });
    }

    function setupGallery() {
        const filters = qsa("[data-filter]");
        const items = qsa(".gallery-item[data-category]");
        if (!filters.length || !items.length) return;
        filters.forEach((button) => {
            button.addEventListener("click", () => {
                const filter = button.dataset.filter;
                filters.forEach((item) => {
                    item.classList.toggle("pill--active", item === button);
                    item.setAttribute("aria-selected", String(item === button));
                });
                items.forEach((item) => {
                    item.hidden = filter !== "todos" && item.dataset.category !== filter;
                });
            });
        });
        const more = qs("[data-gallery-more]");
        if (more) {
            more.addEventListener("click", () => {
                more.textContent = "Galeria completa nesta versão";
                more.disabled = true;
            });
        }
    }

    function setupFaqFilters() {
        const links = qsa("[data-faq-filter]");
        const items = qsa(".acc-item[data-category]");
        if (!links.length || !items.length) return;
        links.forEach((link) => {
            link.addEventListener("click", (event) => {
                event.preventDefault();
                const category = link.dataset.faqFilter;
                items.forEach((item) => {
                    const match = item.dataset.category === category;
                    item.hidden = !match;
                    item.open = match;
                });
                const first = items.find((item) => item.dataset.category === category);
                if (first) first.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });
    }

    function setupGoogleMaps() {
        const map = qs("#google-map");
        if (!map) return;

        const apiKey = (config.googleMapsApiKey || "").trim();
        const canvas = qs("[data-map-canvas]", map) || map;
        const fallback = qs("[data-map-fallback]", map);
        const hasRealKey = apiKey && apiKey !== "COLE_AQUI_A_SUA_CHAVE_GOOGLE_MAPS";

        if (!hasRealKey) {
            map.classList.add("map-preview--fallback");
            return;
        }

        const lat = Number(map.dataset.lat);
        const lng = Number(map.dataset.lng);
        const title = map.dataset.title || "AngolaTrans Viagens";

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        window.initAngolaTransMap = function () {
            const position = { lat, lng };
            const googleMap = new google.maps.Map(canvas, {
                center: position,
                zoom: 15,
                mapTypeControl: false,
                streetViewControl: true,
                fullscreenControl: true
            });

            new google.maps.Marker({ position, map: googleMap, title });
            map.classList.add("map-preview--active");
            canvas.removeAttribute("aria-hidden");
            if (fallback) fallback.setAttribute("hidden", "hidden");
        };

        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&callback=initAngolaTransMap`;
        script.async = true;
        script.defer = true;
        script.onerror = () => {
            map.classList.remove("map-preview--active");
            map.classList.add("map-preview--fallback");
            if (fallback) fallback.removeAttribute("hidden");
        };
        document.head.appendChild(script);
    }

    function setupAnalytics() {
        if (config.googleAnalyticsId) {
            const ga = document.createElement("script");
            ga.async = true;
            ga.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.googleAnalyticsId)}`;
            document.head.appendChild(ga);
            window.dataLayer = window.dataLayer || [];
            function gtag(){ window.dataLayer.push(arguments); }
            window.gtag = gtag;
            gtag("js", new Date());
            gtag("config", config.googleAnalyticsId);
        }

        if (config.metaPixelId) {
            /* Meta Pixel: substitua metaPixelId em ANGOLATRANS_CONFIG para ativar. */
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
            (window, document,"script","https://connect.facebook.net/en_US/fbevents.js");
            fbq("init", config.metaPixelId);
            fbq("track", "PageView");
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        setupCurrentPage();
        setupMenu();
        setupTheme();
        setupBackToTop();
        setupForms();
        setupGallery();
        setupFaqFilters();
        setupGoogleMaps();
        setupAnalytics();
    });
})();
