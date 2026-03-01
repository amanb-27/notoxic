export function formatDateTime(date) {
  if (!date) return "";

  const d = new Date(date);

  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

export function minutesRemaining(date) {
  const diff = new Date(date) - new Date();
  return Math.max(1, Math.ceil(diff / 60000));
}
