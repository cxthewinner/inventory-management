import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  getUsers,
  getUser,
  createUser,
  type User,
  type UserRole,
} from "../api/users";

import { useAuth } from "../auth/AuthContext";

function getError(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong.";
}

export default function UserManagementPage() {
  const { auth } = useAuth();

  const isAdmin = auth?.user.role === "ADMIN";

  const [users, setUsers] = useState<User[]>([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] =
    useState<UserRole | "">("");

  const [showForm, setShowForm] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("STAFF");

  const [selectedUser, setSelectedUser] =
    useState<User | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadUsers();
    } else {
      setLoading(false);
    }
  }, [isAdmin, loadUsers]);

  function resetForm() {
    setUsername("");
    setEmail("");
    setPassword("");
    setRole("STAFF");
  }

  function openCreateForm() {
    resetForm();
    setError("");
    setNotice("");
    setShowForm(true);
    setSelectedUser(null);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!isAdmin || saving) return;

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (
      cleanUsername.length < 3 ||
      cleanUsername.length > 50
    ) {
      setError("Username must contain 3–50 characters.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain 8–72 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await createUser({
        username: cleanUsername,
        email: cleanEmail,
        password,
        role,
      });

      setNotice(`User ${cleanUsername} created successfully.`);

      resetForm();
      setShowForm(false);

      await loadUsers();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleViewDetails(id: number) {
    setSelectedUser(null);
    setDetailsLoading(true);
    setError("");

    try {
      const data = await getUser(id);
      setSelectedUser(data);
    } catch (err) {
      setError(getError(err));
    } finally {
      setDetailsLoading(false);
    }
  }

  const filteredUsers = users.filter((user) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      user.username.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesRole =
      roleFilter === "" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const enabledCount = users.filter(
    (user) => user.enabled
  ).length;

  const disabledCount = users.length - enabledCount;

  if (!isAdmin) {
    return (
      <section className="page">
        <h1>Access Denied</h1>
        <p className="permission-notice">
          Only ADMIN users can access User Management.
        </p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Manage system users and their roles.</p>
        </div>

        <div className="form-actions">
          <button
            className="secondary-button"
            disabled={loading}
            onClick={() => void loadUsers()}
          >
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={openCreateForm}
          >
            + Create User
          </button>
        </div>
      </div>

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Users</span>
          <strong>{loading ? "—" : users.length}</strong>
        </div>

        <div className="stat-card">
          <span>Enabled Accounts</span>
          <strong className="positive-text">
            {loading ? "—" : enabledCount}
          </strong>
        </div>

        <div className="stat-card">
          <span>Disabled Accounts</span>
          <strong className="danger-text">
            {loading ? "—" : disabledCount}
          </strong>
        </div>
      </div>

      {showForm && (
        <form
          className="panel product-form"
          onSubmit={handleSubmit}
        >
          <h2>Create New User</h2>

          <div className="form-grid">
            <label>
              Username
              <input
                value={username}
                required
                minLength={3}
                maxLength={50}
                disabled={saving}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={email}
                required
                maxLength={120}
                disabled={saving}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                required
                minLength={8}
                maxLength={72}
                disabled={saving}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </label>

            <label>
              User Role
              <select
                value={role}
                disabled={saving}
                onChange={(e) =>
                  setRole(e.target.value as UserRole)
                }
              >
                <option value="STAFF">STAFF</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>
          </div>

          <div className="form-actions">
            <button
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create User"}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={saving}
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {selectedUser && (
        <div className="panel user-details">
          <div className="toolbar">
            <h2>User Details</h2>

            <button
              className="secondary-button"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>

          <div className="user-detail-grid">
            <div>
              <span>User ID</span>
              <strong>{selectedUser.id}</strong>
            </div>

            <div>
              <span>Username</span>
              <strong>{selectedUser.username}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{selectedUser.email}</strong>
            </div>

            <div>
              <span>Role</span>
              <strong>{selectedUser.role}</strong>
            </div>

            <div>
              <span>Account Status</span>
              <strong>
                {selectedUser.enabled ? "Enabled" : "Disabled"}
              </strong>
            </div>

            <div>
              <span>Created At</span>
              <strong>
                {selectedUser.createdAt
                  ? new Date(selectedUser.createdAt).toLocaleString()
                  : "-"}
              </strong>
            </div>
          </div>
        </div>
      )}

      {detailsLoading && (
        <p>Loading user details...</p>
      )}

      <div className="panel">
        <div className="toolbar">
          <h2>User List ({filteredUsers.length})</h2>
        </div>

        <div className="history-filters">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search username or email..."
          />

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as UserRole | "")
            }
          >
            <option value="">All Roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="MANAGER">MANAGER</option>
            <option value="STAFF">STAFF</option>
          </select>
        </div>

        {loading ? (
          <p>Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="empty-state">No users found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>

                    <td>
                      <span className={`role-badge role-${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          user.enabled
                            ? "stock-badge stock-normal"
                            : "stock-badge stock-out"
                        }
                      >
                        {user.enabled ? "Enabled" : "Disabled"}
                      </span>
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <button
                        className="secondary-button"
                        onClick={() =>
                          void handleViewDetails(user.id)
                        }
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
