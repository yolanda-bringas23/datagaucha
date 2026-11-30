/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function setReaction(postId, type, callback) {
    const id = parseInt(postId);
    const numericType = type === "Like" ? 0 : 1;

    const formData = new FormData();
    formData.append("postId", id);
    formData.append("type", numericType);

    request("reaction", "POST", formData, () => callback());
}

function deleteReaction(postId, callback) {
    const id = parseInt(postId);
    request(`reaction/${id}`, "DELETE", null, () => callback());
}