import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  createTransfer,
  getTransfers,
  type WarehouseTransfer,
  type TransferRequest,
} from "../api/transfers";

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

import { useAuth } from "../auth/AuthContext";

export default function TransferPage() {
  const { auth } = useAuth();

  const canTransfer =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [transfers, setTransfers] =
    useState<WarehouseTransfer[]>([]);

  const [productId, setProductId] = useState("");
  const [sourceWarehouseId, setSourceWarehouseId] = useState("");
  const [targetWarehouseId, setTargetWarehouseId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");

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
        transferData,
      ] = await Promise.all([
        getProducts(),
        getWarehouses(),
        getInventory(),
        getTransfers(),
      ]);

      setProducts(productData);
      setWarehouses(warehouseData);
      setInventory(inventoryData);
      setTransfers(transferData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load transfer data."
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

  function getStock(warehouseId: string) {
    return (
      inventory.find(
        (item) =>
          item.productId === Number(productId) &&
          item.warehouseId === Number(warehouseId)
      )?.quantity ?? 0
    );
  }

  const sourceStock = getStock(sourceWarehouseId);
  const targetStock = getStock(targetWarehouseId);

  const amount = Number(quantity);

  const canPreview =
    Boolean(productId && sourceWarehouseId && targetWarehouseId) &&
    sourceWarehouseId !== targetWarehouseId &&
    Number.isSafeInteger(amount) &&
    amount > 0 &&
    amount <= sourceStock;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canTransfer || saving || loading) return;

    setError("");
    setNotice("");

    if (
      !productId ||
      !sourceWarehouseId ||
      !targetWarehouseId
    ) {
      setError("Please select a product and both warehouses.");
      return;
    }

    if (sourceWarehouseId === targetWarehouseId) {
      setError("Source and target warehouses must be different.");
      return;
    }

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError("Quantity must be a positive integer.");
      return;
    }

    const confirmed = window.confirm(
      `Transfer ${amount} units from ` +
      `${getWarehouseName(Number(sourceWarehouseId))} to ` +
      `${getWarehouseName(Number(targetWarehouseId))}?`
    );

    if (!confirmed) return;

    const payload: TransferRequest = {
      productId: Number(productId),
      sourceWarehouseId: Number(sourceWarehouseId),
      targetWarehouseId: Number(targetWarehouseId),
      quantity: amount,
      note: note.trim(),
    };

    setSaving(true);

    try {
      await createTransfer(payload);

      setNotice("Warehouse transfer completed successfully.");

      setQuantity("");
      setNote("");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Warehouse transfer failed."
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredTransfers = transfers
    .filter((transfer) => {
      const keyword = search.trim().toLowerCase();

      return (
        getProductName(transfer.productId)
          .toLowerCase()
          .includes(keyword) ||
        getWarehouseName(transfer.sourceWarehouseId)
          .toLowerCase()
          .includes(keyword) ||
        getWarehouseName(transfer.targetWarehouseId)
          .toLowerCase()
          .includes(keyword) ||
        (transfer.note ?? "")
          .toLowerCase()
          .includes(keyword)
      );
    })
    .sort((a, b) => b.id - a.id);

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Warehouse Transfers</h1>
          <p>Move inventory between warehouse locations.</p>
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

      {!canTransfer && (
        <p className="permission-notice">
          You have read-only access to warehouse transfers.
        </p>
      )}

      {canTransfer && (
        <form
          className="panel product-form"
          onSubmit={handleSubmit}
        >
          <h2>New Transfer</h2>

          <div className="form-grid">
            <label className="full-width">
              Product
              <select
                required
                disabled={loading || saving}
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                <option value="">Select product</option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Source Warehouse
              <select
                required
                disabled={loading || saving}
                value={sourceWarehouseId}
                onChange={(e) => {
                  const value = e.target.value;
                  setSourceWarehouseId(value);

                  if (value === targetWarehouseId) {
                    setTargetWarehouseId("");
                  }
                }}
              >
                <option value="">Select source warehouse</option>

                {warehouses.map((warehouse) => (
                  <option
                    key={warehouse.id}
                    value={warehouse.id}
                  >
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Target Warehouse
              <select
                required
                disabled={loading || saving}
                value={targetWarehouseId}
                onChange={(e) =>
                  setTargetWarehouseId(e.target.value)
                }
              >
                <option value="">Select target warehouse</option>

                {warehouses
                  .filter(
                    (warehouse) =>
                      warehouse.id !== Number(sourceWarehouseId)
                  )
                  .map((warehouse) => (
                    <option
                      key={warehouse.id}
                      value={warehouse.id}
                    >
                      {warehouse.name}
                    </option>
                  ))}
              </select>
            </label>

            {productId &&
              sourceWarehouseId &&
              !loading && (
                <div className="stock-info">
                  Source Stock: <strong>{sourceStock}</strong>
                </div>
              )}

            {productId &&
              targetWarehouseId &&
              !loading && (
                <div className="stock-info">
                  Target Stock: <strong>{targetStock}</strong>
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
                placeholder="Enter transfer quantity"
              />
            </label>

            <label className="full-width">
              Note
              <textarea
                value={note}
                disabled={saving}
                maxLength={255}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional transfer note"
              />
            </label>
          </div>

          {productId &&
            sourceWarehouseId &&
            !loading &&
            amount > sourceStock && (
              <p className="error">
                Requested quantity exceeds the last loaded
                source stock.
              </p>
            )}

          {canPreview && !loading && (
            <div className="transfer-preview">
              <h3>Transfer Preview</h3>

              <p>
                Estimated stock after transfer
                (based on last loaded data)
              </p>

              <div className="transfer-preview-grid">
                <div className="transfer-location">
                  <span>
                    {getWarehouseName(Number(sourceWarehouseId))}
                  </span>

                  <strong>
                    {sourceStock} → {sourceStock - amount}
                  </strong>
                </div>

                <div className="transfer-direction">
                  → {amount} units →
                </div>

                <div className="transfer-location">
                  <span>
                    {getWarehouseName(Number(targetWarehouseId))}
                  </span>

                  <strong>
                    {targetStock} → {targetStock + amount}
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              className="primary-button"
              disabled={saving || loading}
            >
              {saving ? "Processing..." : "Confirm Transfer"}
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        <div className="toolbar">
          <h2>Transfer History ({filteredTransfers.length})</h2>

          <input
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transfers..."
          />
        </div>

        {loading ? (
          <p>Loading transfers...</p>
        ) : filteredTransfers.length === 0 ? (
          <p className="empty-state">
            No transfers found.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Source Warehouse</th>
                  <th>Target Warehouse</th>
                  <th>Quantity</th>
                  <th>Note</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransfers.map((transfer) => (
                  <tr key={transfer.id}>
                    <td>{transfer.id}</td>

                    <td>
                      {getProductName(transfer.productId)}
                    </td>

                    <td>
                      {getWarehouseName(
                        transfer.sourceWarehouseId
                      )}
                    </td>

                    <td>
                      {getWarehouseName(
                        transfer.targetWarehouseId
                      )}
                    </td>

                    <td>
                      <strong>{transfer.quantity}</strong>
                    </td>

                    <td>{transfer.note || "-"}</td>

                    <td>
                      {String(transfer.createdAt ?? "-")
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
