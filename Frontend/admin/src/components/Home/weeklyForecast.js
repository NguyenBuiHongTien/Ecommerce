export const historyWeeks = 8;
const windowSize = 4;

function monday(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  return start;
}

function shiftWeek(start, offset) {
  const date = new Date(start);
  date.setDate(date.getDate() + 7 * offset);
  return date;
}

export function weeklySeries(orders, field, now = new Date()) {
  const current = monday(now);
  const weeks = Array.from({ length: historyWeeks }, (_, index) => ({
    start: shiftWeek(current, index - historyWeeks),
    end: shiftWeek(current, index - historyWeeks + 1),
    value: 0,
  }));
  let earliest = Infinity;

  for (const order of orders) {
    const revenue = field === "revenue";
    if (revenue && !order.isPaid) continue;
    const rawDate = revenue ? order.paidAt : order.createdAt;
    if (!rawDate) continue;
    const time = new Date(rawDate).getTime();
    if (!Number.isFinite(time) || time > now.getTime()) continue;
    const value = revenue ? Number(order.totalPrice) : 1;
    if ((revenue && order.totalPrice == null) || !Number.isFinite(value) || value < 0) continue;
    earliest = Math.min(earliest, monday(time).getTime());
    const week = weeks.find(({ start, end }) => time >= start && time < end);
    if (week) week.value += value;
  }

  return { weeks: weeks.filter(({ start }) => start.getTime() >= earliest), next: current };
}

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function forecastWeekly(weeks) {
  const values = weeks.map(({ value }) => value);
  if (values.length < historyWeeks || values.filter((value) => value > 0).length < 4) return null;
  const errors = values.slice(windowSize).map((actual, index) =>
    Math.abs(actual - average(values.slice(index, index + windowSize)))
  );
  return { value: average(values.slice(-windowSize)), mae: average(errors) };
}
