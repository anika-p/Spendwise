// TransactionProvider.jsx: loads and shares the MongoDB transactions with the app.
import { useReducer, useCallback, useMemo, useEffect, useState } from "react";
import { TransactionContext } from "./TransactionContext";
import {
  createTransaction as saveTransaction,
  deleteTransaction as removeTransaction,
  getTransactions,
  updateTransaction as saveUpdatedTransaction,
} from "../services/transactionService";

// The reducer changes the displayed list only after the server confirms a change.
function transactionReducer(state, action) {
  switch (action.type) {
    case "SET":
      return action.payload;
    case "ADD":
      return [action.payload, ...state];
    case "UPDATE":
      return state.map((transaction) =>
        transaction._id === action.payload._id ? action.payload : transaction
      );
    case "DELETE":
      return state.filter((transaction) => transaction._id !== action.payload);
    default:
      return state;
  }
}

function makeReadableError(error) {
  const readableError = new Error(
    error.response?.data?.message || error.message || "The request could not be completed."
  );
  readableError.fieldErrors = error.response?.data?.errors || {};
  return readableError;
}

function TransactionProvider({ children }) {
  const [transactions, dispatch] = useReducer(transactionReducer, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch the saved data and let the pages offer the same function for retrying.
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTransactions({ all: true });
      dispatch({ type: "SET", payload: data });
    } catch (requestError) {
      const readableError = makeReadableError(requestError);
      setError(readableError.message);
      throw readableError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load once when the app starts; the promise callbacks update state after the request finishes.
    let isMounted = true;
    getTransactions({ all: true })
      .then((data) => {
        if (isMounted) dispatch({ type: "SET", payload: data });
      })
      .catch((requestError) => {
        if (isMounted) setError(makeReadableError(requestError).message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const addTransaction = useCallback(async (values) => {
    try {
      const created = await saveTransaction(values);
      dispatch({ type: "ADD", payload: created });
      return created;
    } catch (requestError) {
      throw makeReadableError(requestError);
    }
  }, []);

  const updateTransaction = useCallback(async (id, values) => {
    try {
      const updated = await saveUpdatedTransaction(id, values);
      dispatch({ type: "UPDATE", payload: updated });
      return updated;
    } catch (requestError) {
      throw makeReadableError(requestError);
    }
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    try {
      await removeTransaction(id);
      dispatch({ type: "DELETE", payload: id });
    } catch (requestError) {
      throw makeReadableError(requestError);
    }
  }, []);

  const value = useMemo(
    () => ({ transactions, loading, error, reload, addTransaction, updateTransaction, deleteTransaction }),
    [transactions, loading, error, reload, addTransaction, updateTransaction, deleteTransaction]
  );

  return <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>;
}

export default TransactionProvider;
