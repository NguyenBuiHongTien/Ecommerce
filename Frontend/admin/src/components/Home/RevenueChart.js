import React from "react";

const dayLabel = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

function paidTotalsByDay(orders, now) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, index) => {
    const start = new Date(date);
    start.setDate(start.getDate() - (6 - index));
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end, total: 0 };
  });
  for (const order of orders) {
    if (!order.isPaid || !order.paidAt || !Number.isFinite(Number(order.totalPrice))) continue;
    const paidAt = new Date(order.paidAt);
    const day = days.find(({ start, end }) => paidAt >= start && paidAt < end);
    if (day) day.total += Number(order.totalPrice);
  }
  return days;
}

export default function RevenueChart({ orders, loading, error }) {
  const days = paidTotalsByDay(orders, new Date());
  const peak = Math.max(1, ...days.map(({ total }) => total));
  const total = days.reduce((sum, day) => sum + day.total, 0);
  return (
    <section className="card admin-dashboard-panel admin-revenue" aria-labelledby="admin-revenue-title">
      <div className="admin-panel-heading">
        <h2 id="admin-revenue-title">Payment activity</h2>
        <span>Last 7 days</span>
      </div>
      {loading ? <p role="status">Loading payment activity…</p> : error ? (
        <p role="alert">Payment activity is unavailable.</p>
      ) : (
        <>
          <p className="admin-revenue-total">{usd.format(total)} <span>paid in this period</span></p>
          {total > 0 ? (
            <ul className="admin-revenue-bars" aria-label="Paid order totals by date">
              {days.map(({ start, total }) => (
                <li key={start.getTime()}>
                  <span className="visually-hidden">{fullDate.format(start)}: {usd.format(total)}</span>
                  <span className="admin-revenue-value" aria-hidden="true">${compact.format(total)}</span>
                  <span className="admin-revenue-track" aria-hidden="true">
                    <span style={{ "--bar-height": `${(total / peak) * 100}%` }} />
                  </span>
                  <span aria-hidden="true">{dayLabel.format(start)}</span>
                </li>
              ))}
            </ul>
          ) : <p>No paid orders in this period.</p>}
        </>
      )}
    </section>
  );
}
