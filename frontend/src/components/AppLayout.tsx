import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import Icon from "./Icon";

const navigationGroups = [
  {
    title: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/", icon: "dashboard" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Products", path: "/products", icon: "box" },
      { name: "Categories", path: "/categories", icon: "tag" },
      { name: "Warehouses", path: "/warehouses", icon: "warehouse" },
      { name: "Inventory", path: "/inventory", icon: "layers" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { name: "Transactions", path: "/transactions", icon: "transaction" },
      { name: "Transfers", path: "/transfers", icon: "transfer" },
    ],
  },
];

export default function AppLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = auth?.user.role === "ADMIN";

  const groups = isAdmin
    ? [
        ...navigationGroups,
        {
          title: "ADMINISTRATION",
          items: [
            { name: "Users", path: "/users", icon: "users" },
          ],
        },
      ]
    : navigationGroups;

  const allPages = groups.flatMap((group) => group.items);

  const currentPage =
    allPages.find((item) => item.path === location.pathname)
      ?.name ?? "Overview";

  const searchResults = allPages.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
        searchRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleShortcut);

    return () =>
      window.removeEventListener("keydown", handleShortcut);
  }, []);

  function openPage(path: string) {
    navigate(path);
    setSearch("");
    setSearchOpen(false);
    setMenuOpen(false);
    searchRef.current?.blur();
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-layout">
      {menuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <Link
          to="/"
          className="sidebar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <div className="sidebar-logo">
            <Icon name="box" size={25} />
          </div>

          <div>
            <strong>Inventory</strong>
            <span>Management System</span>
          </div>
        </Link>

        <div className="workspace-card">
          <div className="workspace-avatar">IM</div>
          <div>
            <strong>My workspace</strong>
            <span>Inventory operations</span>
          </div>
        </div>

        <nav
          className="sidebar-navigation"
          aria-label="Main navigation"
        >
          {groups.map((group) => (
            <div className="sidebar-group" key={group.title}>
              <p className="sidebar-group-title">
                {group.title}
              </p>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className="sidebar-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name={item.icon} size={19} />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-row">
            <span className="status-dot" />
            <span>Inventory workspace</span>
          </div>

          <span>Version 1.0</span>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <button
              className="mobile-menu-button icon-button"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name="menu" size={22} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <Icon name="chevron" size={14} />
              <strong>{currentPage}</strong>
            </div>
          </div>

          <div
            className="global-search"
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null
                )
              ) {
                setSearchOpen(false);
              }
            }}
          >
            <div className="global-search-field">
              <Icon name="search" size={17} />

              <input
                ref={searchRef}
                value={search}
                placeholder="Find a page..."
                aria-label="Find a page"
                aria-expanded={searchOpen}
                aria-controls="page-search-results"
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    searchOpen &&
                    searchResults.length > 0
                  ) {
                    openPage(searchResults[0].path);
                  }
                }}
              />

              <kbd>Ctrl K</kbd>
            </div>

            {searchOpen && (
              <div
                className="search-dropdown"
                id="page-search-results"
              >
                <span className="search-dropdown-label">
                  QUICK NAVIGATION
                </span>

                {searchResults.length === 0 ? (
                  <p className="search-empty">
                    No matching pages
                  </p>
                ) : (
                  searchResults.map((item) => (
                    <button
                      className="search-result"
                      key={item.path}
                      onClick={() => openPage(item.path)}
                    >
                      <Icon name={item.icon} size={17} />
                      <span>{item.name}</span>
                      <Icon name="arrow" size={14} />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="admin-account">
            <div className="user-avatar">
              {auth?.user.username?.slice(0, 2).toUpperCase() ?? "U"}
            </div>

            <div className="admin-account-info">
              <strong>{auth?.user.username}</strong>
              <span>{auth?.user.role}</span>
            </div>

            <button
              className="icon-button logout-button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <Icon name="logout" size={19} />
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