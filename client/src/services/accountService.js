// accountService.js: retrieves and manages the signed-in user's money accounts.
import api from "./api";

export async function getAccounts() { return (await api.get("/accounts")).data; }
export async function createAccount(values) { return (await api.post("/accounts", values)).data; }
export async function deleteAccount(id) { return (await api.delete(`/accounts/${id}`)).data; }
