// HomePage.jsx: shows the visitor landing page or the signed-in user's dashboard.
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext.js";
import TransactionProvider from "../context/TransactionProvider.jsx";
import Dashboard from "./Dashboard.jsx";
import Landing from "./Landing.jsx";
import Loader from "../components/Loader.jsx";

function HomePage() {
  const { user, loading } = useAuth();
  useEffect(() => { document.title = user ? "Dashboard | SpendWise" : "SpendWise | Personal finance, made clear"; }, [user]);
  if (loading) return <main className="container"><Loader label="Checking your session…" /></main>;
  if (!user) return <Landing />;
  return <TransactionProvider><main className="container"><Dashboard /></main></TransactionProvider>;
}

export default HomePage;
