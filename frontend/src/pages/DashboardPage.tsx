import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import Icon from "../components/Icon";

import { getProducts, type Product } from "../api/products";
import { getCategories, type Category } from "../api/categories";
import { getWarehouses, type Warehouse } from "../api/warehouses";
import { getInventory, type Inventory } from "../api/inventory";
import {
  getTransactions,
  type InventoryTransaction,
} from "../api/transactions";
import {
  getTransfers,
  type WarehouseTransfer,
} from "../api/transfers";

interface DashboardData {
  products: Product[];
  categories: Category[];
  warehouses: Warehouse[];
  inventory: Inventory[];
  transactions: InventoryTransaction[];
  transfers: WarehouseTransfer[];
}

const initialData: DashboardData = {
  products: [],
  categories: [],
  warehouses: [],
  inventory: [],
  transactions: [],
  transfers: [],
};

const LOW_STOCK_THRESHOLD = 10;

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function formatDate(value?: string | null) {
  return value
    ? value.replace("T", " ").slice(0, 16)
    : "—";
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function MetricCard({
  icon,
  title,
  value,
  description,
  tone = "indigo",
}: {
  icon: string;
  title: string;
  value: string | number;
  description: string;
  tone?: "indigo" | "green" | "amber" | "red" | "neutral";
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>

        <div className={`metric-icon tone-${tone}`}>
          <Icon name={icon} size={19} />
        </div>
      </div>

      <strong className="metric-value">{value}</strong>

      <span className="metric-description">
        {description}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { auth } = useAuth();

  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        products,
        categories,
        warehouses,
        inventory,
        transactions,
        transfers,
      ] = await Promise.all([
        getProducts(),
        getCategories(),
        getWarehouses(),
        getInventory(),
        getTransactions(),
        getTransfers(),
      ]);

      setData({
        products,
        categories,
        warehouses,
        inventory,
        transactions,
        transfers,
      });

      setLastUpdated(new Date().toLocaleTimeString());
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

  const {
    products,
    categories,
    warehouses,
    inventory,
    transactions,
    transfers,
  } = data;

  const productMap = new Map(
    products.map((product) => [product.id, product])
  );

  const warehouseMap = new Map(
    warehouses.map((warehouse) => [warehouse.id, warehouse])
  );

  function productName(id: number) {
    return productMap.get(id)?.name ?? `Product #${id}`;
  }

  function warehouseName(id: number) {
    return warehouseMap.get(id)?.name ?? `Warehouse #${id}`;
  }

  const totalUnits = inventory.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const inventoryValue = inventory.reduce(
    (sum, item) =>
      sum +
      Number(productMap.get(item.productId)?.price ?? 0) *
        item.quantity,
    0
  );

  const lowStock = inventory
    .filter(
      (item) =>
        item.quantity > 0 &&
        item.quantity <= LOW_STOCK_THRESHOLD
    )
    .sort((a, b) => a.quantity - b.quantity);

  const outOfStock = inventory.filter(
    (item) => item.quantity === 0
  );

  const stockAlerts = [...outOfStock, ...lowStock].slice(0, 10);

  const warehouseStock = warehouses
    .map((warehouse) => ({
      id: warehouse.id,
      name: warehouse.name,
      quantity: inventory
        .filter((item) => item.warehouseId === warehouse.id)
        .reduce((sum, item) => sum + item.quantity, 0),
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

  const dailyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - index));

    const key = dateKey(date);

    const records = transactions.filter(
      (item) => item.createdAt?.slice(0, 10) === key
    );

    return {
      key,
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      incoming: records
        .filter((item) => item.transactionType === "IN")
        .reduce((sum, item) => sum + item.quantity, 0),
      outgoing: records
        .filter((item) => item.transactionType === "OUT")
        .reduce((sum, item) => sum + item.quantity, 0),
    };
  });

  const chartMax = Math.max(
    1,
    ...dailyActivity.flatMap((item) => [
      item.incoming,
      item.outgoing,
    ])
  );

  const sevenDayIncoming = dailyActivity.reduce(
    (sum, item) => sum + item.incoming,
    0
  );

  const sevenDayOutgoing = dailyActivity.reduce(
    (sum, item) => sum + item.outgoing,
    0
  );

  const canTransfer =
    auth?.user.role === "ADMIN" ||
    auth?.user.role === "MANAGER";

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section className="page dashboard-page">
      <div className="dashboard-date">{currentDate}</div>

      <div className="page-header dashboard-heading">
        <div>
          <h1>Overview</h1>
          <p>
            Welcome back, {auth?.user.username}.
            {" "}Here's what's happening with your inventory.
          </p>
        </div>

        <div className="form-actions">
          <button
            className="secondary-button"
            disabled={loading}
            onClick={() => void loadDashboard()}
          >
            <Icon name="refresh" size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          {canTransfer && (
            <Link to="/transfers" className="primary-button">
              <Icon name="plus" size={17} />
              New Transfer
            </Link>
          )}
        </div>
      </div>

      {loading && (
        <div className="panel dashboard-loading" role="status">
          <div className="loading-spinner" />
          Loading your workspace...
        </div>
      )}

      {error && (
        <div className="panel dashboard-error">
          <Icon name="alert" size={24} />
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>

          <button
            className="secondary-button"
            onClick={() => void loadDashboard()}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* KPI Cards */}

          <div className="dashboard-metrics">
            <MetricCard
              icon="box"
              title="Total Products"
              value={formatNumber(products.length)}
              description={`${categories.length} product categories`}
            />

            <MetricCard
              icon="warehouse"
              title="Warehouses"
              value={formatNumber(warehouses.length)}
              description="Warehouse locations"
              tone="neutral"
            />

            <MetricCard
              icon="layers"
              title="Total Stock"
              value={formatNumber(totalUnits)}
              description="Units across all warehouses"
              tone="green"
            />

            <MetricCard
              icon="alert"
              title="Low Stock"
              value={lowStock.length}
              description={`${outOfStock.length} out-of-stock records`}
              tone="amber"
            />

            <MetricCard
              icon="money"
              title="Inventory Value"
              value={inventoryValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              description="Current price × stock"
            />

            <MetricCard
              icon="tag"
              title="Categories"
              value={categories.length}
              description="Product classification"
              tone="neutral"
            />

            <MetricCard
              icon="layers"
              title="Out of Stock"
              value={outOfStock.length}
              description="Zero-unit inventory records"
              tone="red"
            />

            <MetricCard
              icon="transfer"
              title="Total Transfers"
              value={transfers.length}
              description="Recorded warehouse transfers"
            />
          </div>

          {/* Recent Inventory Movements + Activity Chart */}

          <div className="dashboard-main-grid">
            <div className="panel dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Inventory Movements</h2>
                  <p>Latest stock-in and stock-out records.</p>
                </div>

                <Link
                  to="/transactions"
                  className="view-link"
                >
                  View all <Icon name="arrow" size={14} />
                </Link>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="modern-empty">
                  <Icon name="transaction" size={28} />
                  <strong>No transactions yet</strong>
                  <span>Stock movements will appear here.</span>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table dashboard-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Type</th>
                        <th>Quantity</th>
                        <th>Warehouse</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentTransactions.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="product-cell">
                              <div className="product-thumbnail">
                                <Icon name="box" size={19} />
                              </div>

                              <div>
                                <strong>
                                  {productName(item.productId)}
                                </strong>

                                <span>
                                  {productMap.get(item.productId)?.sku ?? "—"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`stock-badge ${
                                item.transactionType === "IN"
                                  ? "stock-normal"
                                  : "stock-out"
                              }`}
                            >
                              {item.transactionType === "IN"
                                ? "Stock In"
                                : "Stock Out"}
                            </span>
                          </td>

                          <td
                            className={
                              item.transactionType === "IN"
                                ? "positive-text"
                                : "danger-text"
                            }
                          >
                            {item.transactionType === "IN" ? "+" : "−"}
                            {item.quantity}
                          </td>

                          <td>{warehouseName(item.warehouseId)}</td>

                          <td className="muted-text">
                            {formatDate(item.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="panel dashboard-panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h2>Stock Activity</h2>
                  <p>Inventory movements over the last 7 days.</p>
                </div>

                <span className="small-label">7 days</span>
              </div>

              <div className="activity-totals">
                <div>
                  <span>Stock in</span>
                  <strong className="positive-text">
                    +{formatNumber(sevenDayIncoming)}
                  </strong>
                </div>

                <div>
                  <span>Stock out</span>
                  <strong className="danger-text">
                    −{formatNumber(sevenDayOutgoing)}
                  </strong>
                </div>
              </div>

              <div className="chart-legend">
                <span>
                  <i className="legend-in" />
                  Stock in
                </span>

                <span>
                  <i className="legend-out" />
                  Stock out
                </span>
              </div>

              <div className="activity-chart">
                {dailyActivity.map((item) => (
                  <div
                    className="activity-day"
                    key={item.key}
                  >
                    <div className="activity-bars">
                      <div
                        className="activity-bar bar-in"
                        title={`${item.label}: ${item.incoming} units in`}
                        style={{
                          height: `${item.incoming / chartMax * 100}%`,
                        }}
                      />

                      <div
                        className="activity-bar bar-out"
                        title={`${item.label}: ${item.outgoing} units out`}
                        style={{
                          height: `${item.outgoing / chartMax * 100}%`,
                        }}
                      />
                    </div>

                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="chart-footnote">
                Includes recorded transfer-related stock movements.
              </div>
            </div>
          </div>

          {/* Low Stock + Warehouses */}

          <div className="dashboard-two-columns">
            <div className="panel dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Stock Alerts</h2>
                  <p>Inventory records with 10 units or fewer.</p>
                </div>

                <Link to="/inventory" className="view-link">
                  View all <Icon name="arrow" size={14} />
                </Link>
              </div>

              {stockAlerts.length === 0 ? (
                <div className="modern-empty">
                  <div className="empty-success-icon">
                    <Icon name="check" size={24} />
                  </div>

                  <strong>No stock alerts</strong>
                  <span>
                    No existing stock records require attention.
                  </span>
                </div>
              ) : (
                <div className="stock-alert-list">
                  {stockAlerts.map((item) => (
                    <div
                      className="stock-alert-item"
                      key={`${item.productId}-${item.warehouseId}`}
                    >
                      <div className="product-cell">
                        <div className="product-thumbnail">
                          <Icon name="box" size={20} />
                        </div>

                        <div>
                          <strong>{productName(item.productId)}</strong>
                          <span>{warehouseName(item.warehouseId)}</span>
                        </div>
                      </div>

                      <span className="alert-quantity">
                        {item.quantity} units
                      </span>

                      <span
                        className={`stock-badge ${
                          item.quantity === 0
                            ? "stock-out"
                            : "stock-low"
                        }`}
                      >
                        {item.quantity === 0
                          ? "Out of stock"
                          : "Low stock"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Stock by Warehouse</h2>
                  <p>Current inventory distribution.</p>
                </div>

                <Link to="/warehouses" className="view-link">
                  View all <Icon name="arrow" size={14} />
                </Link>
              </div>

              {warehouseStock.length === 0 ? (
                <div className="modern-empty">
                  <Icon name="warehouse" size={28} />
                  <strong>No warehouses yet</strong>
                  <span>Warehouse stock will appear here.</span>
                </div>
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
                            width: `${item.quantity / maxWarehouseStock * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Transfer Timeline + Quick Navigation */}

          <div className="dashboard-two-columns">
            <div className="panel dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Transfers</h2>
                  <p>Latest warehouse transfer activity.</p>
                </div>

                <Link to="/transfers" className="view-link">
                  View all <Icon name="arrow" size={14} />
                </Link>
              </div>

              {recentTransfers.length === 0 ? (
                <div className="modern-empty">
                  <Icon name="transfer" size={28} />
                  <strong>No transfers yet</strong>
                  <span>Warehouse transfers will appear here.</span>
                </div>
              ) : (
                <div className="activity-timeline">
                  {recentTransfers.map((item) => (
                    <div
                      className="timeline-item"
                      key={item.id}
                    >
                      <div className="timeline-icon">
                        <Icon name="transfer" size={18} />
                      </div>

                      <div className="timeline-content">
                        <strong>
                          {item.quantity} × {productName(item.productId)}
                        </strong>

                        <span>
                          {warehouseName(item.sourceWarehouseId)}
                          {" → "}
                          {warehouseName(item.targetWarehouseId)}
                        </span>

                        <small>{formatDate(item.createdAt)}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Quick Actions</h2>
                  <p>Access your daily inventory workflows.</p>
                </div>
              </div>

              <div className="quick-actions">
                {[
                  {
                    title: "Manage products",
                    description: "Browse product information",
                    path: "/products",
                    icon: "box",
                  },
                  {
                    title: "View inventory",
                    description: "Check stock availability",
                    path: "/inventory",
                    icon: "layers",
                  },
                  {
                    title: "Stock in / out",
                    description: "Record inventory movements",
                    path: "/transactions",
                    icon: "transaction",
                  },
                  ...(canTransfer
                    ? [
                        {
                          title: "Warehouse transfer",
                          description: "Move stock between locations",
                          path: "/transfers",
                          icon: "transfer",
                        },
                      ]
                    : []),
                ].map((item) => (
                  <Link
                    to={item.path}
                    className="quick-action"
                    key={item.path}
                  >
                    <div className="quick-action-icon">
                      <Icon name={item.icon} size={19} />
                    </div>

                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </div>

                    <Icon name="chevron" size={17} />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="dashboard-bottom">
            <span>Inventory Management System</span>
            <span>Last refreshed: {lastUpdated}</span>
          </div>
        </>
      )}
    </section>
  );
}