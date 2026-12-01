/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function getProfile(callback) {
    request("user/profile", "GET", null, (payload) => {
        const user = new User(payload);
        saveCurrentUser(user);
        callback(user);
    });
}

function getPublicProfile(userName, callback) {
    const params = new URLSearchParams({ userName });
    request(`user/public-profile?${params.toString()}`, "GET", null, (payload) => {
        callback(new User(payload));
    });
}

function updateProfile(requestData, callback) {
    const formData = new FormData();
    formData.append("name", requestData.name);
    formData.append("userName", requestData.userName);

    if (requestData.password) {
        formData.append("password", requestData.password);
    }

    if (requestData.file) {
        formData.append("file", requestData.file);
    }

    request("user/profile", "PUT", formData, (payload) => {
        const user = new User(payload);
        saveCurrentUser(user);
        callback(user);
    });
}

function getFollowers(userId, callback) {
    getFollowList(userId, "followers", callback);
}

function getFollowing(userId, callback) {
    getFollowList(userId, "following", callback);
}

function getFollowList(userId, list, callback) {
    const users = [];
    const pageSize = 50;

    function getPage(currentPage) {
        request(`follow/${userId}/${list}?currentPage=${currentPage}&pageSize=${pageSize}`, "GET", null, (payload) => {
            const page = payload ?? [];
            users.push(...page.map(user => new User(user)));

            if (page.length === pageSize) {
                getPage(currentPage + 1);
            } else {
                callback(users);
            }
        });
    }

    getPage(1);
}
