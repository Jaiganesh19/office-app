const IST = 19800000; // +5:30 in milliseconds
const DAY = 86400000;

export const dayStartOf = (ms) => ms + IST - ((ms + IST) % DAY);
export const isSunday = (dayStart) => new Date(dayStart).getUTCDay() === 0;
export const dateKey = (dayStart) => new Date(dayStart).toISOString().slice(0, 10);

export function lateMinutes(record, holidays = {}) {
  if (isSunday(record.dayStart) || holidays[dateKey(record.dayStart)]) return 0;
  const minutes = Math.floor(((record.checkInAt + IST) % DAY) / 60000);
  return Math.max(0, minutes - 9 * 60);
}

const show = (ms, options) => new Date(ms).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...options });
export const formatDate = (ms) => show(ms, { dateStyle: "medium" });
export const formatTime = (ms) => (ms ? show(ms, { timeStyle: "short" }) : "—");

export function duration(record) {
  if (!record.checkOutAt) return "—";
  const m = Math.floor((record.checkOutAt - record.checkInAt) / 60000);
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}