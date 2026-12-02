import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from "../api/categories";

function getError(error: unknown) {
  if (!(error instanceof Error)) {
    return "Something went wrong";
  }

  if (error.message.includes("409")) {
    return "This category is still used by products and cannot be deleted.";
  }

  return error.message;
}

export default function CategoryPage() {
  const { auth } = useAuth();

  const canManage =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCategories() {
    setLoading(true);
    setError("");

    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function startCreate() {
    if (!canManage) return;

    setName("");
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function startEdit(category: Category) {
    if (!canManage) return;

    setName(category.name);
    setEditingId(category.id);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canManage) return;

    const categoryName = name.trim();

    if (!categoryName) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingId !== null) {
        await updateCategory(editingId, {
          name: categoryName,
        });

        setNotice("Category updated successfully.");
      } else {
        await createCategory({
          name: categoryName,
        });

        setNotice("Category created successfully.");
      }

      setName("");
      setEditingId(null);
      setShowForm(false);

      await loadCategories();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!canManage) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteCategory(id);

      setCategories((current) =>
        current.filter((category) => category.id !== id)
      );

      setNotice("Category deleted successfully.");
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>Organize products by category.</p>
        </div>

        {canManage && (
          <button className="primary-button" onClick={startCreate}>
            + Add Category
          </button>
        )}
      </div>

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      {!canManage && (
        <p className="permission-notice">
          You have read-only access to categories.
        </p>
      )}

      {showForm && canManage && (
        <form className="panel category-form" onSubmit={handleSubmit}>
          <h2>
            {editingId !== null ? "Edit Category" : "Create Category"}
          </h2>

          <label>
            Category Name
            <input
              value={name}
              maxLength={100}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter category name"
            />
          </label>

          <div className="form-actions">
            <button className="primary-button" disabled={saving}>
              {saving ? "Saving..." : "Save Category"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        <div className="toolbar">
          <h2>Category List ({categories.length})</h2>
        </div>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="empty-state">No categories found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.id}</td>
                    <td>{category.name}</td>

                    {canManage && (
                      <td>
                        <div className="action-buttons">
                          <button
                            className="secondary-button"
                            onClick={() => startEdit(category)}
                          >
                            Edit
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => handleDelete(category.id)}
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
