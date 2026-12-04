import React, { useState } from "react";
import { useSelector } from "react-redux";
import Message from "../LoadingError/Error";
import Loading from "../LoadingError/Loading";
import Orders from "./Orders";

const filters = [
  ["all", "All orders", () => true],
  ["unpaid", "Unpaid", (order) => !order.isPaid],
  ["ready", "Awaiting delivery", (order) => order.isPaid && !order.isDelivered],
  ["delivered", "Delivered", (order) => order.isDelivered],
];

const sorting = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  low: (a, b) => a.totalPrice - b.totalPrice,
  high: (a, b) => b.totalPrice - a.totalPrice,
};

export default function OrderMain() {
  const { loading, error, orders = [] } = useSelector((state) => state.orderList);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const search = query.trim().toLowerCase();
  const matches = orders.filter((order) =>
    [order._id, order.user?.name, order.user?.email].some(
      (value) => value?.toLowerCase().includes(search)
    )
  );
  const activeFilter = filters.find(([id]) => id === status)[2];
  const results = matches.filter(activeFilter).sort(sorting[sort]);

  return (
    <section className="content-main">
      <div className="content-header"><h1 className="content-title">Orders</h1></div>
      <div className="card mb-4">
        <div className="card-header bg-white">
          <div className="admin-filter-tabs" aria-label="Order status">
            {filters.map(([id, label, test]) => (
              <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)}>
                {label} <span>{matches.filter(test).length}</span>
              </button>
            ))}
          </div>
          <div className="admin-search-row">
            <input type="search" className="form-control" placeholder="Search by order ID, name or email"
              aria-label="Search orders" value={query} onChange={(event) => setQuery(event.target.value)} />
            <select className="form-select" aria-label="Sort orders" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
              <option value="low">Lowest total first</option><option value="high">Highest total first</option>
            </select>
          </div>
        </div>
        <div className="card-body table-responsive">
          {loading ? <Loading /> : error ? <Message variant="alert-danger">{error}</Message> : <Orders sortOrders={results} />}
        </div>
      </div>
    </section>
  );
}
