import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import LatestOrder from "./LatestOrder";
import RevenueChart from "./RevenueChart";
import DashboardAnalytics from "./DashboardAnalytics";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Main() {
  const { loading, error, orders = [] } = useSelector((state) => state.orderList);
  const { loading: loadingProducts, error: productError, products = [] } = useSelector((state) => state.productList);
  const paidOrders = orders.filter((order) => order.isPaid);
  const revenue = paidOrders.reduce((total, order) => total + Number(order.totalPrice), 0);
  const lowStock = products.filter((product) => product.countInStock <= 5)
    .sort((a, b) => a.countInStock - b.countInStock);
  const metrics = [
    ["Paid order total", usd.format(revenue), "fa-dollar-sign", loading || error],
    ["Total orders", orders.length, "fa-shopping-bag", loading || error],
    ["Awaiting delivery", paidOrders.filter((order) => !order.isDelivered).length, "fa-truck", loading || error],
    ["Low-stock products", lowStock.length, "fa-box-open", loadingProducts || productError],
  ];

  return (
    <section className="content-main">
      <div className="content-header">
        <h1 className="content-title">Overview</h1>
        <Link to="/orders" className="btn btn-primary">Manage orders <span aria-hidden="true">→</span></Link>
      </div>
      <div className="admin-metrics">
        {metrics.map(([label, value, icon, unavailable]) => (
          <article key={label} className="card admin-metric">
            <span><i className={`fas ${icon}`} aria-hidden="true" /></span>
            <h2>{label}</h2>
            <strong>{unavailable ? "—" : value}</strong>
          </article>
        ))}
      </div>
      <div className="admin-dashboard-grid">
        <RevenueChart orders={orders} loading={loading} error={error} />
        <DashboardAnalytics orders={orders} loading={loading} error={error} />
        <section className="card admin-dashboard-panel">
          <div className="admin-panel-heading"><h2>Recent orders</h2><Link to="/orders">All orders</Link></div>
          <LatestOrder orders={orders} loading={loading} error={error} />
        </section>
        <section className="card admin-dashboard-panel admin-inventory-panel">
          <div className="admin-panel-heading"><h2>Inventory watch</h2><Link to="/products?stock=low">View low stock</Link></div>
          {loadingProducts ? <p role="status">Loading inventory…</p> :
            productError ? <p role="alert">{productError}</p> :
            lowStock.length ? (
              <ul className="admin-inventory">
                {lowStock.slice(0, 5).map((product) => (
                  <li key={product._id}>
                    <Link to={`/product/${product._id}/edit`}>{product.name}</Link>
                    <span className={product.countInStock ? "admin-stock-low" : "admin-stock-empty"}>
                      {product.countInStock ? `${product.countInStock} left` : "Sold out"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p>No products have five units or fewer.</p>}
        </section>
      </div>
    </section>
  );
}
