/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function getPosts({ currentPage, pageSize, orderBy = "createdAt", orderDirection = "desc", search = "" }, callback) {
    const params = new URLSearchParams({ currentPage, pageSize, orderBy, orderDirection });
    
    const searchValue = search ? search.trim() : "";
    if (searchValue) {
        params.append("search", searchValue);
    }

    request(`post?${params.toString()}`, "GET", null, (payload) => {
        callback((payload ?? []).map((p) => new Post(p)));
    });
}

function createPost(formData, callback) {
    request("post", "POST", formData, (payload) => callback(new Post(payload)));
}

function deletePost(id, callback) {
    request(`post/${id}`, "DELETE", null, () => callback());
}