import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import StatCard from "../components/StatCard";

import {
  getProducts,
  type Product,
} from "../api/products";

import {
  getCategories,
  type Category,
} from "../api/categories";

import {
  getWarehouses,
  type Warehouse,
} from "../api/warehouses";

import {
  getInventory,
  type Inventory,
} from "../api/inventory";

import {
  getTransactions,
  type InventoryTransaction,
} from "../api/transactions";

import {
  getTransfers,
  type WarehouseTransfer,
} from "../api/transfers";

const LOW_STOCK_THRESHOLD = 10;

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function formatDate(value: string | null | undefined) {
  return value
    ? value.replace("T", " ").slice(0, 19)
    : "-";
}

export default function DashboardPage() {
  const { auth } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);

  const [transactions, setTransactions] =
    useState<InventoryTransaction[]>([]);

  const [transfers, setTransfers] =
    useState<WarehouseTransfer[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        productData,
        categoryData,
        warehouseData,
        inventoryData,
        transactionData,
        transferData,
      ] = await Promise.all([
        getProducts(),
        getCategories(),
        getWarehouses(),
        getInventory(),
        getTransactions(),
        getTransfers(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
      setWarehouses(warehouseData);
      setInventory(inventoryData);
      setTransactions(transactionData);
      setTransfers(transferData);

      setLastUpdated(
        new Date().toLocaleTimeString()
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const productMap = new Map(
    products.map((product) => [product.id, product])
  );

  const warehouseMap = new Map(
    warehouses.map((warehouse) => [
      warehouse.id,
      warehouse,
    ])
  );

  function getProductName(id: number) {
    return productMap.get(id)?.name ?? `Product #${id}`;
  }

  function getWarehouseName(id: number) {
    return warehouseMap.get(id)?.name ?? `Warehouse #${id}`;
  }

  const totalUnits = inventory.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const inventoryValue = inventory.reduce(
    (sum, item) => {
      const product = productMap.get(item.productId);

      const price = Number(product?.price ?? 0);

      return sum + price * item.quantity;
    },
    0
  );

  const lowStockRecords = inventory
    .filter(
      (item) =>
        item.quantity > 0 &&
        item.quantity <= LOW_STOCK_THRESHOLD
    )
    .sort((a, b) => a.quantity - b.quantity);

  const outOfStockRecords = inventory.filter(
    (item) => item.quantity === 0
  );

  const warehouseStock = warehouses
    .map((warehouse) => ({
      id: warehouse.id,
      name: warehouse.name,
      quantity: inventory
        .filter(
          (item) => item.warehouseId === warehouse.id
        )
        .reduce(
          (sum, item) => sum + item.quantity,
          0
        ),
    }))
    .sort((a, b) => b.quantity - a.quantity);

  const maxWarehouseStock = Math.max(
    1,
    ...warehouseStock.map((item) => item.quantity)
  );

  const recentTransactions = [...transactions]
    .sort((a, b) => b.id - a.id)
    .slice(0, 10);

  const recentTransfers = [...transfers]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const stockAlerts = [
    ...outOfStockRecords,
    ...lowStockRecords,
  ].slice(0, 10);

  const canTransfer =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  return (
    <section className="page dashboard-page">

      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back, {auth?.user.username}.
            Here is your inventory overview.
          </p>
        </div>

        <button
          className="primary-button"
          disabled={loading}
          onClick={() => void loadDashboard()}
        >
          {loading ? "Loading..." : "Refresh Dashboard"}
        </button>
      </div>

      {lastUpdated && (
        <p className="dashboard-updated">
          Last updated: {lastUpdated}
        </p>
      )}

      {error && (
        <div className="panel">
          <p className="error">
            {error}
          </p>

          <button
            className="secondary-button"
            onClick={() => void loadDashboard()}
            disabled={loading}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="panel">
          Loading dashboard data...
        </div>
      ) : !error && (
        <>
          {/* Statistics */}

          <div className="dashboard-stats-grid">
            <StatCard
              title="Total Products"
              value={formatNumber(products.length)}
              description="Registered products"
            />

            <StatCard
              title="Categories"
              value={formatNumber(categories.length)}
              description="Product categories"
            />

            <StatCard
              title="Warehouses"
              value={formatNumber(warehouses.length)}
              description="Warehouse locations"
            />

            <StatCard
              title="Total Units"
              value={formatNumber(totalUnits)}
              description="Units across all warehouses"
              tone="success"
            />

            <StatCard
              title="Inventory Value"
              value={inventoryValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              description="Product price × stock quantity"
            />

            <StatCard
              title="Low Stock Records"
              value={lowStockRecords.length}
              description="1–10 units per stock record"
              tone="warning"
            />

            <StatCard
              title="Out of Stock Records"
              value={outOfStockRecords.length}
              description="Zero units per stock record"
              tone="danger"
            />

            <StatCard
              title="Total Transfers"
              value={formatNumber(transfers.length)}
              description="Recorded warehouse transfers"
            />
          </div>

          {/* Quick Actions */}

          <div className="panel">
            <h2>Quick Actions</h2>

            <div className="quick-actions">
              <Link
                to="/products"
                className="quick-action"
              >
                <strong>Products</strong>
                <span>Browse product information</span>
              </Link>

              <Link
                to="/inventory"
                className="quick-action"
              >
                <strong>View Inventory</strong>
                <span>Check current stock levels</span>
              </Link>

              <Link
                to="/transactions"
                className="quick-action"
              >
                <strong>Stock In / Out</strong>
                <span>Record inventory movements</span>
              </Link>

              {canTransfer && (
                <Link
                  to="/transfers"
                  className="quick-action"
                >
                  <strong>Warehouse Transfer</strong>
                  <span>Move stock between locations</span>
                </Link>
              )}
            </div>
          </div>

          {/* Charts and Alerts */}

          <div className="dashboard-two-columns">

            <div className="panel">
              <div className="toolbar">
                <h2>Stock by Warehouse</h2>
              </div>

              {warehouseStock.length === 0 ? (
                <p className="empty-state">
                  No warehouses found.
                </p>
              ) : (
                <div className="warehouse-chart">
                  {warehouseStock.map((item) => (
                    <div
                      className="warehouse-chart-item"
                      key={item.id}
                    >
                      <div className="warehouse-chart-label">
                        <span>{item.name}</span>

                        <strong>
                          {formatNumber(item.quantity)} units
                        </strong>
                      </div>

                      <div className="chart-track">
                        <div
                          className="chart-bar"
                          style={{
                            width:
                              `${item.quantity /
                                maxWarehouseStock * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <div className="toolbar">
                <h2>Stock Alerts</h2>

                <Link
                  className="dashboard-link"
                  to="/inventory"
                >
                  View inventory
                </Link>
              </div>

              {stockAlerts.length === 0 ? (
                <p className="empty-state">
                  No low-stock or zero-stock records.
                </p>
              ) : (
                <div className="stock-alert-list">
                  {stockAlerts.map((item) => (
                    <div
                      className="stock-alert-item"
                      key={`${item.productId}-${item.warehouseId}`}
                    >
                      <div>
                        <strong>
                          {getProductName(item.productId)}
                        </strong>

                        <span>
                          {getWarehouseName(item.warehouseId)}
                        </span>
                      </div>

                      <span
                        className={
                          item.quantity === 0
                            ? "stock-badge stock-out"
                            : "stock-badge stock-low"
                        }
                      >
                        {item.quantity} units
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Transactions */}

          <div className="panel">
            <div className="toolbar">
              <h2>Recent Transactions</h2>

              <Link
                className="dashboard-link"
                to="/transactions"
              >
                View all
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="empty-state">
                No transactions found.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Warehouse</th>
                      <th>Type</th>
                      <th>Quantity</th>
                      <th>Created At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentTransactions.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {getProductName(item.productId)}
                        </td>

                        <td>
                          {getWarehouseName(item.warehouseId)}
                        </td>

                        <td>
                          <span
                            className={
                              item.transactionType === "IN"
                                ? "stock-badge stock-normal"
                                : "stock-badge stock-out"
                            }
                          >
                            {item.transactionType}
                          </span>
                        </td>

                        <td
                          className={
                            item.transactionType === "IN"
                              ? "positive-text"
                              : "danger-text"
                          }
                        >
                          {item.transactionType === "IN"
                            ? "+"
                            : "-"}
                          {item.quantity}
                        </td>

                        <td>
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Transfers */}

          <div className="panel">
            <div className="toolbar">
              <h2>Recent Transfers</h2>

              <Link
                className="dashboard-link"
                to="/transfers"
              >
                View all
              </Link>
            </div>

            {recentTransfers.length === 0 ? (
              <p className="empty-state">
                No transfers found.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Source</th>
                      <th>Target</th>
                      <th>Quantity</th>
                      <th>Created At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentTransfers.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {getProductName(item.productId)}
                        </td>

                        <td>
                          {getWarehouseName(
                            item.sourceWarehouseId
                          )}
                        </td>

                        <td>
                          {getWarehouseName(
                            item.targetWarehouseId
                          )}
                        </td>

                        <td>{item.quantity}</td>

                        <td>
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
