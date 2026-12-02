import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  stockIn,
  stockOut,
  getTransactions,
  type InventoryTransaction,
  type TransactionType,
  type TransactionRequest,
} from "../api/transactions";

import {
  getProducts,
  type Product,
} from "../api/products";

import {
  getWarehouses,
  type Warehouse,
} from "../api/warehouses";

import {
  getInventory,
  type Inventory,
} from "../api/inventory";

export default function TransactionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [transactions, setTransactions] =
    useState<InventoryTransaction[]>([]);

  const [type, setType] =
    useState<TransactionType>("IN");

  const [productId, setProductId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");

  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        productData,
        warehouseData,
        inventoryData,
        transactionData,
      ] = await Promise.all([
        getProducts(),
        getWarehouses(),
        getInventory(),
        getTransactions(),
      ]);

      setProducts(productData);
      setWarehouses(warehouseData);
      setInventory(inventoryData);
      setTransactions(transactionData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load transaction data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function getProductName(id: number) {
    return (
      products.find((product) => product.id === id)
        ?.name ?? `Product #${id}`
    );
  }

  function getWarehouseName(id: number) {
    return (
      warehouses.find((warehouse) => warehouse.id === id)
        ?.name ?? `Warehouse #${id}`
    );
  }

  const currentStock =
    inventory.find(
      (item) =>
        item.productId === Number(productId) &&
        item.warehouseId === Number(warehouseId)
    )?.quantity ?? 0;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving || loading) return;

    setError("");
    setNotice("");

    const amount = Number(quantity);

    if (!productId || !warehouseId) {
      setError("Please select a product and warehouse.");
      return;
    }

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError("Quantity must be a positive integer.");
      return;
    }

    const payload: TransactionRequest = {
      productId: Number(productId),
      warehouseId: Number(warehouseId),
      quantity: amount,
      note: note.trim(),
    };

    setSaving(true);

    try {
      if (type === "IN") {
        await stockIn(payload);
        setNotice("Stock in completed successfully.");
      } else {
        await stockOut(payload);
        setNotice("Stock out completed successfully.");
      }

      setQuantity("");
      setNote("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Transaction failed."
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredTransactions = transactions
    .filter((transaction) => {
      const matchesType =
        !typeFilter ||
        transaction.transactionType === typeFilter;

      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        getProductName(transaction.productId)
          .toLowerCase()
          .includes(keyword) ||
        getWarehouseName(transaction.warehouseId)
          .toLowerCase()
          .includes(keyword) ||
        (transaction.note ?? "")
          .toLowerCase()
          .includes(keyword);

      return matchesType && matchesSearch;
    })
    .sort((a, b) => b.id - a.id);

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>Record stock movements and view transaction history.</p>
        </div>

        <button
          className="primary-button"
          disabled={loading || saving}
          onClick={() => void loadData()}
        >
          Refresh
        </button>
      </div>

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      <form
        className="panel product-form"
        onSubmit={handleSubmit}
      >
        <h2>New Transaction</h2>

        <div className="transaction-switch">
          <button
            type="button"
            disabled={saving}
            className={
              type === "IN"
                ? "transaction-option selected-in"
                : "transaction-option"
            }
            onClick={() => setType("IN")}
          >
            + Stock In
          </button>

          <button
            type="button"
            disabled={saving}
            className={
              type === "OUT"
                ? "transaction-option selected-out"
                : "transaction-option"
            }
            onClick={() => setType("OUT")}
          >
            − Stock Out
          </button>
        </div>

        <div className="form-grid">
          <label>
            Product
            <select
              required
              disabled={loading || saving}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              <option value="">Select product</option>

              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
          </label>

          <label>
            Warehouse
            <select
              required
              disabled={loading || saving}
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
            >
              <option value="">Select warehouse</option>

              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </label>

          {productId && warehouseId && !loading && (
            <div className="stock-info full-width">
              Current Stock: <strong>{currentStock}</strong> units
              <span className="stock-hint">
                Last loaded quantity
              </span>
            </div>
          )}

          <label>
            Quantity
            <input
              type="number"
              min="1"
              step="1"
              required
              disabled={saving}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
            />
          </label>

          <label className="full-width">
            Note
            <textarea
              value={note}
              disabled={saving}
              maxLength={255}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional transaction note"
            />
          </label>
        </div>

        {type === "OUT" &&
          productId &&
          warehouseId &&
          !loading &&
          Number(quantity) > currentStock && (
            <p className="error">
              Requested quantity exceeds the last loaded stock.
            </p>
          )}

        <div className="form-actions">
          <button
            className={
              type === "IN"
                ? "primary-button"
                : "danger-button"
            }
            disabled={saving || loading}
          >
            {saving
              ? "Processing..."
              : type === "IN"
                ? "Confirm Stock In"
                : "Confirm Stock Out"}
          </button>
        </div>
      </form>

      <div className="panel">
        <div className="toolbar">
          <h2>
            Transaction History ({filteredTransactions.length})
          </h2>
        </div>

        <div className="history-filters">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Transactions</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
          </select>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, warehouse or note..."
          />
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : filteredTransactions.length === 0 ? (
          <p className="empty-state">
            No transactions found.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Warehouse</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Note</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.id}</td>

                    <td>
                      {getProductName(transaction.productId)}
                    </td>

                    <td>
                      {getWarehouseName(transaction.warehouseId)}
                    </td>

                    <td>
                      <span
                        className={
                          transaction.transactionType === "IN"
                            ? "stock-badge stock-normal"
                            : "stock-badge stock-out"
                        }
                      >
                        {transaction.transactionType}
                      </span>
                    </td>

                    <td
                      className={
                        transaction.transactionType === "IN"
                          ? "positive-text"
                          : "danger-text"
                      }
                    >
                      {transaction.transactionType === "IN"
                        ? "+"
                        : "-"}
                      {transaction.quantity}
                    </td>

                    <td>{transaction.note || "-"}</td>

                    <td>
                      {String(transaction.createdAt ?? "-")
                        .replace("T", " ")}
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
