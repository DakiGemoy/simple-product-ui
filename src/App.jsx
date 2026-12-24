import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthPage from "./pages/AuthPage.jsx";
import ProductFormPage from "./pages/ProductFormPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("accessToken"));
  const navigate = useNavigate();

  function signIn(accessToken) {
    localStorage.setItem("accessToken", accessToken);
    setToken(accessToken);
    navigate("/", { replace: true });
  }

  function signOut() {
    localStorage.removeItem("accessToken");
    setToken(null);
    navigate("/login", { replace: true });
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <AuthPage mode="login" onSignIn={signIn} />}
      />
      <Route
        path="/register"
        element={token ? <Navigate to="/" replace /> : <AuthPage mode="register" />}
      />
      <Route
        path="/"
        element={token ? <ProductsPage token={token} onSignOut={signOut} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/products/new"
        element={token ? <ProductFormPage token={token} onSignOut={signOut} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/products/:id"
        element={token ? <ProductFormPage token={token} onSignOut={signOut} /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to={token ? "/" : "/login"} replace />} />
    </Routes>
  );
}
