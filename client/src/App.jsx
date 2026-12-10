// App.jsx: sets up account pages and keeps transaction pages behind sign-in.
import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./App.css";
import Navbar from "./components/Navbar";
import ProtectedLayout from "./components/ProtectedLayout";
import { AuthProvider } from "./context/AuthProvider.jsx";
import HomePage from "./pages/HomePage.jsx";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Transactions from "./pages/Transactions";
import Accounts from "./pages/Accounts";
import Recurring from "./pages/Recurring";

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("spendwise-theme") || "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("spendwise-theme", theme);
  }, [theme]);

  return (
    <AuthProvider>
      <div className="app-shell">
        <Navbar theme={theme} onToggleTheme={() => setTheme((current) => current === "light" ? "dark" : "light")} />
        <div className="route-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/accounts" element={<Accounts />} />
              <Route path="/recurring" element={<Recurring />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
    </AuthProvider>
  );
}

export default App;
