import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

const navigationGroups = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", path: "/", symbol: "DB" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Products", path: "/products", symbol: "PR" },
      { name: "Categories", path: "/categories", symbol: "CA" },
      { name: "Warehouses", path: "/warehouses", symbol: "WH" },
      { name: "Inventory", path: "/inventory", symbol: "IV" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      {
        name: "Transactions",
        path: "/transactions",
        symbol: "TX",
      },
      {
        name: "Transfers",
        path: "/transfers",
        symbol: "TF",
      },
    ],
  },
];

export default function AppLayout() {
  const { auth, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = auth?.user.role === "ADMIN";

  const currentPage =
    navigationGroups
      .flatMap((group) => group.items)
      .find((item) => item.path === location.pathname)
      ?.name ??
    (location.pathname === "/users"
      ? "User Management"
      : "Inventory Management");

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-layout">

      <aside className="sidebar">
        <Link to="/" className="sidebar-brand">
          <div className="sidebar-logo">
            IM
          </div>

          <div>
            <strong>Inventory</strong>
            <span>Management System</span>
          </div>
        </Link>

        <nav className="sidebar-navigation">
          {navigationGroups.map((group) => (
            <div
              className="sidebar-group"
              key={group.title}
            >
              <p className="sidebar-group-title">
                {group.title}
              </p>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className="sidebar-link"
                >
                  <span className="sidebar-symbol">
                    {item.symbol}
                  </span>

                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}

          {isAdmin && (
            <div className="sidebar-group">
              <p className="sidebar-group-title">
                ADMINISTRATION
              </p>

              <NavLink
                to="/users"
                className="sidebar-link"
              >
                <span className="sidebar-symbol">
                  US
                </span>

                <span>Users</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <span>Inventory Management</span>
          <span>MVP · v1.0</span>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="breadcrumb">
            <span>Inventory Management</span>
            <span>/</span>
            <strong>{currentPage}</strong>
          </div>

          <div className="admin-account">
            <div className="user-avatar">
              {auth?.user.username
                ?.charAt(0)
                .toUpperCase() ?? "U"}
            </div>

            <div className="admin-account-info">
              <strong>{auth?.user.username}</strong>

              <span>{auth?.user.role}</span>
            </div>

            <button
              className="secondary-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
