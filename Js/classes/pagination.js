/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

const PAGE_SIZE = 12;

class PaginatedList {
    constructor({ container, loadPage, buildRow, emptyMessage, onLoad, scrollZone }) {
        this.container = container;
        this.loadPage = loadPage;
        this.buildRow = buildRow;
        this.emptyMessage = emptyMessage;
        this.onLoad = onLoad;
        this.scrollZone = scrollZone || container;

        this.generation = 0;

        this.scrollZone.addEventListener("scroll", () => this.loadIfNeeded());
    }

    reset() {
        this.generation++;
        this.page = 0;
        this.total = 0;
        this.finished = false;
        this.loading = false;
        this.container.innerHTML = "";
        this.loadNext();
    }

    loadNext() {
        if (this.loading || this.finished) return;
        this.loading = true;

        const currentGeneration = this.generation;

        this.loadPage(this.page + 1, (items) => {
            if (currentGeneration !== this.generation) return;

            this.page++;
            this.total += items.length;
            this.loading = false;
            this.finished = items.length < PAGE_SIZE;

            if (this.total === 0) {
                this.container.innerHTML = `<p class="profile-empty">${this.emptyMessage}</p>`;
            } else {
                this.container.insertAdjacentHTML("beforeend", items.map(this.buildRow).join(""));
            }

            if (this.onLoad) this.onLoad(this.total, this.finished);
            this.loadIfNeeded();
        });
    }

    loadIfNeeded() {
        const zone = this.scrollZone === window ? document.documentElement : this.scrollZone;
        if (zone.clientHeight === 0) return;

        const atBottom = zone.scrollTop + zone.clientHeight >= zone.scrollHeight - 50;
        if (atBottom) this.loadNext();
    }
}