import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import WarehousePage from "./pages/WarehousePage";
import InventoryPage from "./pages/InventoryPage";
import TransactionPage from "./pages/TransactionPage";
import TransferPage from "./pages/TransferPage";

import AppLayout from "./components/AppLayout";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route
                path="/"
                element={<DashboardPage />}
              />

              <Route
                path="/products"
                element={<ProductPage />}
              />

              <Route
                path="/categories"
                element={<CategoryPage />}
              />

              <Route
                path="/warehouses"
                element={<WarehousePage />}
              />

              <Route
                path="/inventory"
                element={<InventoryPage />}
              />

              <Route
                path="/transactions"
                element={<TransactionPage />}
              />

              <Route
                path="/transfers"
                element={<TransferPage />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
