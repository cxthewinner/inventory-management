import { useEffect, useState, type FormEvent } from "react";

import {
  getWarehouses,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  type Warehouse,
} from "../api/warehouses";

import { useAuth } from "../auth/AuthContext";

function getError(error: unknown) {
  if (!(error instanceof Error)) {
    return "Something went wrong.";
  }

  if (error.message.includes("409")) {
    return "This warehouse is still in use and cannot be deleted.";
  }

  if (error.message.includes("403")) {
    return "You do not have permission to perform this operation.";
  }

  return error.message;
}

export default function WarehousePage() {
  const { auth } = useAuth();

  const canManage =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadWarehouses() {
    setLoading(true);

    try {
      const data = await getWarehouses();
      setWarehouses(data);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWarehouses();
  }, []);

  function startCreate() {
    setName("");
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function startEdit(warehouse: Warehouse) {
    setName(warehouse.name);
    setEditingId(warehouse.id);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canManage) return;

    const warehouseName = name.trim();

    if (!warehouseName || warehouseName.length > 100) {
      setError("Please enter a valid warehouse name.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingId !== null) {
        await updateWarehouse(editingId, {
          name: warehouseName,
        });

        setNotice("Warehouse updated successfully.");
      } else {
        await createWarehouse({
          name: warehouseName,
        });

        setNotice("Warehouse created successfully.");
      }

      setName("");
      setEditingId(null);
      setShowForm(false);

      await loadWarehouses();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!canManage) return;

    if (!window.confirm("Delete this warehouse?")) {
      return;
    }

    setError("");
    setNotice("");

    try {
      await deleteWarehouse(id);

      setWarehouses((current) =>
        current.filter((warehouse) => warehouse.id !== id)
      );

      setNotice("Warehouse deleted successfully.");
    } catch (err) {
      setError(getError(err));
    }
  }

  const filteredWarehouses = warehouses.filter((warehouse) =>
    warehouse.name.toLowerCase().includes(
      search.toLowerCase().trim()
    )
  );

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Warehouses</h1>
          <p>Manage warehouse locations.</p>
        </div>

        {canManage && (
          <button
            className="primary-button"
            onClick={startCreate}
          >
            + Add Warehouse
          </button>
        )}
      </div>

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      {!canManage && (
        <p className="permission-notice">
          You have read-only access to warehouses.
        </p>
      )}

      {showForm && canManage && (
        <form
          className="panel category-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId !== null
              ? "Edit Warehouse"
              : "Create Warehouse"}
          </h2>

          <label>
            Warehouse Name
            <input
              value={name}
              maxLength={100}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter warehouse name"
            />
          </label>

          <div className="form-actions">
            <button
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Warehouse"}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={saving}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        <div className="toolbar">
          <h2>
            Warehouse List ({filteredWarehouses.length})
          </h2>

          <input
            className="search-input"
            placeholder="Search warehouse..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading warehouses...</p>
        ) : filteredWarehouses.length === 0 ? (
          <p className="empty-state">No warehouses found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Warehouse Name</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredWarehouses.map((warehouse) => (
                  <tr key={warehouse.id}>
                    <td>{warehouse.id}</td>
                    <td>{warehouse.name}</td>

                    {canManage && (
                      <td>
                        <div className="action-buttons">
                          <button
                            className="secondary-button"
                            onClick={() => startEdit(warehouse)}
                          >
                            Edit
                          </button>

                          <button
                            className="danger-button"
                            onClick={() =>
                              handleDelete(warehouse.id)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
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
