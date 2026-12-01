/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function login(userData, callback) {
    request("user/login", "POST", userData, (payload) => {
        const response = new LoginResponse(payload);
        localStorage.setItem("token", response.token);
        saveCurrentUser(response);
        callback(response);
    });
}

function register(userData, callback){
    const formData = new FormData();

    formData.append("name", userData.name)
    formData.append("userName", userData.userName)
    formData.append("password", userData.password)
    formData.append("dateBirth", userData.dateBirth)

    if(userData.file){
        formData.append("file", userData.file)
    }

    request("user", "POST", formData, (payload) => {
        const response = new CreateUserResponse(payload)
        callback(response)
    })
}

function getUsers({ currentPage, pageSize, search }, callback) {
    const params = new URLSearchParams({ currentPage, pageSize });
    
    if (search && search.trim() !== "") {
        params.append("search", search.trim());
    }

    request(`user?${params.toString()}`, "GET", null, (payload) => {
        callback((payload ?? []).map((u) => new User(u)));
    });
}

function saveCurrentUser(user) {
    const saved = getCurrentUser() ?? {};
    const merged = {
        id: user.id ?? saved.id,
        userName: user.userName ?? saved.userName,
        name: user.fullName ?? user.name ?? saved.name,
        avatarUrl: user.avatarUrl ?? user.urlAvatar ?? user.avatar ?? saved.avatarUrl
    };
    localStorage.setItem("user", JSON.stringify(merged));
}

function getCurrentUser() {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}