// Transactions.jsx: filters, the Add/Edit form, and the table of transactions
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Download } from "lucide-react";
import TransactionForm from "../components/TransactionForm";
import TransactionFilters from "../components/TransactionFilters";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { useTransactions } from "../context/TransactionContext";
import { formatCurrency, formatDate } from "../utils/helpers";
import { downloadTransactionsCsv, getTransactionPage } from "../services/transactionService";
import ConfirmDialog from "../components/ConfirmDialog";
import toast from "react-hot-toast";

const EMPTY_FILTERS = { search: "", type: "All", category: "All", month: "", dateFrom: "", dateTo: "", minAmount: "", maxAmount: "", sortBy: "date", sortOrder: "desc" };

function Transactions() {
  // NEW: the list AND the three functions now come from context, not props
  const { transactions, loading, error, reload, addTransaction, updateTransaction, deleteTransaction } =
    useTransactions();
  const [actionError, setActionError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pageData, setPageData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [listError, setListError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [pendingDelete, setPendingDelete] = useState(null);
  const queryKey = JSON.stringify([filters, page, pageSize, refreshVersion]);
  const [completedQuery, setCompletedQuery] = useState("");
  const listLoading = completedQuery !== queryKey;

  // NEW: set the browser tab title when this page opens
  useEffect(() => {
    document.title = "Transactions | SpendWise";
  }, []);

  // The API filters, sorts, counts, and pages these records before sending them here.
  useEffect(() => {
    let active = true;
    const params = {
      ...filters,
      type: filters.type === "All" ? "" : filters.type,
      category: filters.category === "All" ? "" : filters.category,
      page,
      limit: pageSize,
    };
    getTransactionPage(params)
      .then((result) => {
        if (!active) return;
        setListError("");
        setPageData(result.data);
        setPagination(result.pagination);
        if (result.pagination.pages > 0 && page > result.pagination.pages) setPage(result.pagination.pages);
      })
      .catch((requestError) => {
        if (active) setListError(requestError.response?.data?.message || "Could not load transactions.");
      })
      .finally(() => { if (active) setCompletedQuery(queryKey); });
    return () => { active = false; };
  }, [filters, page, pageSize, refreshVersion, queryKey]);

  const formIsOpen = showForm || editingTransaction !== null;

  const filtersActive =
    Object.entries(filters).some(([key, value]) => !["sortBy", "sortOrder"].includes(key) && value !== "" && value !== "All");

  function closeForm() {
    setShowForm(false);
    setEditingTransaction(null);
  }

  async function handleSave(formValues) {
    if (editingTransaction) {
      await updateTransaction(editingTransaction._id, formValues);
      toast.success("Transaction updated.");
    } else {
      await addTransaction(formValues);
      toast.success("Transaction added.");
    }
    setPage(1);
    setRefreshVersion((value) => value + 1);
    closeForm();
  }

  function handleEditClick(transaction) {
    setShowForm(false);
    setEditingTransaction(transaction);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteClick(transaction) {
    setPendingDelete(transaction);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setActionError("");
    try {
      await deleteTransaction(pendingDelete._id);
      setRefreshVersion((value) => value + 1);
      toast.success("Transaction deleted.");
      setPendingDelete(null);
    } catch (deleteError) {
      setActionError(deleteError.message);
    }
  }

  return (
    <div>
      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete this transaction?"
        message={pendingDelete ? `“${pendingDelete.description}” will be removed from your history.` : ""}
        confirmLabel="Delete transaction" onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete} />
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>

        {!formIsOpen && (
          <div className="page-actions">
            <button className="btn btn-secondary" type="button" onClick={() => downloadTransactionsCsv(filters)}>
              <Download size={18} /> Export CSV
            </button>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={18} /> Add Transaction
            </button>
          </div>
        )}
      </div>

      {actionError && <ErrorMessage message={actionError} />}

      {formIsOpen && (
        <TransactionForm
          key={editingTransaction ? editingTransaction._id : "new"}
          initialData={editingTransaction}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <TransactionFilters
        filters={filters}
        onChange={(values) => { setFilters(values); setPage(1); }}
        onClear={() => { setFilters(EMPTY_FILTERS); setPage(1); }}
        isActive={filtersActive}
      />

      {(error || listError) && <ErrorMessage message={listError || error} onRetry={() => { reload().catch(() => {}); setRefreshVersion((value) => value + 1); }} />}

      {loading || listLoading ? (
        <Loader label="Loading transactions…" variant="table" />
        ) : listError && transactions.length === 0 ? null : (
        <div className="card">
        {pagination.total === 0 ? (
          <p className="empty-state">No transactions yet.</p>
        ) : (
          <>
            <p className="result-count">
              Showing {pageData.length} of {pagination.total} transactions
            </p>

            <div className="table-wrapper">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Account</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th className="amount-col">Amount</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pageData.map((t) => (
                    <tr key={t._id}>
                      <td>
                        {t.description}
                        {t.notes && <div className="notes">{t.notes}</div>}
                      </td>
                      <td>{t.category}</td>
                      <td>{t.accountId?.name || "Cash"}</td>
                      <td>{formatDate(t.date)}</td>
                      <td>
                        <span className={`badge ${t.type.toLowerCase()}`}>{t.type}</span>
                      </td>
                      <td
                        className={`amount-col ${
                          t.type === "Income" ? "amount-income" : "amount-expense"
                        }`}
                      >
                        {t.type === "Income" ? "+" : "-"}
                        {formatCurrency(t.amount)}
                      </td>
                      <td className="actions-col">
                        <button
                          className="icon-btn"
                          title="Edit" aria-label={`Edit ${t.description}`}
                          onClick={() => handleEditClick(t)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-btn danger"
                          title="Delete" aria-label={`Delete ${t.description}`}
                          onClick={() => handleDeleteClick(t)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination-bar" aria-label="Transaction pages">
              <label>Rows per page<select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                <option value="10">10</option><option value="25">25</option><option value="50">50</option>
              </select></label>
              <span>Page {pagination.page} of {Math.max(pagination.pages, 1)}</span>
              <button type="button" className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
              <button type="button" className="btn btn-secondary" disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
            </div>
          </>
        )}
        </div>
      )}
    </div>
  );
}

export default Transactions;
