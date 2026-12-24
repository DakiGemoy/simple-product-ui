import { request } from "./http.js";

export function login(credentials, notify) {
  return request("/auth/login", { body: credentials, notify });
}

export function register(credentials, notify) {
  return request("/auth/register", {
    body: credentials,
    notify,
    successMessage: "Registration success, please login with your account",
  });
}
