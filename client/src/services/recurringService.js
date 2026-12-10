// recurringService.js: creates and manages the signed-in user's recurring schedules.
import api from "./api";

export async function getRecurring() { return (await api.get("/recurring")).data; }
export async function createRecurring(values) { return (await api.post("/recurring", values)).data; }
export async function updateRecurring(id, values) { return (await api.patch(`/recurring/${id}`, values)).data; }
export async function deleteRecurring(id) { return (await api.delete(`/recurring/${id}`)).data; }
export async function processDueRecurring() { return (await api.post("/recurring/process-due")).data; }
