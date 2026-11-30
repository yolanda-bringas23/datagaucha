/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function follow(userId, callback) {
    request(`follow/${userId}`, "POST", null, (payload) => callback(new User(payload)));
}

function unfollow(userId, callback) {
    request(`follow/${userId}`, "DELETE", null, () => callback());
}

function toggleFollow(userId, isFollowingNow, callback) {
    isFollowingNow
        ? unfollow(userId, () => callback({ isFollowing: false, userId }))
        : follow(userId, (user) => callback({ isFollowing: true, userId, target: user }));
}

function getFollowingIds(callback) {
    const user = getCurrentUser();
    if (!user || !user.id) {
        callback(new Set());
        return;
    }

    request(`follow/${user.id}/following?currentPage=1&pageSize=1000`, "GET", null, (payload) => {
        const ids = new Set((payload ?? []).map(u => u.id));
        callback(ids);
    });
}

function isFollowing(userId, callback) {
    getFollowingIds((ids) => callback(ids.has(parseInt(userId))));
}