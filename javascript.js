// ==========================================================
// HomeNest — interactions
// Sections are written directly in index.html (no fetch needed),
// so the site works when opened from disk or hosted anywhere.
// The original member files in /member-code are kept as section sources.
// ==========================================================

(function () {
    "use strict";

    var $ = function (sel, root) { return (root || document).querySelector(sel); };
    var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

    var cards = $$(".property-card");
    var state = { mode: "buy" };
    var SAVED_KEY = "homenest-saved";

    // ---------- Toast ----------
    var toastEl = $("#toast");
    var toastTimer;
    function toast(message) {
        toastEl.textContent = message;
        toastEl.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2800);
    }

    // ---------- Saved homes (localStorage, safe if blocked) ----------
    function readSaved() {
        try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || []; } catch (e) { return []; }
    }
    function writeSaved(list) {
        try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    }
    function paintSaved() {
        var saved = readSaved();
        cards.forEach(function (card) {
            var btn = $(".save-btn", card);
            btn.setAttribute("aria-pressed", saved.indexOf(card.dataset.id) > -1 ? "true" : "false");
        });
    }

    // ---------- Search / filter ----------
    function inBudget(price, range) {
        if (!range) return true;
        var p = range.split("-");
        return price >= Number(p[0]) && price < Number(p[1]) + (p[1] === "9999" ? 1 : 0);
    }

    function applyFilters(announce) {
        var loc = $("#location").value.trim().toLowerCase();
        var type = $("#propertyType").value;
        var budget = $("#budget").value;
        var shown = 0;

        cards.forEach(function (card) {
            var d = card.dataset;
            var ok =
                d.mode === state.mode &&
                (!loc || d.location.toLowerCase().indexOf(loc) > -1) &&
                (!type || d.type === type) &&
                inBudget(Number(d.price), budget);
            card.hidden = !ok;
            if (ok) shown++;
        });

        $("#result-count").textContent = shown + (shown === 1 ? " home" : " homes");

        var empty = $("#empty-state");
        empty.hidden = shown > 0;
        if (shown === 0) {
            if (state.mode === "rent") {
                $("#empty-title").textContent = "No rentals listed yet";
                $("#empty-text").textContent = "Rental homes will appear here. Switch to Buy to see available properties.";
            } else {
                $("#empty-title").textContent = "No homes match your search";
                $("#empty-text").textContent = "Try a different city or widen your budget.";
            }
        }
        if (announce) {
            var list = $("#properties");
            list.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function setMode(mode, scroll) {
        state.mode = mode;
        $$(".search-tabs button").forEach(function (b) {
            b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false");
        });
        applyFilters(scroll);
    }

    function clearFilters() {
        $("#search-form").reset();
        state.mode = "buy";
        setMode("buy", false);
    }

    $("#search-form").addEventListener("submit", function (e) {
        e.preventDefault();
        applyFilters(true);
    });
    $("#search-form").addEventListener("reset", function () {
        setTimeout(function () { applyFilters(false); }, 0);
    });
    ["location", "propertyType", "budget"].forEach(function (id) {
        $("#" + id).addEventListener("input", function () { applyFilters(false); });
    });

    // ---------- Details dialog ----------
    var detailsDialog = $("#details-dialog");

    function viewDetails(card) {
        var d = card.dataset;
        var title = $("h3", card).textContent;
        $("#detail-img").src = $("img", card).src;
        $("#detail-img").alt = $("img", card).alt;
        $("#detail-title").textContent = title;
        $("#detail-price").textContent = $(".price", card).textContent;
        $("#detail-location").textContent = d.location;
        $("#detail-type").textContent = d.type;
        $("#detail-beds").textContent = d.beds + " bedrooms";
        $("#detail-baths").textContent = d.baths + " bathrooms";
        $("#detail-enquire").href =
            "mailto:homenest@example.com?subject=" + encodeURIComponent("Enquiry: " + title);
        detailsDialog.showModal();
    }

    // ---------- Post property dialog ----------
    var postDialog = $("#post-dialog");
    function postProperty() {
        closeMenu();
        postDialog.showModal();
    }

    $("#post-form").addEventListener("submit", function (e) {
        e.preventDefault();
        postDialog.close();
        this.reset();
        toast("Thanks! Your property details were received.");
    });

    // Close dialogs on backdrop click or close button
    $$("dialog").forEach(function (dlg) {
        dlg.addEventListener("click", function (e) {
            if (e.target === dlg) dlg.close();
        });
    });
    $$("[data-close]").forEach(function (btn) {
        btn.addEventListener("click", function () { btn.closest("dialog").close(); });
    });

    // ---------- Contact form ----------
    $("#contact-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var name = $("#c-name").value.trim();
        var email = $("#c-email").value.trim();
        var msg = $("#c-message").value.trim();
        window.location.href =
            "mailto:homenest@example.com?subject=" + encodeURIComponent("Message from " + name) +
            "&body=" + encodeURIComponent(msg + "\n\n" + name + " (" + email + ")");
        this.reset();
        toast("Opening your email app to send the message.");
    });

    // ---------- Mobile menu ----------
    var nav = $("#main-nav");
    var menuBtn = $("#menu-toggle");
    function closeMenu() {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
        menuBtn.firstElementChild.firstElementChild.setAttribute("href", "#i-menu");
    }
    menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        menuBtn.firstElementChild.firstElementChild.setAttribute("href", open ? "#i-close" : "#i-menu");
    });
    $$("#main-nav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

    // ---------- Header shadow + active link ----------
    var header = $("#site-header");
    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window) {
        var links = $$("#main-nav a[href^='#']");
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                links.forEach(function (a) {
                    a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
                });
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        ["home", "properties", "about", "contact"].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) io.observe(el);
        });
    }

    // ---------- Delegated clicks ----------
    document.addEventListener("click", function (e) {
        var t = e.target.closest("[data-action], [data-city]");
        if (!t) return;

        if (t.dataset.city) {
            $("#location").value = t.dataset.city;
            setMode("buy", false);
            return;
        }

        switch (t.dataset.action) {
            case "mode":
                setMode(t.dataset.mode, t.closest(".hero-buttons") !== null);
                break;
            case "details":
                viewDetails(t.closest(".property-card"));
                break;
            case "save":
                var card = t.closest(".property-card");
                var saved = readSaved();
                var i = saved.indexOf(card.dataset.id);
                if (i > -1) { saved.splice(i, 1); toast("Removed from saved homes."); }
                else { saved.push(card.dataset.id); toast("Saved. You can find it here next time."); }
                writeSaved(saved);
                paintSaved();
                break;
            case "post-property":
                postProperty();
                break;
            case "clear":
                clearFilters();
                break;
        }
    });

    paintSaved();
    applyFilters(false);
})();
