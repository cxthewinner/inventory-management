import {
  NavLink,
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export default function AppLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-layout">
      <header className="app-header">
        <Link to="/" className="brand">
          Inventory Manager
        </Link>

        <nav className="main-nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>

          <NavLink to="/products">
            Products
          </NavLink>

          <NavLink to="/categories">
            Categories
          </NavLink>

          <NavLink to="/warehouses">
            Warehouses
          </NavLink>

          <NavLink to="/inventory">
            Inventory
          </NavLink>

          <NavLink to="/transactions">
            Transactions
          </NavLink>

          <NavLink to="/transfers">
            Transfers
          </NavLink>
        </nav>

        <div className="header-user">
          <span>
            {auth?.user.username} · {auth?.user.role}
          </span>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
