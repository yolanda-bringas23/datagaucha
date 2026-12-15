/* Copyright (c) 2026 DohCode
   This code is licensed under the MIT License (see LICENSE file for details) */

if (!localStorage.getItem("token")) {
    window.location.href = "loguear.html";
}

function getSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("search") ?? "").trim();
}

function buildSearchTitle(total, q, done) {
    const suffix = done ? "" : "+";
    if (!q) return `${total} usuario${total === 1 ? "" : "s"}${suffix}`;
    return `${total} resultado${total === 1 ? "" : "s"} para "${User.escape(q)}"${suffix}`;
}

const query = getSearchQuery();
const currentUser = getCurrentUser();
const headerName = document.querySelector(".text-profile");
const headerUserName = currentUser?.userName ?? currentUser?.name ?? "";
if (headerUserName && headerName) headerName.innerText = headerUserName;

const ui = {
    title: document.getElementById("searchTitle"),
    results: document.getElementById("searchResults")
};

const searchForm = document.querySelector(".search-form");
if (searchForm && searchForm.search) searchForm.search.value = query;

function loadSearchUsers(q, page, cb) {
    getUsers({ currentPage: page, pageSize: PAGE_SIZE, search: q }, cb);
}

let followingIds = new Set();

getFollowingIds((ids) => {
    followingIds = ids;

    const list = new PaginatedList({
        container: ui.results,
        scrollZone: document.getElementById("section"),
        loadPage: (page, cb) => loadSearchUsers(query, page, cb),
        buildRow: (user) => {
            user.isFollowing = followingIds.has(user.id);
            return user.getSearchCardHtml(user.isFollowing);
        },
        emptyMessage: query
            ? `No encontramos a nadie con "${User.escape(query)}".`
            : "No hay usuarios para mostrar.",
        onLoad: (total, done) => {
            if (ui.title) {
                ui.title.innerText = buildSearchTitle(total, query, done);
                ui.title.hidden = false;
            }
        }
    });

    list.reset();
});

ui.results.addEventListener("click", (event) => {
    const dropdownToggle = event.target.closest("[data-dropdown-toggle='true']");
    if (dropdownToggle) {
        event.preventDefault();
        event.stopPropagation();

        const menu = dropdownToggle.nextElementSibling;
        const isOpen = menu && menu.classList.contains("show");

        document.querySelectorAll("#searchResults .dropdown-menu.show")
            .forEach(m => m.classList.remove("show"));
        document.querySelectorAll("#searchResults [data-dropdown-toggle='true']")
            .forEach(b => b.setAttribute("aria-expanded", "false"));

        if (!isOpen && menu) {
            menu.classList.add("show");
            dropdownToggle.setAttribute("aria-expanded", "true");
        }
        return;
    }

    if (event.target.closest("a")) {
        return;
    }

    const toggleBtn = event.target.closest("[data-action='toggle']");
    if (toggleBtn) {
        const userId = parseInt(toggleBtn.dataset.userId);
        const alreadyFollowing = toggleBtn.classList.contains("is-following");

        toggleFollow(userId, alreadyFollowing, (res) => {
            toggleBtn.classList.toggle("is-following", res.isFollowing);
            toggleBtn.innerText = res.isFollowing ? "Siguiendo" : "Seguir";

            if (res.isFollowing) followingIds.add(userId);
            else followingIds.delete(userId);

            show("Follow", res.isFollowing ? "Ahora lo seguís" : "Dejaste de seguirlo", "success");
        });
        return;
    }

    const banBtn = event.target.closest("[data-action='ban']");
    if (banBtn) {
        const userId = parseInt(banBtn.dataset.userId);
        const userName = banBtn.dataset.userName;

        // Guard: si el id no es un número válido, no mandamos el ban
        if (Number.isNaN(userId)) {
            show("Ban", "No se pudo identificar al usuario (id inválido)", "error");
            return;
        }

        Swal.fire({
            title: `Banear a @${userName}`,
            input: "text",
            inputLabel: "Motivo del ban",
            inputPlaceholder: "Ej: incumplimiento de normas",
            showCancelButton: true,
            confirmButtonText: "Banear",
            cancelButtonText: "Cancelar",
            inputValidator: (value) => (!value || !value.trim()) ? "El motivo es obligatorio" : null
        }).then((result) => {
            if (!result.isConfirmed) return;

            createBan({
                userId: userId,
                reason: result.value.trim(),
                bannedAt: new Date().toISOString(),
                expiresAt: null
            }, () => {
                show("Ban", `@${userName} fue baneado exitosamente`, "success");
                location.reload();
            });
        });
    }
});

document.addEventListener("click", (event) => {
    if (!event.target.closest("#searchResults .dropdown")) {
        document.querySelectorAll("#searchResults .dropdown-menu.show")
            .forEach(m => m.classList.remove("show"));
        document.querySelectorAll("#searchResults [data-dropdown-toggle='true']")
            .forEach(b => b.setAttribute("aria-expanded", "false"));
    }
});

searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = searchForm.search.value.trim();
    if (q === "") {
        window.location.href = `search.html`;
    } else {
        window.location.href = `search.html?search=${encodeURIComponent(q)}`;
    }
});

document.querySelector("#nav a[href$='login.html']")?.addEventListener("click", () => {
    localStorage.removeItem("token");
});