import React, { useMemo } from "react";
import { forecastWeekly, weeklySeries } from "./weeklyForecast";
import "./DashboardAnalytics.css";

const dates = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const numbers = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function WeeklyChart({ orders, metric, title, format, loading, error }) {
  const { weeks, next } = useMemo(() => weeklySeries(orders, metric), [orders, metric]);
  const forecast = forecastWeekly(weeks);
  const peak = Math.max(1, ...weeks.map(({ value }) => value), forecast?.value ?? 0);
  const columns = forecast ? [...weeks, { start: next, value: forecast.value, projected: true }] : weeks;

  return (
    <section className="card admin-dashboard-panel admin-analytics" aria-labelledby={`weekly-${metric}`}>
      <div className="admin-panel-heading"><h2 id={`weekly-${metric}`}>{title}</h2><span>Completed weeks</span></div>
      {loading ? <p role="status">Loading weekly activity…</p> : error ? <p role="alert">Weekly activity is unavailable.</p> : (
        <>
          {columns.length > 0 && (
            <ol className="admin-week-bars" aria-label="Weekly values by start date">
              {columns.map(({ start, value, projected }) => (
                <li key={start.getTime()}>
                  <span className="visually-hidden">{dates.format(start)}: {format(value)}{projected ? " (forecast)" : " (actual)"}</span>
                  <div className="admin-week-track" aria-hidden="true">
                    <span className={projected ? "is-forecast" : ""} style={{ height: `${value / peak * 100}%` }} />
                  </div>
                  <span aria-hidden="true">{dates.format(start)}{projected ? "*" : ""}</span>
                </li>
              ))}
            </ol>
          )}
          {forecast ? (
            <p><strong>* Week of {dates.format(next)} forecast: {format(forecast.value)}</strong>
              <br />Four-week moving average. Mean absolute error across four historical forecasts: {format(forecast.mae)}.</p>
          ) : <p>Forecast unavailable. Requires eight completed weeks of history and activity in at least four of them.</p>}
          {columns.length > 0 && <details className="admin-analytics-values">
            <summary>View weekly values</summary>
            <dl>{columns.map(({ start, value, projected }) => (
              <div key={start.getTime()}><dt>{dates.format(start)}{projected ? " (forecast)" : ""}</dt><dd>{format(value)}</dd></div>
            ))}</dl>
          </details>}
        </>
      )}
    </section>
  );
}

function OrderStatus({ orders, loading, error }) {
  const groups = [
    ["Awaiting payment", orders.filter((order) => !order.isPaid).length],
    ["Paid · awaiting delivery", orders.filter((order) => order.isPaid && !order.isDelivered).length],
    ["Delivered", orders.filter((order) => order.isPaid && order.isDelivered).length],
  ];

  return (
    <section className="card admin-dashboard-panel admin-analytics" aria-labelledby="order-status-title">
      <div className="admin-panel-heading"><h2 id="order-status-title">Order status</h2><span>All orders</span></div>
      {loading ? <p role="status">Loading order status…</p> : error ? <p role="alert">Order status is unavailable.</p>
        : !orders.length ? <p>No orders to show.</p> : (
          <ul className="admin-status-bars">
            {groups.map(([label, count]) => (
              <li key={label}>
                <div><span>{label}</span><strong>{numbers.format(count)}</strong></div>
                <span className="admin-status-track" aria-hidden="true"><span style={{ width: `${count / orders.length * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

export default function DashboardAnalytics(props) {
  return (
    <>
      <WeeklyChart {...props} metric="revenue" title="Weekly paid order value" format={currency.format} />
      <WeeklyChart {...props} metric="orders" title="Weekly orders placed" format={numbers.format} />
      <OrderStatus {...props} />
    </>
  );
}
