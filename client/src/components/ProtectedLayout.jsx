// ProtectedLayout.jsx: keeps private pages behind sign-in and loads their shared data.
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TransactionProvider from "../context/TransactionProvider";
import Loader from "./Loader";

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <main className="container"><Loader label="Checking your session…" /></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <TransactionProvider>
      <main className="container"><Outlet /></main>
    </TransactionProvider>
  );
}

export default ProtectedLayout;
