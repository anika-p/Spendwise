// authService.js: sends account and session requests to the authentication API.
import api from "./api";

export async function registerAccount(values) {
  const response = await api.post("/auth/register", values);
  return response.data;
}

export async function loginAccount(values) {
  const response = await api.post("/auth/login", values);
  return response.data;
}

export async function logoutAccount() {
  const response = await api.post("/auth/logout");
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/auth/me");
  return response.data;
}

export async function updateAccount(values) {
  const response = await api.patch("/auth/profile", values);
  return response.data;
}

export async function changeAccountPassword(values) {
  const response = await api.patch("/auth/change-password", values);
  return response.data;
}
