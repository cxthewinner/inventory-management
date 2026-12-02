import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  type Product,
  type ProductRequest,
} from "../api/products";

import {
  getCategories,
  type Category,
} from "../api/categories";

interface ProductForm {
  sku: string;
  name: string;
  description: string;
  price: string;
  categoryId: string;
}

const emptyForm: ProductForm = {
  sku: "",
  name: "",
  description: "",
  price: "",
  categoryId: "",
};

function getError(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong";
}

export default function ProductPage() {
  const { auth } = useAuth();

  const canManage =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [productData, categoryData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function startCreate() {
    if (!canManage) return;

    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function startEdit(product: Product) {
    if (!canManage) return;

    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description ?? "",
      price: String(product.price),
      categoryId: String(product.categoryId),
    });

    setEditingId(product.id);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canManage) return;

    setError("");
    setNotice("");

    const payload: ProductRequest = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      categoryId: Number(form.categoryId),
    };

    if (
      !payload.sku ||
      !payload.name ||
      !Number.isFinite(payload.price) ||
      payload.price < 0 ||
      !payload.categoryId
    ) {
      setError("Please enter valid product information.");
      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await updateProduct(editingId, payload);
        setNotice("Product updated successfully.");
      } else {
        await createProduct(payload);
        setNotice("Product created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!canManage) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteProduct(id);

      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );

      setNotice("Product deleted successfully.");
    } catch (err) {
      setError(getError(err));
    }
  }

  const filteredProducts = products.filter((product) => {
    const categoryName =
      categories.find((c) => c.id === product.categoryId)?.name ?? "";

    const keyword = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword) ||
      categoryName.toLowerCase().includes(keyword)
    );
  });

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Manage your products and product information.</p>
        </div>

        {canManage && (
          <button className="primary-button" onClick={startCreate}>
            + Add Product
          </button>
        )}
      </div>

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      {!canManage && (
        <p className="permission-notice">
          You have read-only access to products.
        </p>
      )}

      {showForm && canManage && (
        <form className="panel product-form" onSubmit={handleSubmit}>
          <h2>{editingId !== null ? "Edit Product" : "Create Product"}</h2>

          <div className="form-grid">
            <label>
              SKU
              <input
                value={form.sku}
                maxLength={50}
                required
                onChange={(e) =>
                  setForm({ ...form, sku: e.target.value })
                }
              />
            </label>

            <label>
              Product Name
              <input
                value={form.name}
                maxLength={100}
                required
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label>
              Price
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                required
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
              />
            </label>

            <label>
              Category
              <select
                value={form.categoryId}
                required
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="full-width">
              Description
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="primary-button" disabled={saving}>
              {saving ? "Saving..." : "Save Product"}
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
          <h2>Product List ({filteredProducts.length})</h2>

          <input
            className="search-input"
            placeholder="Search name, SKU or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="empty-state">No products found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>SKU</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.sku}</td>
                    <td>{product.name}</td>

                    <td>
                      {categories.find(
                        (c) => c.id === product.categoryId
                      )?.name ?? "Unknown"}
                    </td>

                    <td>{Number(product.price).toFixed(2)}</td>

                    {canManage && (
                      <td>
                        <div className="action-buttons">
                          <button
                            className="secondary-button"
                            onClick={() => startEdit(product)}
                          >
                            Edit
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => handleDelete(product.id)}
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
