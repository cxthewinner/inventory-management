import { useEffect, useState } from "react";

import {
  getInventory,
  type Inventory,
} from "../api/inventory";

import {
  getProducts,
  type Product,
} from "../api/products";

import {
  getWarehouses,
  type Warehouse,
} from "../api/warehouses";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [productFilter, setProductFilter] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [inventoryData, productData, warehouseData] =
        await Promise.all([
          getInventory(),
          getProducts(),
          getWarehouses(),
        ]);

      setInventory(inventoryData);
      setProducts(productData);
      setWarehouses(warehouseData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load inventory."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function getProductName(productId: number) {
    return (
      products.find((product) => product.id === productId)
        ?.name ?? `Product #${productId}`
    );
  }

  function getProductSku(productId: number) {
    return (
      products.find((product) => product.id === productId)
        ?.sku ?? "-"
    );
  }

  function getWarehouseName(warehouseId: number) {
    return (
      warehouses.find(
        (warehouse) => warehouse.id === warehouseId
      )?.name ?? `Warehouse #${warehouseId}`
    );
  }

  const filteredInventory = inventory.filter((item) => {
    const matchesProduct =
      productFilter === "" ||
      item.productId === Number(productFilter);

    const matchesWarehouse =
      warehouseFilter === "" ||
      item.warehouseId === Number(warehouseFilter);

    const keyword = search.toLowerCase().trim();

    const matchesSearch =
      getProductName(item.productId)
        .toLowerCase()
        .includes(keyword) ||
      getProductSku(item.productId)
        .toLowerCase()
        .includes(keyword) ||
      getWarehouseName(item.warehouseId)
        .toLowerCase()
        .includes(keyword);

    return (
      matchesProduct &&
      matchesWarehouse &&
      matchesSearch
    );
  });

  const totalQuantity = filteredInventory.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const uniqueProducts = new Set(
    filteredInventory.map((item) => item.productId)
  ).size;

  const activeWarehouses = new Set(
    filteredInventory.map((item) => item.warehouseId)
  ).size;

  const lowStockCount = filteredInventory.filter(
    (item) => item.quantity > 0 && item.quantity <= 10
  ).length;

  const outOfStockCount = filteredInventory.filter(
    (item) => item.quantity === 0
  ).length;

  function resetFilters() {
    setProductFilter("");
    setWarehouseFilter("");
    setSearch("");
  }

  function getStockStatus(quantity: number) {
    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "stock-badge stock-out",
      };
    }

    if (quantity <= 10) {
      return {
        label: "Low Stock",
        className: "stock-badge stock-low",
      };
    }

    return {
      label: "In Stock",
      className: "stock-badge stock-normal",
    };
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p>Monitor stock levels across warehouses.</p>
        </div>

        <button
          className="primary-button"
          disabled={loading}
          onClick={() => void loadData()}
        >
          Refresh
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Units</span>
          <strong>{loading ? "—" : totalQuantity}</strong>
        </div>

        <div className="stat-card">
          <span>Products in Records</span>
          <strong>{loading ? "—" : uniqueProducts}</strong>
        </div>

        <div className="stat-card">
          <span>Warehouses in Records</span>
          <strong>{loading ? "—" : activeWarehouses}</strong>
        </div>

        <div className="stat-card">
          <span>Low Stock Records</span>
          <strong className="warning-text">
            {loading ? "—" : lowStockCount}
          </strong>
        </div>

        <div className="stat-card">
          <span>Out of Stock Records</span>
          <strong className="danger-text">
            {loading ? "—" : outOfStockCount}
          </strong>
        </div>
      </div>

      <div className="panel">
        <div className="inventory-filters">
          <label>
            Product
            <select
              value={productFilter}
              onChange={(e) =>
                setProductFilter(e.target.value)
              }
            >
              <option value="">All Products</option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                >
                  {product.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Warehouse
            <select
              value={warehouseFilter}
              onChange={(e) =>
                setWarehouseFilter(e.target.value)
              }
            >
              <option value="">All Warehouses</option>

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
            Search
            <input
              value={search}
              placeholder="Name or SKU..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <button
            className="secondary-button"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="toolbar">
          <h2>
            Inventory Records ({filteredInventory.length})
          </h2>
        </div>

        {loading ? (
          <p>Loading inventory...</p>
        ) : filteredInventory.length === 0 ? (
          <p className="empty-state">
            No inventory records found.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>SKU</th>
                  <th>Product Name</th>
                  <th>Warehouse</th>
                  <th>Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredInventory.map((item) => {
                  const status = getStockStatus(item.quantity);

                  return (
                    <tr
                      key={`${item.productId}-${item.warehouseId}`}
                    >
                      <td>{item.productId}</td>
                      <td>{getProductSku(item.productId)}</td>
                      <td>{getProductName(item.productId)}</td>
                      <td>
                        {getWarehouseName(item.warehouseId)}
                      </td>
                      <td>
                        <strong>{item.quantity}</strong>
                      </td>
                      <td>
                        <span className={status.className}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
