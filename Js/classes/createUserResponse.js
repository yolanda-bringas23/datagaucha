/* Copyright (c) 2026 DohCode
   This code is licensed under the MIT License (see LICENSE file for details) */

class CreateUserResponse {
    constructor(payload) {
        this.id = payload.id;
        this.name = payload.name;
        this.avatarUrl = payload.avatarUrl;
        this.userName = payload.userName;
    }
}