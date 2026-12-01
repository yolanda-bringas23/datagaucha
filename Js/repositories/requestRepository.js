/* Copyright (c) 2026 David-irusta
   This code is licensed under the MIT License (see LICENSE file for details) */

const BASE_URL = "http://localhost:5033/api/";
const BACKEND_HOST = "http://localhost:5033/";

function request(route, method, body, callback) {
    const token = localStorage.getItem("token");

    const options = {
        method: method,
        headers: {
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
        }
    };

    if (body instanceof FormData) {
        options.body = body;
    } else if (body) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    fetch(BASE_URL + route, options)
        .then(async (res) => {
            const text = await res.text();

            if (!text) {
                throw new Error("The server returned an empty response. (Code " + res.status + ")");
            }

            let json;
            try {
                json = JSON.parse(text);
            } catch (e) {
                throw new Error("The server did not return valid JSON. (Code " + res.status + ")");
            }

            if (json.success) {
                callback(json.payload);
            } else {
                show("Error", json.message || "Unknown error", "error");
            }
        })
        .catch((err) => {
            show("Network error", err.message, "error");
        });
}