console.log("Сайт футбольної команди запущено");

// ─── 1. Активне посилання в навігації ───────────────────────────────────────
const currentPage = window.location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("nav a").forEach(link => {
    if (link.getAttribute("href") === currentPage) {
        link.style.color = "#ffd700";
        link.style.borderBottom = "2px solid #ffd700";
        link.style.paddingBottom = "2px";
    }
});


// ─── 2. Лайтбокс для галереї ────────────────────────────────────────────────
const galleryImages = document.querySelectorAll(".gallery img");

if (galleryImages.length > 0) {
    // Створюємо оверлей
    const overlay = document.createElement("div");
    overlay.id = "lightbox";
    overlay.style.cssText = `
        display: none; position: fixed; inset: 0;
        background: rgba(0,0,0,0.85); z-index: 1000;
        align-items: center; justify-content: center; cursor: pointer;
    `;

    const bigImg = document.createElement("img");
    bigImg.style.cssText = `
        max-width: 90%; max-height: 90vh;
        border-radius: 8px; box-shadow: 0 0 40px rgba(0,0,0,0.6);
    `;

    overlay.appendChild(bigImg);
    document.body.appendChild(overlay);

    // Відкриття лайтбоксу
    galleryImages.forEach(img => {
        img.style.cursor = "pointer";
        img.addEventListener("click", () => {
            bigImg.src = img.src;
            overlay.style.display = "flex";
            document.body.style.overflow = "hidden";
        });
    });

    // Закриття кліком
    overlay.addEventListener("click", () => {
        overlay.style.display = "none";
        document.body.style.overflow = "";
    });

    // Закриття клавішею Escape
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            overlay.style.display = "none";
            document.body.style.overflow = "";
        }
    });
}


// ─── 3. Фільтр матчів ────────────────────────────────────────────────────────
const matchCards = document.querySelectorAll(".container .card");

if (matchCards.length > 0 && document.title.includes("Матч")) {
    // Кнопки фільтра
    const filterBar = document.createElement("div");
    filterBar.style.cssText = `
        display: flex; gap: 10px; padding: 0 20px 10px;
    `;

    const btnAll      = createFilterBtn("Усі матчі",   "all");
    const btnUpcoming = createFilterBtn("Майбутні",    "upcoming");
    const btnPast     = createFilterBtn("Минулі",      "past");

    filterBar.append(btnAll, btnUpcoming, btnPast);
    document.querySelector(".container").before(filterBar);
    setActive(btnAll);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    function createFilterBtn(label, value) {
        const btn = document.createElement("button");
        btn.textContent = label;
        btn.dataset.filter = value;
        btn.style.cssText = `
            padding: 6px 16px; border-radius: 6px; border: 2px solid #444;
            background: white; font-weight: bold; cursor: pointer; font-size: 13px;
        `;
        btn.addEventListener("click", () => {
            setActive(btn);
            filterMatches(value);
        });
        return btn;
    }

    function setActive(activeBtn) {
        [btnAll, btnUpcoming, btnPast].forEach(b => {
            b.style.background = "white";
            b.style.color = "#444";
        });
        activeBtn.style.background = "#222";
        activeBtn.style.color = "white";
    }

    function filterMatches(filter) {
        matchCards.forEach(card => {
            const dateText = card.querySelector("h3")?.textContent.trim();
            if (!dateText) return;

            // Очікуємо формат ДД.ММ.РРРР
            const [d, m, y] = dateText.split(".").map(Number);
            const matchDate = new Date(y, m - 1, d);

            const show =
                filter === "all" ||
                (filter === "upcoming" && matchDate >= today) ||
                (filter === "past"     && matchDate <  today);

            card.style.display = show ? "" : "none";
        });
    }
}


// ─── 4. Анімація карток при прокрутці ────────────────────────────────────────
const style = document.createElement("style");
style.textContent = `
    .card {
        opacity: 0;
        transform: translateY(24px);
        transition: opacity 0.45s ease, transform 0.45s ease;
    }
    .card.visible {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(style);

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll(".card").forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.08}s`;
    observer.observe(card);
});
