// planningService.js: requests the current user's budgets and savings goals.
import api from "./api";

export async function getBudgets(month) {
  const response = await api.get(`/budgets?month=${encodeURIComponent(month)}`);
  return response.data;
}

export async function saveBudget(values) {
  const response = await api.put("/budgets", values);
  return response.data;
}

export async function getGoals() {
  const response = await api.get("/goals");
  return response.data;
}

export async function createGoal(values) {
  const response = await api.post("/goals", values);
  return response.data;
}

export async function updateGoal(id, values) {
  const response = await api.patch(`/goals/${id}`, values);
  return response.data;
}

export async function deleteGoal(id) {
  const response = await api.delete(`/goals/${id}`);
  return response.data;
}
