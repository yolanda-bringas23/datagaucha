/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

function createBan(requestData, callback) {
    const body = {
        userId: requestData.userId,
        reason: requestData.reason,
        bannedAt: requestData.bannedAt,
        expiresAt: requestData.expiresAt ?? null
    };

    request("ban", "POST", body, (payload) => callback(new Ban(payload)));
}