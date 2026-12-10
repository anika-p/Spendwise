// TransactionContext.js: creates the shared "noticeboard" and a helper to read it
import { createContext, useContext } from "react";

// createContext makes an empty noticeboard. The Provider (next file) fills it.
export const TransactionContext = createContext(null);

// A custom hook: any component calls useTransactions() to read the noticeboard.
// A custom hook is just a function whose name starts with "use".
export function useTransactions() {
  const context = useContext(TransactionContext);

  // If this is null, the component is outside the Provider, which is a mistake
  if (context === null) {
    throw new Error("useTransactions must be used inside <TransactionProvider>");
  }

  return context;
}