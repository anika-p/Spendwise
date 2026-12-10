// transactionService.js: small named functions for the transaction API.
import api from "./api";

export async function getTransactions(params = { all: true }) {
  const response = await api.get("/transactions", { params });
  return response.data;
}

export async function getTransactionPage(params) {
  const response = await api.get("/transactions", { params });
  return response.data;
}

export async function getTransaction(id) {
  const response = await api.get(`/transactions/${id}`);
  return response.data;
}

export async function createTransaction(values) {
  const response = await api.post("/transactions", values);
  return response.data;
}

export async function updateTransaction(id, values) {
  const response = await api.put(`/transactions/${id}`, values);
  return response.data;
}

export async function deleteTransaction(id) {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
}

export async function downloadTransactionsCsv(params) {
  const response = await api.get("/transactions/export.csv", { params, responseType: "blob" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(response.data);
  link.download = "spendwise-transactions.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
