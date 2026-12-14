/* Copyright (c) 2026 DohCode
   This code is licensed under the MIT License (see LICENSE file for details) */

class Post {
    constructor(element) {
        const { id, title, content, body, userName, urlImage, imageUrl, myReaction, likeCount, dislikeCount } = element;
        this.id = id;
        this.title = title ?? "";
        this.body = content ?? body ?? "";
        this.image = urlImage ?? imageUrl ?? "";
        this.userName = userName ?? "";
        this.myReaction = myReaction ?? null;
        this.likeCount = likeCount ?? 0;
        this.dislikeCount = dislikeCount ?? 0;
        this.avatar = element.urlAvatar ?? element.avatarUrl ?? element.userAvatar ?? "";
    }

    static escape(t) { return User.escape(t); }

    renderImageHtml(imageUrl) {
        if (!imageUrl) return "";
        
        const fullUrl = imageUrl.startsWith("http")
            ? imageUrl
            : `${BACKEND_HOST}${imageUrl.replace(/^\/+/, "")}`;

        return `<img class="image-publication" src="${Post.escape(fullUrl)}" alt="Post image" loading="lazy" decoding="async">`;
    }

    renderAvatarHtml() {
        let avatar = this.avatar;

        const yo = getCurrentUser();
        if (!avatar && yo?.userName?.toLowerCase() === this.userName.toLowerCase()) {
            avatar = yo.avatarUrl ?? yo.urlAvatar ?? "";
        }


        if (!avatar || avatar === "null") {
            return `<i class="fa-solid fa-circle-user user-btn"></i>`;
        }

        const url = Post.escape(User.getFullImageUrl(avatar));
        return `<img src="${url}" alt="Avatar" width="32" height="32" style="border-radius:50%;object-fit:cover">`;
    }

    getPostHtml() {
        const likeActive = this.myReaction === "Like" ? "reaction-active" : "";
        const dislikeActive = this.myReaction === "Dislike" ? "reaction-active" : "";
        const userName = Post.escape(this.userName);

        return `
            <article class="publication-card" data-post-id="${this.id}">
                <header class="card-header">
                    <a href="html/profile.html?usuario=${encodeURIComponent(this.userName)}" class="btn-user">
                        ${this.renderAvatarHtml()}
                        <span class="user-name">${userName}</span>
                    </a>
                    <div class="dropdown post-options">
                        <button class="btn-more-options" type="button"
                                data-dropdown-toggle="true" aria-expanded="false"
                                aria-label="Más opciones">
                            <i class="fa-solid fa-ellipsis-vertical"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li>
                                <button class="dropdown-item" type="button"
                                        data-action="ban"
                                        data-user-name="${userName}">Ban user</button>
                            </li>
                        </ul>
                    </div>
                </header>
                
                <h2>${Post.escape(this.title)}</h2>
                <p class="p-index">${Post.escape(this.body)}</p>
                ${this.renderImageHtml(this.image)} 
                <div class="btn-group-actions">
                    <button type="button" class="${likeActive}"
                            data-action="reaction" data-post-id="${this.id}" data-type="Like">
                        <i class="fa-solid fa-heart btn-like"></i> ${this.likeCount}
                    </button>
                    
                    <button type="button" class="${dislikeActive}"
                            data-action="reaction" data-post-id="${this.id}" data-type="Dislike">
                        <i class="fa-solid fa-face-sad-tear"></i> ${this.dislikeCount}
                    </button>
                </div>
            </article>`;
    }
}